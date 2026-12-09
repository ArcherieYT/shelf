'use strict';
const loaded = {};
const loadScript = (src) => loaded[src] || (loaded[src] = new Promise((res, rej) => {
  const t = document.createElement('script'); t.src = src; t.onload = res; t.onerror = () => rej(new Error('load ' + src)); document.head.append(t);
}));
const lib = {
  epub: async () => { await loadScript('vendor/jszip.min.js'); await loadScript('vendor/epub.min.js'); },
  pdf: async () => { await loadScript('vendor/pdf.min.js'); pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js'; },
};

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'value') el.value = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(2)) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(kid));
  }
  return el;
}
const ICON = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  pencil: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  folderPlus: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v6M9 13h6"/>',
  export: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  chevD: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  minus: '<path d="M5 12h14"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21.1 7 14.2 2 9.3l6.9-1z"/>',
  library: '<path d="M4 5h3.5v14H4zM9.5 5H13v14H9.5z"/><path d="m15 6.4 3.3-.9 3.4 13.1-3.3.9z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  reading: '<path d="M2 5.5C4 4.5 7 4.5 12 7c5-2.5 8-2.5 10-1.5V19c-2-1-5-1-10 1.5C7 18 4 18 2 19z"/><path d="M12 7v13"/>',
  circle: '<circle cx="12" cy="12" r="8"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
  file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  open: '<path d="M14 3h7v7M21 3l-9 9M10 5H5a2 2 0 0 0-2 2v12h12a2 2 0 0 0 2-2v-5"/>',
  more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  scroll: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 8v3"/>',
  pages: '<path d="M4 4h7v16H4zM13 4h7v16h-7z"/>',
  sidebar: '<path d="M4 6h16M4 12h10M4 18h16"/>',
  fullscreen: '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M21 16v5h-5"/>',
};
function I(name, cls = '') {
  const s = h('span', { class: 'ico ' + cls });
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[name] || ''}</svg>`;
  return s;
}
const load = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k)) }; } catch { return d; } };
const prefs = load('reader3', { font: 'Georgia', size: 18, line: 1.6, theme: 'black', layout: 'dual', wi: 1, coverAlone: true, rtl: true, zoom: 1, outline: true, pagedMode: 'wheel', reverseKeys: false, toolbar: true });
const savePrefs = () => localStorage.setItem('reader3', JSON.stringify(prefs));
const fmtSize = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const fmtDate = (t) => (t ? new Date(t).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const ab = (u8) => u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
const base = (p) => p.split(/[\\/]/).pop();
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

function toast(msg, sticky) {
  const t = h('div', { class: 'toast' }, msg);
  $('#toasts').append(t);
  const rm = () => t.remove();
  if (!sticky) setTimeout(rm, 3800);
  return { set: (m) => (t.textContent = m), done: (m) => { t.textContent = m; setTimeout(rm, 3800); }, close: rm };
}
function showError(title, error) {
  const detail = error instanceof Error ? (error.stack || error.message) : String(error || 'Unknown error');
  document.querySelectorAll('.error-modal').forEach((x) => x.remove());
  const body = h('div', { class: 'error-modal-body' },
    h('p', {}, 'Shelf ran into a problem. You can copy the details below when reporting it.'),
    h('textarea', { class: 'error-detail', readonly: true, value: detail }));
  const m = h('div', { class: 'modal-back error-modal' },
    h('div', { class: 'modal error-box' }, h('h3', {}, title || 'Something went wrong'), body,
      h('div', { class: 'modal-actions' },
        h('button', { class: 'btn', onClick: (e) => { const button = e.currentTarget; const ta = body.querySelector('textarea'); if (!ta) return; ta.focus(); ta.select(); let copied = false; try { copied = !!document.execCommand('copy'); } catch {} if (!copied && navigator.clipboard?.writeText) navigator.clipboard.writeText(detail).catch(() => {}); button.textContent = 'Copied'; } }, 'Copy error'),
        h('button', { class: 'btn primary', onClick: () => m.remove() }, 'Close'))));
  document.body.append(m);
}
addEventListener('error', (e) => { if (e.error) showError('Shelf encountered an error', e.error); });
addEventListener('unhandledrejection', (e) => { e.preventDefault(); showError('Shelf encountered an error', e.reason); });
function confirmBox(title, body, ok = 'Remove') {
  return new Promise((res) => {
    const done = (v) => { m.remove(); res(v); };
    const m = h('div', { class: 'modal-back', onClick: (e) => e.target === m && done(false) },
      h('div', { class: 'modal' }, h('h3', {}, title), h('p', {}, body),
        h('div', { class: 'modal-actions' },
          h('button', { class: 'btn', onClick: () => done(false) }, 'Cancel'),
          h('button', { class: 'btn danger', onClick: () => done(true) }, ok))));
    document.body.append(m);
  });
}
function closeMenus() { document.querySelectorAll('.ctx,.dd-menu').forEach((e) => e.remove()); }
addEventListener('mousedown', (e) => { if (!e.target.closest('.ctx,.dd,.dd-menu')) closeMenus(); });
addEventListener('blur', closeMenus);
function ctxMenu(x, y, items) {
  closeMenus();
  const m = h('div', { class: 'ctx' }, items.map((it) => it === '-' ? h('div', { class: 'sep' })
    : h('button', { class: it.danger ? 'danger' : '', onClick: () => { closeMenus(); it.run(); } }, I(it.icon), it.label)));
  document.body.append(m);
  const r = m.getBoundingClientRect();
  m.style.left = Math.min(x, innerWidth - r.width - 8) + 'px';
  m.style.top = Math.min(y, innerHeight - r.height - 8) + 'px';
}
function dropdown({ value, options, onChange, cls = '', fontPreview = false }) {
  const cur = () => options.find((o) => String(o.value) === String(value)) || options[0];
  const label = h('span', { class: 'dd-label' });
  const btn = h('button', { class: 'dd ' + cls, type: 'button' }, label, I('chevD'));
  const sync = () => { label.textContent = cur().label; if (fontPreview) label.style.fontFamily = `"${cur().value}"`; };
  sync();
  btn.addEventListener('click', () => {
    if (document.querySelector('.dd-menu')) return closeMenus();
    const r = btn.getBoundingClientRect();
    const m = h('div', { class: 'dd-menu' }, options.map((o) => h('button', {
      class: String(o.value) === String(value) ? 'on' : '',
      style: fontPreview ? { fontFamily: `"${o.value}"` } : null,
      onClick: () => { value = o.value; sync(); closeMenus(); onChange(o.value); },
    }, o.label)));
    document.body.append(m);
    m.style.left = r.left + 'px'; m.style.top = r.bottom + 4 + 'px'; m.style.minWidth = r.width + 'px';
  });
  btn.setValue = (v) => { value = v; sync(); };
  return btn;
}

/* ================= state ================= */
const S = {
  books: [], dir: {}, tabs: [{ id: 'home', pane: $('#home') }], active: 'home',
  mode: localStorage.getItem('mode') || 'shelf', q: '', sortKey: 'added', sortDir: -1,
  sel: new Set(), last: null, filter: { type: 'all', value: null }, collapsed: false, open: {},
};
const byId = (id) => S.books.find((b) => b.id === id);
const assetUrl = (p) => api.assetUrl(p);
const coverUrl = (b) => b.cover ? assetUrl(S.dir.covers + '/' + b.cover) + '?v=' + (b.coverV || 0) : null;
function coverEl(b) {
  const u = coverUrl(b);
  if (u) return h('img', { class: 'cover', src: u, alt: '', draggable: 'false' });
  const hue = [...b.title].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 360;
  return h('div', { class: 'cover ph', style: { background: `hsl(${hue} 22% 30%)` } }, h('b', {}, b.title), h('span', {}, b.author || ''));
}
const CMP = {
  title: (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' }),
  author: (a, b) => a.author.localeCompare(b.author, undefined, { sensitivity: 'base' }),
  series: (a, b) => a.series.localeCompare(b.series, undefined, { numeric: true }),
  tags: (a, b) => a.tags.join().localeCompare(b.tags.join()),
  format: (a, b) => a.format.localeCompare(b.format),
  size: (a, b) => a.size - b.size,
  added: (a, b) => a.added - b.added,
  opened: (a, b) => (a.lastOpened || 0) - (b.lastOpened || 0),
  progress: (a, b) => (a.progress || 0) - (b.progress || 0),
};
function matches(b, f) {
  switch (f.type) {
    case 'recent': return !!b.lastOpened;
    case 'progress': return b.progress > 0 && b.progress < 0.98;
    case 'unread': return !(b.progress > 0);
    case 'done': return b.progress >= 0.98;
    case 'author': return b.author === f.value;
    case 'tag': return b.tags.includes(f.value);
    case 'format': return b.format === f.value;
    default: return true;
  }
}
function viewBooks(useFilter) {
  const q = S.q.trim().toLowerCase();
  let l = S.books.filter((b) => (!useFilter || matches(b, S.filter)) &&
    (!q || [b.title, b.author, b.series, b.publisher, b.tags.join(' ')].join(' ').toLowerCase().includes(q)));
  const key = useFilter && S.filter.type === 'recent' && S.sortKey === 'added' ? 'opened' : S.sortKey;
  l.sort((a, b) => (CMP[key] || CMP.added)(a, b) * S.sortDir);
  return l;
}

/* ================= tabs & chrome ================= */
function renderChrome() {
  const mb = $('#modeBtn');
  mb.replaceChildren(I(S.mode === 'manager' ? 'library' : 'sliders'));
  mb.classList.toggle('on', S.mode === 'manager');
  mb.title = S.mode === 'manager' ? 'Back to bookshelf' : 'Library manager';
  mb.onclick = () => { S.mode = S.mode === 'manager' ? 'shelf' : 'manager'; localStorage.setItem('mode', S.mode); S.active = 'home'; render(); };
  $('#tabs').replaceChildren(...S.tabs.map((t) => {
    if (t.id === 'home') {
      return h('button', { class: 'tab home' + (S.active === 'home' ? ' active' : ''), onClick: () => { S.active = 'home'; render(); } },
        I(S.mode === 'manager' ? 'sliders' : 'library'), h('span', { class: 't-label' }, S.mode === 'manager' ? 'Library manager' : 'Library'));
    }
    const b = byId(t.bookId);
    return h('div', { class: 'tab' + (S.active === t.id ? ' active' : ''), title: b ? b.title : '', onClick: () => { S.active = t.id; render(); },
      onAuxclick: (e) => { if (e.button === 1) closeTab(t.id); } },
      h('span', { class: 'fmt-dot' }, b ? b.format.toUpperCase() : ''), h('span', { class: 't-label' }, b ? b.title : 'Book'),
      h('button', { class: 't-close', title: 'Close tab', onClick: (e) => { e.stopPropagation(); closeTab(t.id); } }, I('x')));
  }));
}
function render() {
  renderChrome();
  document.querySelectorAll('.pane').forEach((p) => p.classList.remove('on'));
  const t = S.tabs.find((x) => x.id === S.active) || S.tabs[0];
  t.pane.classList.add('on');
  if (t.id === 'home') renderHome();
  else requestAnimationFrame(() => t.resize && t.resize());
}
function closeTab(id) {
  const i = S.tabs.findIndex((t) => t.id === id);
  if (i < 1) return;
  const t = S.tabs[i];
  try { t.destroy && t.destroy(); } catch {}
  t.pane.remove();
  S.tabs.splice(i, 1);
  if (S.active === id) S.active = (S.tabs[i] || S.tabs[i - 1]).id;
  render();
}
addEventListener('keydown', (e) => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if (e.ctrlKey && e.key.toLowerCase() === 'w' && S.active !== 'home') { e.preventDefault(); closeTab(S.active); }
  else if (e.ctrlKey && e.key === 'Tab') {
    e.preventDefault();
    const i = S.tabs.findIndex((t) => t.id === S.active);
    S.active = S.tabs[(i + (e.shiftKey ? -1 : 1) + S.tabs.length) % S.tabs.length].id; render();
  } else if (e.ctrlKey && e.key.toLowerCase() === 'o') { e.preventDefault(); addBooks(); }
  else if (e.key === 'Delete' && !typing && S.active === 'home' && S.mode === 'manager' && S.sel.size) removeBooks([...S.sel]);
});
addEventListener('resize', debounce(() => {
  const t = S.tabs.find((x) => x.id === S.active);
  if (t && t.resize) t.resize(); 
}, 120));

/* ================= importing ================= */
const loadImg = (url) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
function imgToJpeg(img, maxH = 640) {
  const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
  const sc = Math.min(1, maxH / h0);
  const c = document.createElement('canvas');
  c.width = Math.round(w0 * sc); c.height = Math.round(h0 * sc);
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.86);
}
const stripHtml = (s) => { try { return new DOMParser().parseFromString(s || '', 'text/html').body.textContent.trim(); } catch { return s || ''; } };
async function readEpub(buf) {
  // Import metadata directly from the EPUB ZIP. Loading the full reader here
  // is needlessly expensive and can crash WebView2 on large EPUBs.
  await loadScript('vendor/jszip.min.js');
  const z = await JSZip.loadAsync(ab(buf));
  const text = async (name) => z.file(name) ? z.file(name).async('text') : '';
  const container = await text('META-INF/container.xml');
  const root = new DOMParser().parseFromString(container, 'application/xml')
    .querySelector('rootfile')?.getAttribute('full-path');
  if (!root || !z.file(root)) throw new Error('Invalid EPUB: missing package document');
  const opf = new DOMParser().parseFromString(await text(root), 'application/xml');
  const value = (name) => opf.getElementsByTagNameNS('*', name)[0]?.textContent?.trim() || '';
  const title = value('title');
  const author = value('creator');
  const publisher = value('publisher');
  const description = stripHtml(value('description'));
  let cover = null;
  try {
    const metaCover = [...opf.getElementsByTagName('meta')].find((m) => m.getAttribute('name')?.toLowerCase() === 'cover')?.getAttribute('content');
    const item = [...opf.getElementsByTagName('item')].find((i) => i.getAttribute('id') === metaCover || /cover-image/i.test(i.getAttribute('properties') || ''));
    const href = item?.getAttribute('href');
    if (href) {
      const dir = root.includes('/') ? root.slice(0, root.lastIndexOf('/') + 1) : '';
      const file = z.file(new URL(href, `https://shelf.invalid/${dir}`).pathname.slice(1)) || z.file(dir + href);
      if (file) { const u = URL.createObjectURL(await file.async('blob')); try { cover = imgToJpeg(await loadImg(u)); } finally { URL.revokeObjectURL(u); } }
    }
  } catch {}
  return { meta: { title, author, publisher, description, size: buf.byteLength }, cover };
}
async function readPdf(buf) {
  await lib.pdf();
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
  try {
    let info = {};
    try { info = (await pdf.getMetadata()).info || {}; } catch {}
    let cover = null;
    try {
      const page = await pdf.getPage(1);
      const vp0 = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: 640 / vp0.height });
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: x, viewport: vp }).promise;
      cover = c.toDataURL('image/jpeg', 0.85);
    } catch {}
    return { meta: { title: (info.Title || '').trim(), author: (info.Author || '').trim(), description: (info.Subject || '').trim(), size: buf.byteLength }, cover };
  } finally { try { pdf.destroy(); } catch {} }
}
async function readComic(p) {
  const r = await api.comicImport(p);
  const url = URL.createObjectURL(new Blob([await api.readFile(r.first)]));
  let cover = null;
  try { cover = imgToJpeg(await loadImg(url)); } finally { URL.revokeObjectURL(url); }
  return { id: r.id, pages: r.pages, meta: { title: r.title, author: r.author, series: r.series, size: r.size }, cover };
}
async function importPaths(paths) {
  paths = paths.filter((p) => /\.(epub|pdf|cbr|cbz)$/i.test(p));
  if (!paths.length) return toast('Only EPUB, PDF, CBR and CBZ files can be added.');
  const t = toast('Adding books…', true);
  let ok = 0, dup = 0; const failed = [];
  for (let i = 0; i < paths.length; i++) {
    t.set(`Adding book ${i + 1} of ${paths.length}…`);
    try {
      const buf = /\.(cbr|cbz)$/i.test(paths[i]) ? null : await api.readFile(paths[i]);
      const ext = paths[i].match(/\.(\w+)$/)[1].toLowerCase();
      const info = ext === 'pdf' ? await readPdf(buf) : ext === 'epub' ? await readEpub(buf) : await readComic(paths[i]);
      if (S.books.some((b) => b.size === info.meta.size && b.title === (info.meta.title || b.title) && b.format === ext)) { if (info.id) await api.remove([info.id]); dup++; continue; }
      S.books.push(await api.add({ src: paths[i], meta: info.meta, cover: info.cover, id: info.id, pages: info.pages }));
      ok++;
      if (i % 4 === 3) refreshHome();
    } catch (e) {
      console.error('Shelf import failed', paths[i], e);
      const msg = e?.message || String(e);
      failed.push(`${base(paths[i])}: ${msg}`);
    }
  }
  refreshHome();
  const parts = [`Added ${ok} book${ok === 1 ? '' : 's'}`];
  if (dup) parts.push(`${dup} already in your library`);
  if (failed.length) { parts.push(`couldn't read ${failed.map((x) => x.split(': ')[0]).join(', ')}`); showError('Couldn\'t add one or more books', failed.join('\n')); }
  t.done(parts.join(' · '));
}
async function addBooks() { const p = await api.pickFiles(); if (p.length) importPaths(p); }
async function addFolder() { const p = await api.pickFolder(); if (p.length) importPaths(p); else toast('No supported books found there.'); }
let dragDepth = 0;
addEventListener('dragenter', (e) => { e.preventDefault(); dragDepth++; document.body.classList.add('dragging'); });
addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; document.body.classList.remove('dragging'); } });
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => {
  e.preventDefault(); dragDepth = 0; document.body.classList.remove('dragging');
  const paths = [...e.dataTransfer.files].map((f) => api.pathFor(f)).filter(Boolean);
  if (paths.length) importPaths(paths);
});
addEventListener('tauri-file-drop', (e) => { if (e.detail?.length) importPaths(e.detail); });

