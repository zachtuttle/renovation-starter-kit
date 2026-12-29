#!/usr/bin/env node
// Edit data/library.js and data/archive.js WITHOUT reading them into a Claude
// session's context. library.js is ~48k tokens; the old "read, merge, write
// back" workflow cost ~96k tokens round-trip to add a couple of entries.
// Every command here is a few hundred tokens in and one line out.
//
// Usage (Claude runs these; you never need to):
//   node tools/lib.js sections
//   node tools/lib.js names <section> [--arch]
//   node tools/lib.js find <term>
//   node tools/lib.js get <section> <name>
//   node tools/lib.js add <section> '<json>'        # add, or replace by name
//   node tools/lib.js add <section> --file <path>   # object or array of objects
//   node tools/lib.js update <section> <name> '<json>'   # merge fields
//   node tools/lib.js archive <section> <name> [reason]
//   node tools/lib.js unarchive <section> <name>
//   node tools/lib.js kv <key> <value>              # context[] {k,v} fact sheet
//   node tools/lib.js meta '<json>'
//   node tools/lib.js tab <key> '<json>'           # add/rename an app tab: {"label":"Tile","lede":"...","picks":"buy"}
//   node tools/lib.js check
//
// Entry shape (see CLAUDE.md): {name, meta, note, price, url, tag, img, src, pros[], cons[], links[[label,url]]}

const fs = require('fs');
const S = require('./store');

const die = (m) => { console.error('error: ' + m); process.exit(1); };
const today = () => new Date().toISOString().slice(0, 10);

const SKIP = new Set(['meta', 'sections']); // not arrays of entries
const KV = new Set(['context']); // {k,v} pairs, not named entries

function load() {
  const lib = S.read('library');
  const arc = S.read('archive');
  if (!arc.header) {
    arc.header = '// Project ARCHIVE — options you ruled out.\n' +
      '// Split out of library.js so runs stop loading data they must not process.\n\n';
  }
  return { lib, arc };
}
const saveLib = (lib) => S.write('library', lib.data, lib.header);
const saveArc = (arc) => S.write('archive', arc.data, arc.header);

function section(data, name, create) {
  if (!(name in data)) {
    if (!create) die(`no such section "${name}". Try: node tools/lib.js sections`);
    data[name] = [];
    // New sections also get a tab in the app (LIBRARY.sections); rename the label later with `tab`.
    if (Array.isArray(data.sections) && !data.sections.some((x) => x.key === name)) {
      data.sections.push({ key: name, label: name.replace(/^./, (c) => c.toUpperCase()), lede: '' });
    }
  }
  if (!Array.isArray(data[name])) die(`"${name}" is not a list of entries`);
  return data[name];
}

const parse = (s) => { try { return JSON.parse(s); } catch (e) { die('bad JSON — ' + e.message); } };

