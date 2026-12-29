// Shared read/write for the app's data files.
//
// Both data files are a JS assignment wrapping a strict-JSON object literal:
//   window.LIBRARY = { ... };
// They are loaded via <script src>, NOT fetch(), so the app works from file://
// with no server. That is why they are .js and not .json — do not "simplify"
// them to JSON without also changing index.html.
//
// Everything here operates on disk. Nothing prints the whole file: the point of
// these tools is that a Claude session can edit the library without ever
// holding its ~67k tokens in context.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const FILES = {
  library: { path: path.join(ROOT, 'data/library.js'), global: 'window.LIBRARY' },
  archive: { path: path.join(ROOT, 'data/archive.js'), global: 'window.LIBRARY_ARCHIVE' },
};

function read(which) {
  const f = FILES[which];
  if (!fs.existsSync(f.path)) return { header: '', data: {} };
  const raw = fs.readFileSync(f.path, 'utf8');
  const i = raw.indexOf('{');
  const j = raw.lastIndexOf('}');
  if (i < 0 || j < 0) throw new Error(`${f.path}: no object literal found`);
  let data;
  try {
    data = JSON.parse(raw.slice(i, j + 1));
  } catch (e) {
    throw new Error(`${f.path}: body is not strict JSON — ${e.message}`);
  }
  // Header = everything before the object literal, minus the trailing
  // `window.LIBRARY = ` assignment. Sliced this way rather than by searching for
  // the global's name, because the leading comment mentions it too.
  const header = raw.slice(0, i).replace(/[A-Za-z_$][\w$.]*\s*=\s*$/, '');
  return { header, data };
}

function write(which, data, header) {
  const f = FILES[which];
  const body = JSON.stringify(data, null, 2);
  const out = `${header}${f.global} = ${body};\n`;
  // Parse-check before we overwrite anything.
  const check = out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1);
  JSON.parse(check);
  fs.writeFileSync(f.path, out);
  return { bytes: out.length, path: f.path };
}

// Entries are identified by `name` — the same key the app and selections.json use.
const findIndex = (arr, name) =>
  arr.findIndex((e) => e && e.name && e.name.toLowerCase() === String(name).toLowerCase());

module.exports = { ROOT, FILES, read, write, findIndex };