async function removeBooks(ids) {
  const n = ids.length;
  const one = n === 1 ? byId(ids[0]) : null;
  if (!(await confirmBox(n === 1 ? 'Remove this book?' : `Remove ${n} books?`,
    one ? `“${one.title}” will be deleted from your library. Your original file isn't touched.` : 'They will be deleted from your library. Your original files aren\'t touched.'))) return;
  ids.forEach((id) => { const t = S.tabs.find((x) => x.bookId === id); if (t) closeTab(t.id); });
  await api.remove(ids);
  S.books = S.books.filter((b) => !ids.includes(b.id));
  ids.forEach((id) => S.sel.delete(id));
  refreshHome();
}
const saveBook = async (id, patch) => { const u = await api.update(id, patch); Object.assign(byId(id), u); return u; };
function editDetails(id) { S.mode = 'manager'; localStorage.setItem('mode', 'manager'); S.sel = new Set([id]); S.last = id; S.filter = { type: 'all' }; S.active = 'home'; render(); }
function bookMenu(e, b) {
  e.preventDefault();
  ctxMenu(e.clientX, e.clientY, [
    { icon: 'book', label: 'Open', run: () => openBook(b.id) },
    { icon: 'pencil', label: 'Edit details', run: () => editDetails(b.id) },
    { icon: 'folder', label: 'Show file in folder', run: () => api.reveal(b.id) },
    '-',
    { icon: 'trash', label: 'Remove from library', danger: true, run: () => removeBooks([b.id]) },
  ]);
}

