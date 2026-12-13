'use strict';

const fs = require('node:fs');
const path = require('node:path');
const scriptFiles = [
  "src/geometry.js",
  "src/questions.js",
  "src/svg-frame.js",
  "src/catalog.js",
  "src/catalog-index.js",
  "src/practice.js",
  "src/model-notes.js",
  "src/proof-diagrams.js",
  "src/diagram-render.js",
  "src/type-catalog.js",
  "src/diagram-data.js",
  "src/type-motion.js",
  "src/atlas-library.js",
  "src/whiteboard.js",
  "src/exploration.js",
  "src/board.js",
  "src/import-startup.js"
];

function exactlyOne(text, pattern, label) {
  const matches = [...text.matchAll(pattern)];
  if (matches.length !== 1) throw new Error(`${label} 必须恰好出现一次，实际 ${matches.length} 次`);
  return matches[0];
}

function validateLessons(lessons) {
  if (!Array.isArray(lessons) || lessons.length !== 12) throw new Error('必须提供 12 个专题');
  const ids = new Set();
  const files = new Set();
  for (const [i, lesson] of lessons.entries()) {
    const label = `第 ${i + 1} 个专题`;
    if (!Array.isArray(lesson) || lesson.length !== 3) throw new Error(`${label}必须是 [modelId, filename, title]`);
    const [id, file, title] = lesson;
    if (typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id) || id.trim() !== id || ids.has(id)) {
      throw new Error(`${label}的模型 ID 无效或重复`);
    }
    if (typeof file !== 'string' || !file.startsWith('lesson-') || !file.endsWith('.html') ||
        file.length <= 'lesson-.html'.length || /[\\/:*?"<>|\x00-\x1f]/.test(file)) {
      throw new Error(`${label}的文件名必须是同级的 lesson-*.html`);
    }
    const key = file.normalize('NFC').toLowerCase();
    if (files.has(key)) throw new Error(`${label}的文件名重复：${file}`);
    if (typeof title !== 'string' || !title.trim() || title.includes('\0')) throw new Error(`${label}缺少有效标题`);
    ids.add(id);
    files.add(key);
  }
}

function assemble(readSource, scriptFiles) {
  const {Script} = require('node:vm');
  const layout = readSource('src/layout.html');
  const css = readSource('src/styles.css');
  const lessons = JSON.parse(readSource('src/lessons.json'));
  validateLessons(lessons);

  const sourceText = scriptFiles.map((file, i) => {
    const source = readSource(file);
    return i === scriptFiles.length - 1 || source.endsWith('\n') ? source : source + '\n';
  }).join('');
  const lessonSlot = exactlyOne(sourceText, /\/\* GEOMETRY_LESSONS \*\/\[\]/g, 'JS 的专题列表插槽')[0];
  const js = sourceText.replace(lessonSlot, () => JSON.stringify(lessons));
  new Script(js, {filename: 'assets/geometry.js'});
  if (/<\/script(?=[\s/>])|<!--[\s\S]*?<script(?=[\s/>])/i.test(js) || /<\/style(?=[\s/>])/i.test(css)) {
    throw new Error('JS 或 CSS 中存在会破坏单文件 HTML 内联的标签');
  }

  exactlyOne(layout, /<!-- GEOMETRY_CSS -->/g, 'layout.html 的 CSS 插槽');
  exactlyOne(layout, /<!-- GEOMETRY_JS -->/g, 'layout.html 的 JS 插槽');
  const titleTag = exactlyOne(layout, /(<title(?=[\s>])[^>]*>)[^<]*(<\/title\s*>)/gi, 'layout.html 的 title');
  const bodyTag = exactlyOne(layout, /<body(?=[\s>])[^>]*>/gi, 'layout.html 的 body');
  if (/\sdata-lesson-model(?=[\s=>])/i.test(bodyTag[0])) throw new Error('layout.html 的 body 不应预设专题模型');

  const replaceSlots = (page, styles, script) => page.replace(/<!-- GEOMETRY_(CSS|JS) -->/g, (_, slot) => slot === 'CSS' ? styles : script);
  const escapeTitle = title => title.replace(/[&<>]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[ch]));
  const files = new Map([
    ['assets/geometry.js', js],
    ['assets/geometry.css', css],
    ['index.html', replaceSlots(layout, `<style>${css}</style>`, `<script>${js}</script>`)],
  ]);
  for (const [id, file, title] of lessons) {
    const page = layout
      .replace(titleTag[0], () => `${titleTag[1]}${escapeTitle(title)} · 小学几何${titleTag[2]}`)
      .replace(bodyTag[0], () => `${bodyTag[0].slice(0, -1)} data-lesson-model="${id}">`);
    files.set(file, replaceSlots(page, '<link rel="stylesheet" href="assets/geometry.css">', '<script src="assets/geometry.js"></script>'));
  }
  return files;
}

function writeRelease(root, files) {
  const fs = require('node:fs');
  const path = require('node:path');
  const assets = path.join(root, 'assets');
  const info = fs.lstatSync(assets, {throwIfNoEntry: false});
  if (info && !info.isDirectory()) throw new Error('assets 必须是普通目录');
  for (const file of files.keys()) {
    const target = fs.lstatSync(path.join(root, file), {throwIfNoEntry: false});
    if (target && (!target.isFile() || target.nlink !== 1)) throw new Error(`拒绝覆盖非常规生成文件：${file}`);
  }
  if (!info) fs.mkdirSync(assets);
  for (const [file, content] of files) fs.writeFileSync(path.join(root, file), content, 'utf8');
}

// 修改 src/ 里的源文件后运行 node build.cjs。无需安装依赖。
// node build.cjs --check 只检查生成文件是否一致，不写入。
const readSource = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
try {
  const release = assemble(readSource, scriptFiles);
  if (process.argv[2] === '--check' && process.argv.length === 3) {
    for (const [file, content] of release) if (readSource(file) !== content) throw new Error('生成文件需要更新：'+file);
    console.log('生成文件与源码一致：'+release.size+' 个文件');
  } else if (process.argv.length === 2) {
    writeRelease(__dirname, release);
  } else {
    throw new Error('用法：node build.cjs [--check]');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
