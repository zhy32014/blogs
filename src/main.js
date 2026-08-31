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

/* ---- 分类常量（须在 POSTS 构建前声明） ---- */
const ALL = '全部';
const UNCATEGORIZED = '未分类';
/* 筛选栏里主分类的排列顺序；未列出的分类按文章数自动排在其后 */
const CATEGORY_ORDER = ['后端', '前端', '系统编程', '架构'];

/* 把 frontmatter 的 date 规整成时间戳，用于严格按时间排序 */
function toTime(d) {
  if (!d) return 0;
  const t = Date.parse(String(d).trim().replace(/\./g, '-'));
  return isNaN(t) ? 0 : t;
}
/* slug：优先用 frontmatter 的 slug，否则用文件名去掉前导数字 */
function toSlug(fmSlug, id) {
  if (fmSlug) return String(fmSlug).trim();
  return id.replace(/^\d+[-_]?/, '') || id;
}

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
      slug: toSlug(fm.slug, id),
      title: title,
      excerpt: fm.excerpt || '',
      category: (fm.category || '').trim() || UNCATEGORIZED,
      tags: fm.tags || [],
      date: fm.date || '',
      time: toTime(fm.date),
      mins: fm.mins || '',
      pinned: !!fm.pinned,
      body: body,
    };
  })
  .filter(function (p) { return p.title; })
  // 按时间倒序（新→旧）；同一天的按标题稳定排序
  .sort(function (a, b) {
    if (b.time !== a.time) return b.time - a.time;
    return a.title.localeCompare(b.title, 'zh-CN');
  });

/* ---- 主分类（category）筛选 ----
   分类完全由文章 frontmatter 的 category 字段决定；
   顺序见文件顶部的 CATEGORY_ORDER。 */
let activeTag = ALL;

function categoryCounts() {
  const map = new Map();
  POSTS.forEach(function (p) { map.set(p.category, (map.get(p.category) || 0) + 1); });
  return [...map.entries()].sort(function (a, b) {
    const ia = CATEGORY_ORDER.indexOf(a[0]);
    const ib = CATEGORY_ORDER.indexOf(b[0]);
    if (ia !== -1 || ib !== -1) {
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    }
    // 「未分类」始终排最后
    if (a[0] === UNCATEGORIZED) return 1;
    if (b[0] === UNCATEGORIZED) return -1;
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0].localeCompare(b[0], 'zh-CN');
  });
}

function renderFilters() {
  const box = document.getElementById('filters');
  if (!box) return;
  const items = [[ALL, POSTS.length]].concat(categoryCounts());
  box.innerHTML = items.map(function ([name, n]) {
    const on = name === activeTag ? ' active' : '';
    return '<button class="filter-btn' + on + '" data-tag="' + esc(name) + '">' +
      esc(name) + '<span class="cnt">' + n + '</span></button>';
  }).join('');
  box.querySelectorAll('.filter-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      const t = b.getAttribute('data-tag');
      setHash(t === ALL ? '' : 'category/' + encodeURIComponent(t));
    });
  });
}

