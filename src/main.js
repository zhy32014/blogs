import './style.css';
import 'highlight.js/styles/github-dark.css';
import { marked } from 'marked';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import go from 'highlight.js/lib/languages/go';
import rust from 'highlight.js/lib/languages/rust';
import python from 'highlight.js/lib/languages/python';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import css from 'highlight.js/lib/languages/css';
import xml from 'highlight.js/lib/languages/xml';
import sql from 'highlight.js/lib/languages/sql';
import yaml from 'highlight.js/lib/languages/yaml';
import java from 'highlight.js/lib/languages/java';
import cpp from 'highlight.js/lib/languages/cpp';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('js', javascript);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('go', go);
hljs.registerLanguage('rust', rust);
hljs.registerLanguage('python', python);
hljs.registerLanguage('py', python);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('shell', bash);
hljs.registerLanguage('json', json);
hljs.registerLanguage('css', css);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('yml', yaml);
hljs.registerLanguage('java', java);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('c', cpp);

marked.setOptions({
  gfm: true,
  breaks: false,
  highlight: function (code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try { return hljs.highlight(code, { language: lang }).value; } catch (e) { /* ignore */ }
    }
    return code;
  },
});

/* ---- 工具 ---- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* ---- 解析 frontmatter（--- 包裹的 key: value 头部） ---- */
function parseFrontmatter(raw) {
  var fm = {};
  var body = raw;
  var m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  if (m) {
    m[1].split('\n').forEach(function (line) {
      var kv = line.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/);
      if (!kv) return;
      var k = kv[1], v = kv[2].trim();
      if (/^\[.*\]$/.test(v)) {
        fm[k] = v.slice(1, -1).split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      } else if (v === 'true') fm[k] = true;
      else if (v === 'false') fm[k] = false;
      else fm[k] = v;
    });
    body = m[2];
  }
  return { fm: fm, body: body };
}

/* ---- 载入所有文章（posts/*.md） ---- */
const modules = import.meta.glob('../posts/*.md', { query: '?raw', import: 'default', eager: true });

const POSTS = Object.entries(modules)
  .map(function ([path, raw]) {
    const { fm, body: mdBody } = parseFrontmatter(raw);
    const id = path.split('/').pop().replace(/\.md$/, '');
    let title = fm.title || '';
    if (!title) {
      const h = mdBody.match(/^#\s+(.+)$/m);
      if (h) title = h[1].trim();
    }
    // 去掉正文里与标题重复的首个 H1，避免弹层里标题出现两次
    const body = mdBody.replace(/^#\s+.*\n+/, '');
    return {
      id: id,
      title: title,
      excerpt: fm.excerpt || '',
      tags: fm.tags || [],
      date: fm.date || '',
      mins: fm.mins || '',
      pinned: !!fm.pinned,
      body: body,
    };
  })
  .filter(function (p) { return p.title; })
  .sort(function (a, b) { return a.date < b.date ? 1 : -1; });

/* ---- 渲染列表 + 置顶 ---- */
function renderAll() {
  const grid = document.getElementById('grid');
  const feat = document.getElementById('featured');
  let didPinned = false;

  POSTS.forEach(function (p) {
    if (p.pinned && !didPinned && feat) {
      didPinned = true;
      feat.innerHTML =
        '<span class="tag">PINNED</span>' +
        '<h3><a href="javascript:void(0)">' + esc(p.title) + '</a></h3>' +
        '<p>' + marked.parseInline(p.excerpt) + '</p>' +
        '<div class="meta">' + esc(p.date) + ' · ' + p.tags.map(function (t) { return '#' + esc(t); }).join(' ') + ' · ' + esc(p.mins) + '</div>';
      feat.addEventListener('click', function () { openPost(p); });
      return;
    }
    const el = document.createElement('article');
    el.className = 'post';
    el.innerHTML =
      '<div class="no">' + esc(p.id) + '</div>' +
      '<h3><a href="javascript:void(0)">' + esc(p.title) + '</a></h3>' +
      '<p>' + marked.parseInline(p.excerpt) + '</p>' +
      '<div class="tags">' + p.tags.map(function (t) { return '<span class="tag-chip">#' + esc(t) + '</span>'; }).join('') + '</div>' +
      '<div class="meta">' + esc(p.date) + ' · ' + esc(p.mins) + '</div>';
    el.addEventListener('click', function () { openPost(p); });
    if (grid) grid.appendChild(el);
  });
}

/* ---- 阅读全文 ---- */
function openPost(p) {
  const reader = document.getElementById('reader');
  if (!reader) return;
  document.getElementById('readerTitle').textContent = p.title;
  document.getElementById('readerMeta').textContent =
    p.date + ' · ' + p.tags.map(function (t) { return '#' + t; }).join(' ') + ' · ' + p.mins;
  document.getElementById('readerBody').innerHTML = marked.parse(p.body);
  reader.classList.add('open');
  document.body.classList.add('locked');
}
function closePost() {
  const reader = document.getElementById('reader');
  if (reader) reader.classList.remove('open');
  document.body.classList.remove('locked');
}

document.getElementById('readerClose').addEventListener('click', closePost);
document.getElementById('reader').addEventListener('click', function (e) { if (e.target === this) closePost(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePost(); });

/* ---- 启动屏 + 滚动 reveal ---- */
(function () {
  const body = document.body;
  const splash = document.getElementById('splash');
  const btn = document.getElementById('enterBtn');
  const SEL = 'article, .post, .card, .log, .featured, .hero, .sec-head, .widget, .about, .section-title';
  const all = document.querySelectorAll(SEL);
  const els = [];
  for (let i = 0; i < all.length; i++) {
    const n = all[i];
    let p = n.parentElement;
    let skip = false;
    while (p && p !== body) {
      if (p.matches && p.matches(SEL)) { skip = true; break; }
      p = p.parentElement;
    }
    if (!skip) els.push(n);
  }
  function startReveal() {
    els.forEach(function (el) { if (!el.classList.contains('reveal')) el.classList.add('reveal'); });
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('visible'); }); return; }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  if (btn && splash) {
    body.classList.add('locked');
    btn.addEventListener('click', function () {
      splash.classList.add('hide');
      body.classList.remove('locked');
      setTimeout(startReveal, 220);
      setTimeout(function () { if (splash.parentNode) splash.parentNode.removeChild(splash); }, 700);
    });
  } else {
    startReveal();
  }
})();

/* ---- 昼夜切换（泰拉瑞亚风） ---- */
(function () {
  const body = document.body;
  const btn = document.getElementById('dnToggle');
  if (!btn) return;
  btn.addEventListener('click', function () {
    const night = body.classList.toggle('night');
    btn.textContent = night ? 'NIGHT' : 'DAY';
  });
})();

renderAll();