/* ================= home ================= */
function renderHome() { S.mode === 'manager' ? renderManager() : renderShelf(); }
function refreshHome() { if (S.active === 'home') renderHome(); }

function renderShelf() {
  const pane = $('#home');
  const count = h('p', {});
  const search = h('input', { type: 'search', placeholder: 'Search title, author or tag', value: S.q, onInput: (e) => { S.q = e.target.value; fillRows(); } });
  const sortOpts = [['added', 'Recently added', -1], ['opened', 'Recently opened', -1], ['title', 'Title A–Z', 1], ['author', 'Author A–Z', 1]];
  const sortDD = dropdown({
    value: S.sortKey, options: sortOpts.map(([value, label]) => ({ value, label })),
    onChange: (v) => { S.sortKey = v; S.sortDir = (sortOpts.find((o) => o[0] === v) || [0, 0, -1])[2]; fillRows(); },
  });
  pane.replaceChildren(
    h('div', { class: 'home-head' },
      h('div', { class: 'titles' }, h('h1', {}, 'Library'), count),
      h('label', { class: 'search' }, I('search'), search),
      sortDD,
      h('button', { class: 'btn add', onClick: addBooks, title: 'Add books (Ctrl+O)' }, h('span', { class: 'plus' }, I('plus')), 'Add book')),
    h('div', { class: 'home-scroll' }, h('div', { class: 'grid', id: 'grid' }), h('div', { id: 'gridEmpty' })));
  pane._count = count;
  fillRows();
}
function fillRows() {
  const g = $('#grid');
  if (!g) return;
  const list = viewBooks(false);
  $('#home')._count.textContent = S.q ? `${list.length} of ${S.books.length} books` : `${S.books.length} book${S.books.length === 1 ? '' : 's'}`;
  g.replaceChildren(...list.map((b) => h('button', { class: 'book', title: `${b.title}${b.author ? ' — ' + b.author : ''}`, onClick: () => openBook(b.id), onContextmenu: (e) => bookMenu(e, b) },
    h('div', { class: 'face' }, coverEl(b), b.progress > 0 ? h('div', { class: 'bar' }, h('i', { style: { width: Math.min(100, b.progress * 100) + '%' } })) : null),
    h('div', { class: 'cap' }, h('b', {}, b.title), h('span', {}, b.author || '')))));
  const e = $('#gridEmpty');
  e.replaceChildren(...(!S.books.length ? [h('div', { class: 'empty-home' }, h('h2', {}, 'Your library is empty'),
    h('p', {}, 'Add EPUB, PDF, CBR or CBZ files, or drop them anywhere in this window.'),
    h('button', { class: 'btn add', onClick: addBooks }, h('span', { class: 'plus' }, I('plus')), 'Add book'))]
    : !list.length ? [h('div', { class: 'empty-home' }, h('h2', {}, 'No matches'), h('p', {}, 'Try a different search.'))] : []));
}

