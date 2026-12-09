/* Tauri v2 replacement for Electron's preload bridge. */
const invoke = (name, args) => window.__TAURI__.core.invoke(name, args);
const asArgs = (names, values) => Object.fromEntries(names.map((n, i) => [n, values[i]]));
const assetBytes = async (path) => {
  const response = await fetch(window.__TAURI__.core.convertFileSrc(path));
  if (!response.ok) throw new Error(`Could not read file (${response.status})`);
  return new Uint8Array(await response.arrayBuffer());
};
window.api = {
  list: () => invoke('list'),
  pickFiles: () => invoke('pick_files'),
  pickFolder: () => invoke('pick_folder'),
  pickImage: () => invoke('pick_image'),
  // Do not marshal book bytes through invoke: Vec<u8> becomes a huge JSON array.
  readFile: assetBytes,
  readBook: async (id) => assetBytes(await invoke('book_path', { id })),
  bookPath: (id) => invoke('book_path', { id }),
  // The Rust command's argument is named `a`; Tauri matches command keys by name.
  add: (input) => invoke('add', { a: input }),
  comicImport: (src) => invoke('comic_import', { src }),
  update: (id, patch) => invoke('update', { id, patch }),
  setCover: (id, dataUrl) => invoke('set_cover', { id, dataUrl }),
  remove: (ids) => invoke('remove', { ids }),
  reveal: (id) => invoke('reveal', { id }),
  openLibraryFolder: () => invoke('open_library_folder'),
  exportBooks: (ids) => invoke('export_books', { ids }),
  pathFor: () => null,
  assetUrl: (path) => window.__TAURI__.core.convertFileSrc(path),
  minimize: () => invoke('minimize'),
  toggleMaximize: () => invoke('toggle_maximize'),
  toggleFullscreen: () => invoke('toggle_fullscreen'),
  close: () => invoke('close'),
};

window.addEventListener('DOMContentLoaded', async () => {
  const current = window.__TAURI__.webviewWindow.getCurrentWebviewWindow();
  await current.onDragDropEvent((event) => {
    if (event.payload.type === 'enter') document.body.classList.add('dragging');
    if (event.payload.type === 'leave') document.body.classList.remove('dragging');
    if (event.payload.type === 'drop') {
      document.body.classList.remove('dragging');
      window.dispatchEvent(new CustomEvent('tauri-file-drop', { detail: event.payload.paths || [] }));
    }
  });
});