/* ---- 渲染列表 + 置顶（按 activeTag 过滤） ---- */
function renderAll() {
  const grid = document.getElementById('grid');
  const feat = document.getElementById('featured');
  const hint = document.getElementById('emptyHint');
  if (!grid) return;

  const filtered = activeTag === ALL
    ? POSTS
    : POSTS.filter(function (p) { return p.category === activeTag; });

  // 只在「全部」视图里显示置顶；筛选时置顶文章按普通条目参与列表
  const pinned = activeTag === ALL ? filtered.find(function (p) { return p.pinned; }) : null;
  const listed = pinned ? filtered.filter(function (p) { return p !== pinned; }) : filtered;

  if (feat) {
    if (pinned) {
      feat.hidden = false;
      feat.innerHTML =
        '<span class="tag">PINNED</span>' +
        '<h3><a href="#/post/' + encodeURIComponent(pinned.slug) + '">' + esc(pinned.title) + '</a></h3>' +
        '<p>' + marked.parseInline(pinned.excerpt) + '</p>' +
        '<div class="meta">' + esc(pinned.date) + ' · ' + pinned.tags.map(function (t) { return '#' + esc(t); }).join(' ') + ' · ' + esc(pinned.mins) + '</div>';
      feat.onclick = function (e) { e.preventDefault(); setHash('post/' + encodeURIComponent(pinned.slug)); };
    } else {
      feat.hidden = true;
      feat.innerHTML = '';
      feat.onclick = null;
    }
  }
  // 置顶区上方的小标题随之隐藏
  const pinHead = document.querySelector('main .sec-head');
  if (pinHead) pinHead.hidden = !pinned;

  grid.innerHTML = '';
  listed.forEach(function (p) {
    const el = document.createElement('article');
    el.className = 'post';
    el.innerHTML =
      '<div class="no">' + esc(p.date) + '<span class="cat">' + esc(p.category) + '</span></div>' +
      '<h3><a href="#/post/' + encodeURIComponent(p.slug) + '">' + esc(p.title) + '</a></h3>' +
      '<p>' + marked.parseInline(p.excerpt) + '</p>' +
      '<div class="tags">' + p.tags.map(function (t) { return '<span class="tag-chip">#' + esc(t) + '</span>'; }).join('') + '</div>' +
      '<div class="meta">' + esc(p.mins) + '</div>';
    el.addEventListener('click', function (e) {
      e.preventDefault();
      setHash('post/' + encodeURIComponent(p.slug));
    });
    grid.appendChild(el);
  });

  if (hint) hint.hidden = listed.length > 0 || !!pinned;
}

/* ---- 归档：按年份分组，按时间倒序 ---- */
function renderArchive() {
  const box = document.getElementById('archiveList');
  if (!box) return;
  const groups = new Map();
  POSTS.forEach(function (p) {
    const y = (p.date || '').slice(0, 4) || '未标注';
    if (!groups.has(y)) groups.set(y, []);
    groups.get(y).push(p);
  });
  const years = [...groups.keys()].sort(function (a, b) { return b.localeCompare(a); });
  box.innerHTML = years.map(function (y) {
    const items = groups.get(y).map(function (p) {
      return '<div class="archive-item" data-slug="' + esc(p.slug) + '">' +
        '<span class="d">' + esc((p.date || '').slice(5) || '—') + '</span>' +
        '<span class="t">' + esc(p.title) + '</span>' +
        '<span class="tg">' + esc(p.category) + '</span>' +
        '</div>';
    }).join('');
    return '<div><div class="archive-year">' + esc(y) + ' · ' + groups.get(y).length + ' 篇</div>' + items + '</div>';
  }).join('');
  box.querySelectorAll('.archive-item').forEach(function (el) {
    el.addEventListener('click', function () {
      setHash('post/' + encodeURIComponent(el.getAttribute('data-slug')));
    });
  });
}

/* ---- 阅读全文 ---- */
const SITE_TITLE = '像素灾厄 · CALAMITY PIXEL';

function openPost(p) {
  const reader = document.getElementById('reader');
  if (!reader) return;
  document.getElementById('readerTitle').textContent = p.title;
  const catHtml = '<a class="reader-cat" href="#/category/' + encodeURIComponent(p.category) + '">' + esc(p.category) + '</a>';
  const tagHtml = p.tags.map(function (t) { return '<span class="reader-tag">#' + esc(t) + '</span>'; }).join(' ');
  document.getElementById('readerMeta').innerHTML =
    esc(p.date) + ' · ' + catHtml + (tagHtml ? ' · ' + tagHtml : '') + ' · ' + esc(p.mins);
  document.getElementById('readerBody').innerHTML = marked.parse(p.body);
  reader.classList.add('open');
  document.body.classList.add('locked');
  reader.scrollTop = 0;
  document.title = p.title + ' · ' + SITE_TITLE;
}
function hideReader() {
  const reader = document.getElementById('reader');
  if (reader) reader.classList.remove('open');
  document.body.classList.remove('locked');
  document.title = SITE_TITLE;
}
/* 关闭 = 回到列表路由，由路由驱动 UI */
function closePost() {
  const r = parseHash();
  setHash(r.tag ? 'category/' + encodeURIComponent(r.tag) : '');
}