/* ---------- manager ---------- */
let mgr = {};
function renderManager() {
  const pane = $('#home');
  mgr = { side: h('aside', { class: 'card side' }), main: h('section', { class: 'card main' }), detail: h('aside', { class: 'card detail' }) };
  pane.replaceChildren(h('div', { class: 'mgr' }, mgr.side, mgr.main, mgr.detail));
  mgrSide(); mgrMain(); mgrDetail();
}
function mgrSide() {
  const s = mgr.side;
  s.classList.toggle('collapsed', S.collapsed);
  const cnt = (type) => S.books.filter((b) => matches(b, { type })).length;
  const nav = (icon, label, f, n) => {
    const on = S.filter.type === f.type && S.filter.value === (f.value ?? null);
    return h('button', { class: 'nav-item' + (on ? ' on' : ''), title: label, onClick: () => { S.filter = { type: f.type, value: f.value ?? null }; mgrSide(); mgrTable(); } },
      icon ? I(icon) : null, h('span', { class: 'label' }, label), n != null ? h('span', { class: 'count' }, n) : null);
  };
  const uniq = (fn) => { const m = new Map(); S.books.forEach((b) => [].concat(fn(b)).filter(Boolean).forEach((v) => m.set(v, (m.get(v) || 0) + 1))); return [...m].sort((a, b) => a[0].localeCompare(b[0])); };
  const acc = (key, icon, label, type, items) => [
    h('button', { class: 'nav-item acc-head' + (S.open[key] ? ' open' : ''), onClick: () => { S.open[key] = !S.open[key]; mgrSide(); } }, I(icon), h('span', { class: 'label' }, label), I('chevD')),
    S.open[key] ? h('div', { class: 'acc-list' }, items.length ? items.map(([v, n]) => nav(null, v, { type, value: v }, n)) : h('div', { class: 'o-none' }, 'None yet')) : null,
  ];
  const total = S.books.reduce((a, b) => a + b.size, 0);
  s.replaceChildren(
    h('div', { class: 'side-top' },
      h('div', { class: 'brand' }, h('div', { class: 'logo' }, I('library')), h('span', { class: 'name' }, 'Shelf')),
      h('button', { class: 'icon-btn', title: S.collapsed ? 'Expand sidebar' : 'Collapse sidebar', onClick: () => { S.collapsed = !S.collapsed; mgrSide(); } }, I('panel'))),
    h('div', { class: 'nav' },
      nav('library', 'All books', { type: 'all' }, S.books.length),
      nav('clock', 'Recently opened', { type: 'recent' }, cnt('recent')),
      nav('reading', 'In progress', { type: 'progress' }, cnt('progress')),
      nav('circle', 'Not started', { type: 'unread' }, cnt('unread')),
      nav('check', 'Finished', { type: 'done' }, cnt('done'))),
    h('div', { class: 'browse' }, h('div', { class: 'head' }, 'Browse by'),
      h('div', { class: 'nav' }, acc('a', 'user', 'Authors', 'author', uniq((b) => b.author)), acc('t', 'tag', 'Tags', 'tag', uniq((b) => b.tags)), acc('f', 'file', 'Formats', 'format', uniq((b) => b.format)))),
    h('div', { class: 'lib-pill' }, I('book'),
      h('div', { class: 'meta' }, h('b', {}, `${S.books.length} book${S.books.length === 1 ? '' : 's'}`), h('span', {}, fmtSize(total))),
      h('button', { class: 'icon-btn', title: 'Open library folder', onClick: () => api.openLibraryFolder() }, I('folder'))));
}
function mgrMain() {
  const m = mgr.main;
  const search = h('input', { type: 'search', placeholder: 'Search library', value: S.q, onInput: (e) => { S.q = e.target.value; mgrTable(); } });
  mgr.btns = {
    open: h('button', { class: 'btn', onClick: () => [...S.sel].slice(0, 5).forEach(openBook) }, I('book'), 'Open'),
    edit: h('button', { class: 'btn', onClick: () => { const i = $('#f-title') || $('#f-author'); i && i.focus(); } }, I('pencil'), 'Edit details'),
    exp: h('button', { class: 'btn', onClick: async () => { const n = await api.exportBooks([...S.sel]); if (n) toast(`Saved ${n} book${n === 1 ? '' : 's'}.`); } }, I('export'), 'Export'),
    del: h('button', { class: 'btn danger', onClick: () => removeBooks([...S.sel]) }, I('trash'), 'Remove'),
  };
  m.replaceChildren(
    h('div', { class: 'm-tools' },
      h('button', { class: 'btn add', onClick: addBooks }, h('span', { class: 'plus' }, I('plus')), 'Add books'),
      h('button', { class: 'btn', onClick: addFolder }, I('folderPlus'), 'Add folder'),
      h('div', { class: 'tool-sep' }), mgr.btns.open, mgr.btns.edit, mgr.btns.exp, mgr.btns.del,
      h('div', { class: 'spacer' }), h('label', { class: 'search' }, I('search'), search)),
    h('div', { class: 'table-wrap', id: 'tableWrap' }));
  mgrTable();
}
function mgrTable() {
  const wrap = $('#tableWrap');
  if (!wrap) return;
  const list = viewBooks(true);
  const cols = [['', null, 'thumb'], ['Title', 'title'], ['Author', 'author'], ['Series', 'series'], ['Tags', 'tags'], ['Format', 'format'], ['Size', 'size'], ['Added', 'added'], ['Progress', 'progress']];
  const head = h('tr', {}, cols.map(([label, key]) => h('th', { onClick: key ? () => { S.sortDir = S.sortKey === key ? -S.sortDir : 1; S.sortKey = key; mgrTable(); } : null },
    label, key && S.sortKey === key ? I(S.sortDir > 0 ? 'up' : 'chevD') : null)));
  const body = h('tbody', {}, list.map((b) => {
    const pct = Math.round((b.progress || 0) * 100);
    return h('tr', { class: S.sel.has(b.id) ? 'sel' : '', 'data-id': b.id,
      onClick: (e) => selectRow(e, b, list), onDblclick: () => openBook(b.id), onContextmenu: (e) => { if (!S.sel.has(b.id)) { S.sel = new Set([b.id]); mgrTable(); mgrDetail(); } bookMenu(e, b); } },
      h('td', { class: 'thumb' }, coverEl(b)), h('td', { class: 'title', title: b.title }, b.title), h('td', {}, b.author), h('td', { class: 'muted' }, b.series),
      h('td', { class: 'muted' }, b.tags.join(', ')), h('td', {}, h('span', { class: 'badge' }, b.format.toUpperCase())),
      h('td', { class: 'muted' }, fmtSize(b.size)), h('td', { class: 'muted' }, fmtDate(b.added)),
      h('td', {}, h('div', { class: 'mini' }, h('i', {}, h('b', { style: { width: pct + '%' } })), pct ? pct + '%' : '—')));
  }));
  wrap.replaceChildren(...[h('table', {}, h('thead', {}, head), body),
    list.length ? null : h('div', { class: 'empty-note' }, S.books.length ? 'No books match.' : 'No books yet. Use Add books, or drop files into this window.')].filter(Boolean));
  const n = [...S.sel].filter((id) => list.some((b) => b.id === id)).length;
  if (mgr.btns) { mgr.btns.open.disabled = !n; mgr.btns.edit.disabled = !n; mgr.btns.exp.disabled = !n; mgr.btns.del.disabled = !n; }
}
function selectRow(e, b, list) {
  if (e.shiftKey && S.last) {
    const a = list.findIndex((x) => x.id === S.last), z = list.findIndex((x) => x.id === b.id);
    if (a >= 0 && z >= 0) S.sel = new Set(list.slice(Math.min(a, z), Math.max(a, z) + 1).map((x) => x.id));
  } else if (e.ctrlKey || e.metaKey) { S.sel.has(b.id) ? S.sel.delete(b.id) : S.sel.add(b.id); S.last = b.id; }
  else { S.sel = new Set([b.id]); S.last = b.id; }
  mgrTable(); mgrDetail();
}
function field(label, input) { return h('label', { class: 'field' }, h('span', {}, label), input); }
function mgrDetail() {
  const d = mgr.detail;
  const sel = [...S.sel].map(byId).filter(Boolean);
  if (!sel.length) { d.replaceChildren(h('div', { class: 'none' }, 'Select a book to see and edit its details.')); return; }
  if (sel.length === 1) {
    const b = sel[0];
    const f = { title: b.title, author: b.author, series: b.series, publisher: b.publisher, tags: b.tags.join(', '), description: b.description, rating: b.rating || 0 };
    const inp = (k, id) => h('input', { id, value: f[k], onInput: (e) => { f[k] = e.target.value; dirty(); } });
    const stars = h('div', { class: 'stars' });
    const drawStars = () => stars.replaceChildren(...[1, 2, 3, 4, 5].map((n) => h('button', { class: f.rating >= n ? 'on' : '', title: `${n} star${n > 1 ? 's' : ''}`, onClick: () => { f.rating = f.rating === n ? 0 : n; drawStars(); dirty(); } }, I('star'))));
    drawStars();
    const saveBtn = h('button', { class: 'btn primary', disabled: true, onClick: async () => {
      await saveBook(b.id, { title: f.title.trim() || b.title, author: f.author.trim(), series: f.series.trim(), publisher: f.publisher.trim(), description: f.description, rating: f.rating, tags: [...new Set(f.tags.split(',').map((x) => x.trim()).filter(Boolean))] });
      toast('Saved.'); mgrSide(); mgrTable(); mgrDetail();
    } }, 'Save changes');
    const revert = h('button', { class: 'btn', disabled: true, onClick: mgrDetail }, 'Revert');
    const dirty = () => { const x = JSON.stringify(f) !== JSON.stringify({ title: b.title, author: b.author, series: b.series, publisher: b.publisher, tags: b.tags.join(', '), description: b.description, rating: b.rating || 0 }); saveBtn.disabled = revert.disabled = !x; };
    const setCover = async () => {
      const dataUrl = await api.pickImage(); if (!dataUrl) return;
      try { Object.assign(b, await api.setCover(b.id, imgToJpeg(await loadImg(dataUrl)))); mgrTable(); mgrDetail(); } catch { toast('That image couldn\'t be used.'); }
    };
    d.replaceChildren(
      h('div', { class: 'd-cover' }, coverEl(b), h('div', { class: 'acts' },
        h('button', { class: 'btn', onClick: setCover }, I('image'), 'Change cover'),
        b.cover ? h('button', { class: 'btn ghost', onClick: async () => { Object.assign(b, await api.setCover(b.id, null)); mgrTable(); mgrDetail(); } }, 'Remove cover') : null,
        h('button', { class: 'btn ghost', onClick: () => api.reveal(b.id) }, I('folder'), 'Show file'))),
      field('Title', inp('title', 'f-title')), field('Author', inp('author', 'f-author')),
      field('Series', inp('series')), field('Publisher', inp('publisher')),
      field('Tags (comma separated)', inp('tags')), field('Rating', stars),
      field('Description', h('textarea', { rows: 5, value: f.description, onInput: (e) => { f.description = e.target.value; dirty(); } })),
      h('div', { class: 'd-foot' }, revert, saveBtn));
    return;
  }
  const f = { author: '', series: '', publisher: '', tags: '' };
  d.replaceChildren(h('h3', { class: 'd-title' }, `${sel.length} books selected`),
    h('p', { class: 'd-note' }, 'Fill in a field to set it on every selected book. Empty fields stay as they are. New tags are added to existing ones.'),
    field('Author', h('input', { onInput: (e) => (f.author = e.target.value) })), field('Series', h('input', { onInput: (e) => (f.series = e.target.value) })),
    field('Publisher', h('input', { onInput: (e) => (f.publisher = e.target.value) })), field('Add tags', h('input', { onInput: (e) => (f.tags = e.target.value) })),
    h('div', { class: 'd-foot' }, h('button', { class: 'btn primary', onClick: async () => {
      const add = f.tags.split(',').map((x) => x.trim()).filter(Boolean);
      for (const b of sel) {
        const p = {};
        if (f.author.trim()) p.author = f.author.trim();
        if (f.series.trim()) p.series = f.series.trim();
        if (f.publisher.trim()) p.publisher = f.publisher.trim();
        if (add.length) p.tags = [...new Set([...b.tags, ...add])];
        if (Object.keys(p).length) await saveBook(b.id, p);
      }
      toast('Updated ' + sel.length + ' books.'); mgrSide(); mgrTable(); mgrDetail();
    } }, 'Apply to all')));
}