const cmds = {
  tab(key, json) {
    if (!key) die('usage: tab <key> \'{"label":"..","lede":"..","picks":"buy"}\'');
    const { lib } = load();
    const d = lib.data;
    if (!Array.isArray(d.sections)) d.sections = [];
    let t = d.sections.find((x) => x.key === key);
    if (!t) { t = { key, label: key, lede: '' }; d.sections.push(t); }
    Object.assign(t, json ? parse(json) : {});
    if (!Array.isArray(d[key])) d[key] = [];
    saveLib(lib);
    console.log('tab', key, '->', t.label);
  },
  sections() {
    const { lib, arc } = load();
    for (const k of Object.keys(lib.data)) {
      const v = lib.data[k];
      const n = Array.isArray(v) ? v.length + ' entries' : 'object';
      const a = (arc.data[k] || []).length;
      console.log(k.padEnd(14), String(n).padStart(11), a ? `  (+${a} archived)` : '');
    }
  },

  names([sec, flag]) {
    if (!sec) die('usage: names <section> [--arch]');
    const { lib, arc } = load();
    const src = flag === '--arch' ? arc.data : lib.data;
    const arr = flag === '--arch' ? (src[sec] || []) : section(src, sec);
    arr.forEach((e, i) => console.log(String(i).padStart(3), e.name || e.k || '(unnamed)'));
    console.log(`-- ${arr.length} entries in ${sec}${flag === '--arch' ? ' (archive)' : ''}`);
  },

  find([term]) {
    if (!term) die('usage: find <term>');
    const t = term.toLowerCase();
    const { lib, arc } = load();
    let n = 0;
    const scan = (data, label) => {
      for (const k of Object.keys(data)) {
        if (SKIP.has(k) || !Array.isArray(data[k])) continue;
        for (const e of data[k]) {
          if (!JSON.stringify(e).toLowerCase().includes(t)) continue;
          console.log(`${label}${k}::${e.name || e.k || '(unnamed)'}`); n++;
        }
      }
    };
    scan(lib.data, ''); scan(arc.data, 'ARCHIVED ');
    console.log(`-- ${n} match(es)`);
  },

  get([sec, ...rest]) {
    const name = rest.join(' ');
    if (!sec || !name) die('usage: get <section> <name>');
    const { lib, arc } = load();
    let arr = section(lib.data, sec), i = S.findIndex(arr, name);
    if (i < 0 && arc.data[sec]) { arr = arc.data[sec]; i = S.findIndex(arr, name); }
    if (i < 0) die(`not found: ${sec}::${name}`);
    console.log(JSON.stringify(arr[i], null, 2));
  },

  add([sec, ...rest]) {
    if (!sec) die("usage: add <section> '<json>'  |  add <section> --file <path>");
    let payload;
    if (rest[0] === '--file') {
      if (!rest[1]) die('--file needs a path');
      payload = parse(fs.readFileSync(rest[1], 'utf8'));
    } else {
      payload = parse(rest.join(' '));
    }
    const items = Array.isArray(payload) ? payload : [payload];
    const { lib } = load();
    const arr = section(lib.data, sec, true);
    let added = 0, replaced = 0;
    for (const it of items) {
      if (!it || !it.name) die('every entry needs a "name"');
      const i = S.findIndex(arr, it.name);
      if (i >= 0) { arr[i] = Object.assign({}, arr[i], it); replaced++; }
      else { arr.push(it); added++; }
    }
    const r = saveLib(lib);
    console.log(`${sec}: +${added} added, ${replaced} replaced -> ${arr.length} entries (${r.bytes} bytes)`);
  },

  update([sec, name, ...rest]) {
    if (!sec || !name || !rest.length) die("usage: update <section> <name> '<json>'");
    const patch = parse(rest.join(' '));
    const { lib } = load();
    const arr = section(lib.data, sec);
    const i = S.findIndex(arr, name);
    if (i < 0) die(`not found: ${sec}::${name}`);
    arr[i] = Object.assign({}, arr[i], patch);
    saveLib(lib);
    console.log(`updated ${sec}::${arr[i].name} — fields: ${Object.keys(patch).join(', ')}`);
  },

  archive([sec, ...rest]) {
    if (!sec || !rest.length) die('usage: archive <section> <name> [reason]');
    const { lib, arc } = load();
    const arr = section(lib.data, sec);
    // Longest name match first, so a trailing reason doesn't break lookup.
    let i = S.findIndex(arr, rest.join(' ')), reason = '';
    for (let cut = rest.length - 1; i < 0 && cut > 0; cut--) {
      i = S.findIndex(arr, rest.slice(0, cut).join(' '));
      if (i >= 0) reason = rest.slice(cut).join(' ');
    }
    if (i < 0) die(`not found in live ${sec}: ${rest.join(' ')}`);
    const [entry] = arr.splice(i, 1);
    entry.archivedReason = reason || `Archived in app ${today()}`;
    entry.archivedDate = today();
    (arc.data[sec] = arc.data[sec] || []).push(entry);
    saveLib(lib); saveArc(arc);
    console.log(`archived ${sec}::${entry.name} — live ${arr.length}, archive ${arc.data[sec].length}`);
  },

  unarchive([sec, ...rest]) {
    const name = rest.join(' ');
    if (!sec || !name) die('usage: unarchive <section> <name>');
    const { lib, arc } = load();
    const src = arc.data[sec] || [];
    const i = S.findIndex(src, name);
    if (i < 0) die(`not found in archive ${sec}: ${name}`);
    const [entry] = src.splice(i, 1);
    delete entry.archivedReason; delete entry.archivedDate;
    section(lib.data, sec, true).push(entry);
    saveLib(lib); saveArc(arc);
    console.log(`restored ${sec}::${entry.name}`);
  },

  kv([key, ...rest]) {
    // context[] is {k,v} pairs — the project fact sheet, not named entries.
    if (!key || !rest.length) die('usage: kv <key> <value>');
    const value = rest.join(' ');
    const { lib } = load();
    const arr = section(lib.data, 'context');
    const i = arr.findIndex((e) => e.k && e.k.toLowerCase() === key.toLowerCase());
    if (i >= 0) { arr[i].v = value; } else { arr.push({ k: key, v: value }); }
    saveLib(lib);
    console.log(`context::${key} ${i >= 0 ? 'updated' : 'added'} -> ${arr.length} entries`);
  },

  meta([...rest]) {
    if (!rest.length) die("usage: meta '<json>'");
    const patch = parse(rest.join(' '));
    const { lib } = load();
    lib.data.meta = Object.assign({}, lib.data.meta, patch);
    saveLib(lib);
    console.log('meta updated: ' + Object.keys(patch).join(', '));
  },

  check() {
    const { lib, arc } = load();
    let live = 0, archived = 0, problems = 0;
    for (const k of Object.keys(lib.data)) {
      if (!Array.isArray(lib.data[k])) continue;
      live += lib.data[k].length;
      if (KV.has(k) || SKIP.has(k)) continue; // {k,v} pairs have no name to audit
      const seen = new Set();
      for (const e of lib.data[k]) {
        if (!e.name) { console.log(`  ! ${k}: entry with no name`); problems++; continue; }
        if (seen.has(e.name.toLowerCase())) { console.log(`  ! ${k}: duplicate name "${e.name}"`); problems++; }
        seen.add(e.name.toLowerCase());
      }
    }
    for (const k of Object.keys(arc.data)) archived += (arc.data[k] || []).length;
    console.log(`library.js  ${fs.statSync(S.FILES.library.path).size} bytes, ${live} live entries`);
    console.log(`archive.js  ${fs.statSync(S.FILES.archive.path).size} bytes, ${archived} archived entries`);
    console.log(problems ? `${problems} problem(s)` : 'no problems');
  },
};

const [cmd, ...args] = process.argv.slice(2);
if (!cmd || cmd === '--help' || cmd === '-h' || !cmds[cmd]) {
  console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 23).join('\n').replace(/^\/\/ ?/gm, ''));
  process.exit(cmd && !cmds[cmd] ? 1 : 0);
}
cmds[cmd](args);