/* ================= URL 路由（hash，兼容任意静态托管） =================
   #/post/<slug>          直接打开某篇文章
   #/tag/<分类>           只看某个分类
   #/tag/<分类>/post/<slug>  分类视图下打开文章
   ==================================================================== */
function parseHash() {
  const h = decodeURI(location.hash.replace(/^#\/?/, ''));
  const out = { tag: '', slug: '' };
  // category 为主；tag 作为旧链接的兼容别名
  const mCat = h.match(/(?:^|\/)(?:category|tag)\/([^/]+)/);
  const mPost = h.match(/(?:^|\/)post\/([^/]+)/);
  if (mCat) out.tag = decodeURIComponent(mCat[1]);
  if (mPost) out.slug = decodeURIComponent(mPost[1]);
  return out;
}
function setHash(path) {
  const next = path ? '#/' + path : '#/';
  if (location.hash === next) applyRoute();
  else location.hash = next;
}
function findBySlug(slug) {
  return POSTS.find(function (p) { return p.slug === slug; })
    || POSTS.find(function (p) { return p.id === slug; });
}

let lastTag = null;
function applyRoute() {
  const r = parseHash();
  const validTag = r.tag && POSTS.some(function (p) { return p.category === r.tag; });
  activeTag = validTag ? r.tag : ALL;

  if (activeTag !== lastTag) {
    lastTag = activeTag;
    renderFilters();
    renderAll();
  }

  if (r.slug) {
    const p = findBySlug(r.slug);
    if (p) { openPost(p); return; }
  }
  hideReader();
}

window.addEventListener('hashchange', applyRoute);

document.getElementById('readerClose').addEventListener('click', closePost);
document.getElementById('reader').addEventListener('click', function (e) { if (e.target === this) closePost(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.getElementById('reader').classList.contains('open')) closePost(); });
/* 弹层里的标签链接 → 切到该分类 */
document.getElementById('readerMeta').addEventListener('click', function (e) {
  const a = e.target.closest('.reader-cat');
  if (!a) return;
  e.preventDefault();
  const c = decodeURIComponent(a.getAttribute('href').split('/category/')[1]);
  setHash('category/' + encodeURIComponent(c));
});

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
  // 带 #/post/... 或 #/tag/... 直达时跳过启动屏，直接看内容
  const deepLink = /^#\/?(post|tag)\//.test(location.hash);
  if (btn && splash && !deepLink) {
    body.classList.add('locked');
    btn.addEventListener('click', function () {
      splash.classList.add('hide');
      body.classList.remove('locked');
      setTimeout(startReveal, 220);
      setTimeout(function () { if (splash.parentNode) splash.parentNode.removeChild(splash); }, 700);
    });
  } else {
    if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
    body.classList.remove('locked');
    startReveal();
  }
})();

/* ---- 昼夜切换（泰拉瑞亚风：太阳 ↔ 月亮） ---- */
(function () {
  const body = document.body;
  const btn = document.getElementById('dnToggle');
  if (!btn) return;
  function setNight(night) {
    body.classList.toggle('night', night);
    btn.textContent = night ? 'NIGHT' : 'DAY';
    document.querySelectorAll('.sun use').forEach(function (use) {
      use.setAttribute('href', night ? '#pxMoon' : '#pxSun');
    });
  }
  btn.addEventListener('click', function () {
    setNight(!body.classList.contains('night'));
  });
})();

/* ---- 启动：渲染 + 应用当前 URL 路由 ---- */
renderFilters();
renderAll();
renderArchive();
lastTag = activeTag;
applyRoute();