/* ================= reader ================= */
const THEMES = { paper: ['#ffffff', '#1f2430'], sepia: ['#f3ead6', '#40362a'], dark: ['#23272e', '#d9dde4'], black: ['#000000', '#c4c8cf'] };
const FONTS = ['Georgia', 'Cambria', 'Constantia', 'Palatino Linotype', 'Times New Roman', 'Segoe UI', 'Calibri', 'Arial', 'Verdana', 'Comic Sans MS'];
const epubCss = () => {
  const [, fg] = THEMES[prefs.theme];
  const light = prefs.theme === 'paper' || prefs.theme === 'sepia';
  return `html{color-scheme:${light ? 'light' : 'dark'}!important}html,body{background:transparent!important;color:${fg}!important}
body{font-family:"${prefs.font}",serif!important;font-size:${prefs.size}px!important;line-height:${prefs.line}!important;zoom:${prefs.zoom}!important}
body *:not(svg):not(svg *){color:inherit!important;font-family:inherit!important}
p,li,dd,dt,blockquote,td,th{font-size:1em!important;line-height:${prefs.line}!important}
a,a *{color:${prefs.theme === 'paper' || prefs.theme === 'sepia' ? '#1f4fd8' : '#8fa8ff'}!important}
img,svg{max-width:100%!important}`;
};
function applyEpubStyle(contents) {
  const doc = contents.document;
  let st = doc.getElementById('shelf-style');
  if (!st) { st = doc.createElement('style'); st.id = 'shelf-style'; doc.head.append(st); }
  st.textContent = epubCss();
}

async function openBook(id) {
  const rec = byId(id);
  if (!rec) return;
  let tab = S.tabs.find((t) => t.bookId === id);
  if (!tab) {
    tab = { id: 'book:' + id, bookId: id, pane: h('div', { class: 'pane' }) };
    $('#panes').append(tab.pane);
    S.tabs.push(tab);
    S.active = tab.id;
    render();
    initReader(tab, rec);
    saveBook(id, { lastOpened: Date.now() });
    return;
  }
  S.active = tab.id; render();
}

const PW = { dual: [920, 1120, 1320], single: [620, 760, 920], scroll: [620, 760, 920] };
function applyPaper(ui) {
  ui.paper.style.setProperty('--pw', PW[prefs.layout][prefs.wi] + 'px');
  ui.paper.classList.toggle('dual', prefs.layout === 'dual');
  ui.root.classList.toggle('scrolled', prefs.layout === 'scroll');
}

function initReader(tab, rec) {
  const kind = rec.format === 'epub' ? 'epub' : rec.format === 'pdf' ? 'pdf' : 'comic';
  const paged = kind !== 'epub';
  const ui = {};
  const root = h('div', { class: `reader ${paged ? 'is-paged' : ''} ${kind === 'comic' ? 'is-comic' : ''} theme-${prefs.theme}` + (prefs.outline ? '' : ' no-outline') });
  ui.root = root;
  const setTheme = (t) => { prefs.theme = t; savePrefs(); root.className = root.className.replace(/theme-\w+/, 'theme-' + t); tab.restyle && tab.restyle(); };
  const appThemeChange = () => setTheme(document.documentElement.dataset.appTheme === 'light' ? 'paper' : 'black');
  addEventListener('shelf-theme-change', appThemeChange);
  const stepper = (get, set, fmt, min, max, step) => {
    const val = h('span', { class: 'val' }, fmt(get()));
    const bump = (d) => { const v = Math.min(max, Math.max(min, Math.round((get() + d) * 100) / 100)); set(v); val.textContent = fmt(v); };
    return h('div', { class: 'stepper' }, h('button', { class: 'icon-btn', title: 'Smaller', onClick: () => bump(-step) }, I('minus')), val, h('button', { class: 'icon-btn', title: 'Larger', onClick: () => bump(step) }, I('plus')));
  };
  ui.label = h('div', { class: 'lbl' }, 'Loading…');
  ui.slider = h('input', { type: 'range', min: 0, max: 1000, value: 0, disabled: true });
  ui.olist = h('div', { class: 'o-list' });
  ui.viewer = h('div', { class: 'viewer' });
  ui.prev = h('button', { class: 'navbtn prev', title: 'Previous page', onClick: () => tab.prev && tab.prev() }, I('left'));
  ui.next = h('button', { class: 'navbtn next', title: 'Next page', onClick: () => tab.next && tab.next() }, I('right'));
  ui.paper = h('div', { class: 'paper' }, ui.viewer);
  ui.scroller = h('div', { class: 'pdf-scroll' });
  ui.stage = h('div', { class: 'stage' }, paged ? ui.scroller : [ui.prev, ui.paper, ui.next]);
  if (paged) {
    ui.stage.append(h('div', { class: 'page-focus-mask top' }), h('div', { class: 'page-focus-mask bottom' }));
  }
  if (paged) ui.stage.style.padding = '0';
  const layoutVal = () => (paged && prefs.layout === 'scroll' ? 'single' : prefs.layout);
  if (paged && prefs.layout === 'scroll') prefs.layout = 'single';
  const zoomVal = h('span', { class: 'val' }, Math.round(prefs.zoom * 100) + '%');
  let zoomTarget = Math.round(prefs.zoom * 100), zoomFrame = 0;
  const applyZoom = (percent, persist = true) => { prefs.zoom = Math.min(3, Math.max(0.4, Math.round(percent) / 100)); if (persist) savePrefs(); zoomVal.textContent = Math.round(prefs.zoom * 100) + '%'; tab.relayout && tab.relayout(); };
  const setZoom = (z) => { zoomTarget = Math.round(z * 100); applyZoom(zoomTarget); };
  const snapZoom = (direction) => { const p = Math.round(prefs.zoom * 100); zoomTarget = direction > 0 ? Math.min(300, Math.ceil((p + 1) / 10) * 10) : Math.max(40, Math.floor((p - 1) / 10) * 10); applyZoom(zoomTarget); };
  const zoomKeys = (e) => { if (S.active !== tab.id || !e.ctrlKey) return; if (e.key === '+' || e.key === '=') { e.preventDefault(); snapZoom(1); } else if (e.key === '-' || e.key === '_') { e.preventDefault(); snapZoom(-1); } };
  const zoomWheel = (e) => {
    if (!e.ctrlKey && !e.metaKey && !e.getModifierState?.('Control')) return;
    if (e.__shelfZoomHandled) return;
    e.__shelfZoomHandled = true;
    e.preventDefault();
    zoomTarget = Math.min(300, Math.max(40, zoomTarget - e.deltaY * 0.2));
    if (zoomFrame) return;
    const animate = () => {
      const current = prefs.zoom * 100, distance = zoomTarget - current;
      if (Math.abs(distance) < 0.5) { applyZoom(zoomTarget); zoomFrame = 0; return; }
      applyZoom(current + distance * 0.35, false);
      zoomFrame = requestAnimationFrame(animate);
    };
    zoomFrame = requestAnimationFrame(animate);
  };
  // Precision touchpads on Windows report a native WM_GESTURE to WebView2,
  // rather than a WheelEvent. Rust forwards its scale as shelf-native-pinch.
  let pinchBase = 0, pinchDone = 0;
  const nativePinch = (e) => {
    if (S.active !== tab.id) return;
    const scale = Number(e.detail?.scale ?? e.detail);
    if (!Number.isFinite(scale) || scale <= 0) return;
    if (!pinchBase) pinchBase = prefs.zoom;
    applyZoom(pinchBase * scale, false);
    clearTimeout(pinchDone);
    pinchDone = setTimeout(() => { pinchBase = 0; savePrefs(); }, 150);
  };
  addEventListener('keydown', zoomKeys);
  addEventListener('shelf-native-pinch', nativePinch);
  root.addEventListener('wheel', zoomWheel, { passive: false, capture: true });
  addEventListener('wheel', zoomWheel, { passive: false, capture: true });
  tab.zoomWheel = zoomWheel;
  tab.zoomCleanup = () => { removeEventListener('keydown', zoomKeys); removeEventListener('shelf-native-pinch', nativePinch); root.removeEventListener('wheel', zoomWheel, true); removeEventListener('wheel', zoomWheel, true); clearTimeout(pinchDone); if (zoomFrame) cancelAnimationFrame(zoomFrame); };
  const re = () => tab.relayout && tab.relayout();
  let layoutControl;
  const applyToolbar = (visible) => { root.classList.toggle('toolbar-hidden', !visible); toolbarToggle.title = visible ? 'Hide toolbar' : 'Show toolbar'; tab.resize && tab.resize(); };
  const setToolbar = (visible) => { prefs.toolbar = !!visible; savePrefs(); S.tabs.forEach((t) => t.setToolbar && t.setToolbar(prefs.toolbar)); };
  const toggleToolbar = () => setToolbar(!prefs.toolbar);
  const toolbarToggle = h('button', { class: 'reader-toolbar-toggle icon-btn', title: prefs.toolbar ? 'Hide toolbar' : 'Show toolbar', onClick: (e) => { e.currentTarget.blur(); toggleToolbar(); } }, I('sliders'));
  tab.setToolbar = applyToolbar;
  let full = false;
  const syncFullscreen = (state = full) => {
    full = !!state;
    root.classList.toggle('fullscreen', full);
    document.body.classList.toggle('shelf-fullscreen', full);
    fsBtn.title = full ? 'Exit fullscreen' : 'Enter fullscreen';
  };
  const toggleFullscreen = async () => {
    try {
      if (api.toggleFullscreen) syncFullscreen(await api.toggleFullscreen());
      else if (document.fullscreenElement) { await document.exitFullscreen(); syncFullscreen(false); }
      else if (document.documentElement.requestFullscreen) { await document.documentElement.requestFullscreen(); syncFullscreen(true); }
    } catch (e) { console.warn('fullscreen', e); }
  };
  const fullscreenKey = (e) => {
    if (S.active !== tab.id) return;
    if (e.key === 'F11' || (e.key === 'Escape' && full)) { e.preventDefault(); e.stopPropagation(); toggleFullscreen(); }
  };
  const fullscreenChanged = () => { if (!api.toggleFullscreen) syncFullscreen(document.fullscreenElement === document.documentElement); };
  addEventListener('fullscreenchange', fullscreenChanged);
  addEventListener('keydown', fullscreenKey, true);
  const fsBtn = h('button', { class: 'fullscreen-btn icon-btn', title: 'Enter fullscreen', onClick: (e) => { e.currentTarget.blur(); toggleFullscreen(); } }, I('fullscreen'));
  const bar = h('div', { class: 'rbar' },
    h('div', { class: 'r-top' },
      h('button', { class: 'icon-btn' + (prefs.outline ? ' on' : ''), title: 'Show or hide the outline', onClick: (e) => { prefs.outline = !prefs.outline; savePrefs(); root.classList.toggle('no-outline', !prefs.outline); e.currentTarget.classList.toggle('on', prefs.outline); setTimeout(() => tab.resize && tab.resize(), 30); } }, I('sidebar')),
      h('div', { class: 'r-title' }, rec.title), h('div', { class: 'r-author' }, rec.author)),
    h('div', { class: 'r-tools' },
      h('span', { class: 'only-epub' }, dropdown({ value: prefs.font, cls: 'font', fontPreview: true, options: FONTS.map((f) => ({ value: f, label: f })), onChange: (v) => { prefs.font = v; savePrefs(); tab.restyle && tab.restyle(); } })),
      h('div', { class: 'tool-sep only-epub' }),
      h('div', { class: 'only-epub', style: { display: 'flex' } }, stepper(() => prefs.size, (v) => { prefs.size = v; savePrefs(); tab.restyle && tab.restyle(); }, (v) => v, 12, 36, 1)),
      h('div', { class: 'tool-sep only-epub' }),
      h('span', { class: 'only-epub' }, dropdown({ value: prefs.line, cls: 'sm', options: [[1.3, 'Tight'], [1.6, 'Normal'], [1.9, 'Relaxed'], [2.2, 'Loose']].map(([value, label]) => ({ value, label })), onChange: (v) => { prefs.line = +v; savePrefs(); tab.restyle && tab.restyle(); } })),
      h('span', { class: 'only-epub' }, dropdown({ value: prefs.wi, cls: 'sm', options: [{ value: 0, label: 'Narrow' }, { value: 1, label: 'Medium' }, { value: 2, label: 'Wide' }], onChange: (v) => { prefs.wi = +v; savePrefs(); applyPaper(ui); setTimeout(() => tab.resize && tab.resize(), 30); } })),
      (layoutControl = dropdown({ value: layoutVal(), cls: 'sm', options: [{ value: 'dual', label: 'Two pages' }, { value: 'single', label: 'One page' }, ...(paged ? [] : [{ value: 'scroll', label: 'Scroll' }])], onChange: (v) => { prefs.layout = v; savePrefs(); re(); } })),
      h('span', { class: 'only-paged' }, dropdown({ value: prefs.coverAlone ? '1' : '0', cls: 'md', options: [{ value: '1', label: 'Cover alone' }, { value: '0', label: 'Pair from page 1' }], onChange: (v) => { prefs.coverAlone = v === '1'; savePrefs(); re(); } })),
      h('span', { class: 'only-paged' }, dropdown({ value: prefs.pagedMode || 'wheel', cls: 'md', options: [{ value: 'wheel', label: 'Mouse wheel' }, { value: 'keys', label: 'Arrow keys' }], onChange: (v) => { prefs.pagedMode = v; savePrefs(); re(); } })),
      h('span', { class: 'only-paged' }, dropdown({ value: prefs.reverseKeys ? 'reverse' : 'normal', cls: 'md', options: [{ value: 'normal', label: 'Arrows normal' }, { value: 'reverse', label: 'Arrows reversed' }], onChange: (v) => { prefs.reverseKeys = v === 'reverse'; savePrefs(); } })),
      h('span', { class: 'only-comic' }, dropdown({ value: prefs.rtl ? 'rtl' : 'ltr', cls: 'md', options: [{ value: 'ltr', label: 'Left to right' }, { value: 'rtl', label: 'Right to left' }], onChange: (v) => { prefs.rtl = v === 'rtl'; savePrefs(); re(); } })),
      h('div', { class: 'stepper', style: { display: 'flex' } }, h('button', { class: 'icon-btn', title: 'Zoom out (Ctrl−)', onClick: () => snapZoom(-1) }, I('minus')), zoomVal, h('button', { class: 'icon-btn', title: 'Zoom in (Ctrl+)', onClick: () => snapZoom(1) }, I('plus')), h('button', { class: 'btn ghost', style: { height: '28px', padding: '0 8px' }, onClick: () => { if (paged) { prefs.layout = 'single'; layoutControl.setValue('single'); savePrefs(); } setZoom(1); } }, 'Fit')),
      h('div', { class: 'tool-sep' })));
  root.append(bar, h('div', { class: 'r-body' }, h('aside', { class: 'outline' }, h('div', { class: 'o-head' }, kind === 'epub' ? 'Chapters' : kind === 'pdf' ? 'Outline' : 'Pages'), ui.olist), ui.stage),
    h('div', { class: 'r-foot' }, ui.slider, ui.label, fsBtn), toolbarToggle);
  tab.pane.append(root);
  applyToolbar(prefs.toolbar);
  if (!paged) applyPaper(ui);
  tab.destroy = () => { tab.dead = true; tab.zoomCleanup && tab.zoomCleanup(); removeEventListener('shelf-theme-change', appThemeChange); removeEventListener('keydown', fullscreenKey, true); removeEventListener('fullscreenchange', fullscreenChanged); if (full && api.toggleFullscreen) api.toggleFullscreen().catch(() => {}); else if (full && document.fullscreenElement) document.exitFullscreen().catch(() => {}); root.remove(); };
  const fail = (e) => { console.error(e); showError(`Couldn\'t open “${rec.title}”`, e); ui.stage.append(h('div', { class: 'r-err' }, 'This file couldn\'t be opened.')); ui.label.textContent = ''; };
  (kind === 'epub' ? openEpub(tab, rec, ui) : kind === 'pdf' ? openPdf(tab, rec, ui) : openComic(tab, rec, ui)).catch(fail);
}

const saveProgress = debounce((id, progress, location) => { const b = byId(id); if (b) { b.progress = progress; b.location = location; } api.update(id, { progress, location }).catch((e) => console.warn('progress save', e)); }, 700);
const outlineBtn = (label, depth, run) => h('button', { class: 'o-item', style: { paddingLeft: 10 + depth * 14 + 'px' }, title: label, onClick: run }, label);

async function openEpub(tab, rec, ui) {
  await lib.epub();
  const book = ePub(assetUrl(await api.bookPath(rec.id)));
  tab.book = book;
  await book.ready;
  // epub.js 0.3 can resolve ready before its queued rendition startup on
  // custom protocols. Wait for the package object explicitly before renderTo.
  const deadline = Date.now() + 10000;
  while (!book.package && Date.now() < deadline) await new Promise((r) => setTimeout(r, 25));
  if (!book.package) throw new Error('EPUB package could not be loaded');
  let rend = null, ready = false, current = null, tocFlat = [];
  const nav = await book.loaded.navigation;
  const draw = (items, depth) => items.forEach((it) => {
    const label = (it.label || '').trim() || 'Untitled';
    const btn = outlineBtn(label, depth, () => rend && rend.display(it.href));
    ui.olist.append(btn);
    tocFlat.push({ href: it.href.split('#')[0], btn });
    if (it.subitems && it.subitems.length) draw(it.subitems, depth + 1);
  });
  draw(nav.toc || [], 0);
  if (!tocFlat.length) ui.olist.append(h('div', { class: 'o-none' }, 'This book has no chapter list.'));
  const norm = (p) => decodeURIComponent(p || '').replace(/^\.?\//, '');
  const markToc = (href) => {
    const f = norm((href || '').split('#')[0]);
    const hit = tocFlat.filter((t) => { const a = norm(t.href); return a === f || a.endsWith('/' + f) || f.endsWith('/' + a); });
    if (!hit.length) return;
    tocFlat.forEach((t) => t.btn.classList.remove('on'));
    hit[0].btn.classList.add('on');
    hit[0].btn.scrollIntoView({ block: 'nearest' });
  };
  const update = (loc) => {
    if (!loc || !loc.start) return;
    current = loc;
    const cfi = loc.start.cfi;
    const have = book.locations.length() > 0;
    const pct = have ? book.locations.percentageFromCfi(cfi) : 0;
    if (have) { ui.slider.disabled = false; ui.slider.value = Math.round(pct * 1000); }
    markToc(loc.start.href);
    const ch = (tocFlat.find((t) => t.btn.classList.contains('on')) || {}).btn;
    ui.label.textContent = (have ? Math.round(pct * 100) + '%' : 'Calculating pages…') + (ch ? '  ·  ' + ch.title : '');
    saveProgress(rec.id, have ? pct : byId(rec.id).progress || 0, cfi);
  };
  let navBusy = false, navRequest = 0, renditionReady = Promise.resolve();
  const navigate = (direction) => {
    navRequest = direction;
    if (navBusy) return;
    const run = async () => {
      await renditionReady.catch(() => {});
      if (!navRequest || !rend || tab.dead) { navBusy = false; return; }
      if (typeof rend.next !== 'function' || typeof rend.prev !== 'function') { navBusy = false; return; }
      const d = navRequest; navRequest = 0; navBusy = true;
      const active = rend;
      try { await (d > 0 ? active.next() : active.prev()); }
      catch (e) { if (!tab.dead) console.warn('EPUB navigation', e); }
      finally { navBusy = false; if (rend === active) run(); }
    };
    run();
  };
  const keys = (e) => {
    if (S.active !== tab.id || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (['ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey)) { e.preventDefault && e.preventDefault(); navigate(1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey)) { e.preventDefault && e.preventDefault(); navigate(-1); }
  };
  const keyup = (e) => { if (['ArrowRight', 'PageDown', 'ArrowLeft', 'PageUp', ' '].includes(e.key)) navRequest = 0; };
  addEventListener('keydown', keys);
  addEventListener('keyup', keyup);
  const mount = async (cfi) => {
    const promise = (async () => {
      const old = rend; rend = null;
      if (old) { try { old.destroy(); } catch {} ui.viewer.replaceChildren(); }
      const lay = prefs.layout, scroll = lay === 'scroll';
      const next = book.renderTo(ui.viewer, { width: '100%', height: '100%', flow: scroll ? 'scrolled' : 'paginated', manager: scroll ? 'continuous' : 'default', spread: lay === 'dual' ? 'always' : 'none', minSpreadWidth: 500 });
      rend = next;
      next.hooks.content.register((c) => { applyEpubStyle(c); c.document && c.document.addEventListener('wheel', tab.zoomWheel, { passive: false, capture: true }); });
      next.on('relocated', update);
      next.on('keydown', keys);
      tab.prev = () => navigate(-1); tab.next = () => navigate(1);
      await next.display(cfi || undefined);
    })();
    renditionReady = promise;
    await promise;
  };
  tab.restyle = () => rend && rend.getContents().forEach(applyEpubStyle);
  tab.resize = () => { if (!rend || !ready) return; const r = ui.viewer.getBoundingClientRect(); if (r.width > 50) { try { rend.resize(r.width, r.height); } catch {} } };
  tab.relayout = () => { applyPaper(ui); requestAnimationFrame(() => mount(current && current.start.cfi)); };
  tab.destroy = () => { tab.dead = true; navRequest = 0; renditionReady = Promise.resolve(); tab.zoomCleanup && tab.zoomCleanup(); removeEventListener('keydown', keys); removeEventListener('keyup', keyup); try { rend && rend.destroy(); rend = null; book.destroy(); } catch {} };
  ui.slider.oninput = () => { const p = ui.slider.value / 1000; try { rend.display(book.locations.cfiFromPercentage(p)); } catch {} };
  const saved = byId(rec.id).location;
  await mount(saved && !String(saved).startsWith('p:') ? saved : undefined);
  ready = true;
  const key = 'loc:' + rec.id;
  try {
    const cached = localStorage.getItem(key);
    if (cached) book.locations.load(cached);
    else { await book.locations.generate(1200); try { localStorage.setItem(key, book.locations.save()); } catch {} }
    if (!tab.dead && current) update(rend.currentLocation());
  } catch (e) { console.warn('locations', e); ui.label.textContent = ''; }
}

/* Shared engine for PDFs and comics: pages laid out as one or two-page spreads. */
async function openPaged(tab, rec, ui, src) {
  const N = src.N, base = src.base;
  const col = h('div', { class: 'pdf-col' });
  ui.scroller.append(col);
  const pages = [];
  for (let n = 1; n <= N; n++) { const el = h('div', { class: 'pg' }); el.dataset.n = n; pages.push(el); }
  let scale = 1, cur = 1, last = 1;
  const mounted = new Map();
  // Pairing landscape pages produces cramped, misleading spreads. Keep the
  // user's preference, but safely fall back to one page for those documents.
  const canDual = base.w <= base.h * 0.9;
  const dual = () => prefs.layout === 'dual' && canDual;
  const fit = () => {
    const avail = Math.max(240, ui.scroller.clientWidth - 64);
    let sc = (dual() ? (avail - 16) / 2 : avail) / base.w;
    // Fit every PDF/comic page (including rectangular pages) to the viewport
    // in single-page mode, and fit both pages together in two-page mode. This
    // prevents a visible slice of the following page below the active page.
    if (ui.scroller.clientHeight > 100) {
      // In keyboard mode the current spread is presented as a focused view:
      // ten pixels above and below, but no visible following-page preview.
      const buffer = prefs.pagedMode === 'keys' ? 20 : 56;
      sc = Math.min(sc, (ui.scroller.clientHeight - buffer) / base.h);
    }
    return Math.min(3, Math.max(0.2, sc)) * prefs.zoom;
  };
  const spreadStart = (i) => { while (i > 0 && pages[i - 1].offsetTop === pages[i].offsetTop) i--; return i; };
  const near = new IntersectionObserver((es) => es.forEach((en) => {
    if (!en.isIntersecting) return;
    const n = +en.target.dataset.n, key = scale.toFixed(3);
    if (mounted.get(n) === key) return;
    mounted.set(n, key);
    src.mount(en.target, n, scale);
  }), { root: ui.scroller, rootMargin: '1800px 0px' });
  const far = new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting) return;
    const n = +en.target.dataset.n;
    if (mounted.has(n)) { mounted.delete(n); src.unmount(en.target, n); }
  }), { root: ui.scroller, rootMargin: '6000px 0px' });
  const observe = () => {
    near.disconnect(); far.disconnect();
    mounted.forEach((_, n) => src.unmount(pages[n - 1], n)); mounted.clear();
    pages.forEach((p) => { near.observe(p); far.observe(p); });
  };
  const layout = () => {
    scale = fit();
    ui.scroller.classList.toggle('keys-mode', prefs.pagedMode === 'keys');
    col.classList.toggle('rtl', !!(src.rtl && prefs.rtl));
    const ghost = () => h('div', { class: 'pg ghost' });
    const spreads = []; let i = 0;
    if (dual()) {
      if (prefs.coverAlone && N > 0) { spreads.push([ghost(), pages[0]]); i = 1; }
      for (; i < N; i += 2) spreads.push(pages[i + 1] ? [pages[i], pages[i + 1]] : [pages[i], ghost()]);
    } else for (; i < N; i++) spreads.push([pages[i]]);
    col.replaceChildren(...spreads.map((s) => h('div', { class: 'sp' }, s)));
    const w = base.w * scale + 'px', hh = base.h * scale + 'px';
    pages.forEach((p) => { p.style.width = w; p.style.height = hh; });
    col.querySelectorAll('.ghost').forEach((g) => { g.style.width = w; g.style.height = hh; });
  };
  const goPage = (n, smooth) => {
    n = Math.min(N, Math.max(1, n));
    ui.scroller.scrollTo({ top: pages[n - 1].offsetTop + col.offsetTop - 14, behavior: smooth ? 'smooth' : 'auto' });
  };
  const report = () => {
    const atEnd = ui.scroller.scrollTop + ui.scroller.clientHeight >= ui.scroller.scrollHeight - 3;
    if (atEnd) {
      cur = last = N;
      ui.slider.value = N;
      ui.label.textContent = `Page ${N} of ${N}`;
      saveProgress(rec.id, 1, 'p:' + N);
      return;
    }
    const y = ui.scroller.scrollTop + ui.scroller.clientHeight * 0.35;
    let lo = 0, hi = N - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (pages[mid].offsetTop + col.offsetTop <= y) lo = mid; else hi = mid - 1; }
    lo = spreadStart(lo);
    cur = lo + 1;
    last = pages[lo + 1] && pages[lo + 1].offsetTop === pages[lo].offsetTop ? lo + 2 : lo + 1;
    ui.slider.value = cur;
    ui.label.textContent = cur === last ? `Page ${cur} of ${N}` : `Pages ${cur}–${last} of ${N}`;
    saveProgress(rec.id, last / N, 'p:' + cur);
  };
  let tick = false;
  ui.scroller.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; report(); }); } }, { passive: true });
  ui.slider.min = 1; ui.slider.max = N; ui.slider.disabled = false;
  ui.slider.oninput = () => goPage(+ui.slider.value);
  const goNext = (smooth = true) => goPage(last + 1, smooth);
  const goPrev = (smooth = true) => goPage(cur > 1 ? spreadStart(cur - 2) + 1 : 1, smooth);
  tab.next = goNext; tab.prev = goPrev;
  let wheelPageAt = 0;
  const wheelPages = (e) => {
    if (prefs.pagedMode !== 'keys' || S.active !== tab.id || Math.abs(e.deltaY) < 2) return;
    e.preventDefault();
    const now = Date.now();
    if (now < wheelPageAt) return;
    wheelPageAt = now + 120;
    e.deltaY > 0 ? goNext(false) : goPrev(false);
  };
  ui.scroller.addEventListener('wheel', wheelPages, { passive: false });
  const keys = (e) => {
    if (S.active !== tab.id || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (prefs.pagedMode !== 'keys') return;
    const forward = prefs.reverseKeys ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';
    const backward = prefs.reverseKeys ? e.key === 'ArrowRight' : e.key === 'ArrowLeft';
    if (forward || e.key === 'PageDown') { e.preventDefault(); goNext(false); }
    else if (backward || e.key === 'PageUp') { e.preventDefault(); goPrev(false); }
  };
  addEventListener('keydown', keys);
  // Observing before restoring the scroll position is racy: the observer can
  // mount page 1, then the saved-page jump causes its still-pending callback
  // to cancel the render for the now-visible page.  Lay out, restore the
  // position, then attach the observers on the next frame instead.
  let observeFrame = 0, relayoutTimer = 0;
  const layoutAt = (page, delayed) => {
    layout();
    goPage(page);
    cancelAnimationFrame(observeFrame);
    observeFrame = requestAnimationFrame(() => {
      if (tab.dead) return;
      observe();
      report();
    });
  };
  tab.relayout = () => {
    // Pinch zoom sends a burst of wheel events.  Rendering every transient
    // percentage repeatedly cancels PDF.js jobs; render once the gesture has
    // paused, at the final scale instead.
    clearTimeout(relayoutTimer);
    relayoutTimer = setTimeout(() => layoutAt(cur), 90);
  };
  tab.resize = () => { if (ui.scroller.clientWidth > 50 && Math.abs(fit() - scale) > 0.01) tab.relayout(); };
  tab.destroy = () => { tab.dead = true; clearTimeout(relayoutTimer); cancelAnimationFrame(observeFrame); tab.zoomCleanup && tab.zoomCleanup(); removeEventListener('keydown', keys); ui.scroller.removeEventListener('wheel', wheelPages); near.disconnect(); far.disconnect(); src.destroy && src.destroy(); };
  await src.outline((label, depth, run) => ui.olist.append(outlineBtn(label, depth, (e) => { ui.olist.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); e.currentTarget.classList.add('on'); run(); })), goPage);
  const saved = String(byId(rec.id).location || '');
  layoutAt(saved.startsWith('p:') ? (+saved.slice(2) || 1) : 1);
}

async function openPdf(tab, rec, ui) {
  await lib.pdf();
  const pdf = await pdfjsLib.getDocument({ data: await api.readBook(rec.id) }).promise;
  const vp1 = (await pdf.getPage(1)).getViewport({ scale: 1 });
  const jobs = new Map();
  return openPaged(tab, rec, ui, {
    N: pdf.numPages, base: { w: vp1.width, h: vp1.height },
    async mount(el, n, scale) {
      const job = {}; jobs.set(n, job);
      try {
        const page = await pdf.getPage(n);
        if (jobs.get(n) !== job) return;
        const vp = page.getViewport({ scale });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const renderVp = page.getViewport({ scale: scale * dpr });
        const c = document.createElement('canvas');
        c.width = Math.floor(renderVp.width); c.height = Math.floor(renderVp.height);
        c.style.width = vp.width + 'px'; c.style.height = vp.height + 'px';
        el.style.width = vp.width + 'px'; el.style.height = vp.height + 'px';
        job.task = page.render({ canvasContext: c.getContext('2d', { alpha: false }), viewport: renderVp });
        await job.task.promise;
        if (jobs.get(n) === job) { el.style.width = vp.width + 'px'; el.style.height = vp.height + 'px'; el.replaceChildren(c); }
      } catch (e) { if (!e || e.name !== 'RenderingCancelledException') { console.error('PDF page render failed', n, e); showError(`Couldn\'t render PDF page ${n}`, e); } }
    },
    unmount(el, n) { const j = jobs.get(n); if (j && j.task) { try { j.task.cancel(); } catch {} } jobs.delete(n); el.replaceChildren(); },
    async outline(add, go) {
      let o = null;
      try { o = await pdf.getOutline(); } catch {}
      const jump = async (dest) => { try { const d = typeof dest === 'string' ? await pdf.getDestination(dest) : dest; go((await pdf.getPageIndex(d[0])) + 1, true); } catch {} };
      const walk = (items, depth) => items.forEach((it) => { add(it.title || 'Untitled', depth, () => jump(it.dest)); if (it.items && it.items.length) walk(it.items, depth + 1); });
      if (o && o.length) walk(o, 0);
      else for (let n = 1; n <= pdf.numPages; n++) add('Page ' + n, 0, () => go(n, true));
    },
    destroy() { try { pdf.destroy(); } catch {} },
  });
}

async function openComic(tab, rec, ui) {
  const urls = (rec.pages || []).map((f) => assetUrl(S.dir.comics + '/' + rec.id + '/' + f));
  if (!urls.length) throw new Error('no pages');
  const im = await loadImg(urls[0]);
  return openPaged(tab, rec, ui, {
    N: urls.length, base: { w: im.naturalWidth, h: im.naturalHeight }, rtl: true, isComic: true,
    mount(el, n) {
      const img = new Image();
      img.decoding = 'async'; img.draggable = false; img.alt = '';
      img.style.cssText = 'display:block;width:100%;height:auto';
      img.onload = () => { el.style.height = 'auto'; };
      img.src = urls[n - 1];
      el.replaceChildren(img);
    },
    unmount(el) { el.replaceChildren(); },
    async outline(add, go) { for (let n = 1; n <= urls.length; n++) add('Page ' + n, 0, () => go(n, true)); },
  });
}

/* ================= start ================= */
(async function init() {
  const setAppTheme = (theme) => { theme = theme === 'light' ? 'light' : 'dark'; document.documentElement.dataset.appTheme = theme; prefs.theme = theme === 'light' ? 'paper' : 'black'; savePrefs(); localStorage.setItem('app-theme', theme); const b = $('#themeBtn'); if (b) { b.replaceChildren(I(theme === 'dark' ? 'sun' : 'moon')); b.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'; } dispatchEvent(new Event('shelf-theme-change')); };
  const themeBtn = $('#themeBtn');
  if (themeBtn) themeBtn.onclick = () => setAppTheme(document.documentElement.dataset.appTheme === 'dark' ? 'light' : 'dark');
  setAppTheme(localStorage.getItem('app-theme') || 'dark');
  $('#minBtn').onclick = () => api.minimize();
  $('#maxBtn').onclick = () => api.toggleMaximize();
  $('#closeBtn').onclick = () => api.close();
  try {
    const r = await api.list();
    S.books = r.books.map((b) => ({ tags: [], series: '', publisher: '', description: '', rating: 0, progress: 0, ...b }));
    S.dir = r.dir;
    render();
  } catch (e) { showError('Shelf could not load your library', e); }
})();
