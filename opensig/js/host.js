/* OpenSig desktop bridge. Inside OpenSig.exe (WebView2) it talks to the native host; in a browser the same
   calls fall back to web APIs where possible (Web Serial, File System Access) or report "desktop app only". */
(function (root) {
  'use strict';
  const wv = root.chrome && root.chrome.webview;
  const pending = new Map(), listeners = new Map();
  let seq = 0;
  if (wv) wv.addEventListener('message', e => {
    const m = e.data || {};
    if (m.id != null && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id); pending.delete(m.id);
      m.ok ? res(m.result) : rej(new Error(m.error || 'Host request failed'));
    } else if (m.event) (listeners.get(m.event) || []).forEach(f => { try { f(m); } catch (err) { console.error(err); } });
  });
  // a part of a file (readPart) in shared memory: copied out, the shared memory given back at once
  if (wv) wv.addEventListener('sharedbufferreceived', e => {
    const d = e.additionalData || {}, buf = e.getBuffer();
    try { if (pending.has(d.id)) { const { res } = pending.get(d.id); pending.delete(d.id); res(buf.slice(0, d.size)); } }
    finally { try { wv.releaseBuffer(buf); } catch (err) { /* already released */ } }
  });

  const b64 = {
    from(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); },
    to(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
  };

  // A file on disk as a File-like object (name, path, size, lastModified, arrayBuffer(), text(), slice(a, b).arrayBuffer()),
  // read in parts of up to 16 MB that the host hands over in shared memory (readPart), or, with a WebView2 runtime
  // without shared memory (older than 114), over the app's own address as for a video (slower). Never as base64 text in
  // a message, which for a file of more than ~400 MB is longer than a JavaScript string can be.
  let shared = true;
  function diskFile(f) {
    let url = f.url || null;
    async function part(a, b) { // bytes [a, b)
      if (shared) {
        try { return await HOST.call('readPart', { path: f.path, offset: a, length: b - a }); }
        catch (e) { if (!/SharedBuffer|not implemented|no such interface|unable to cast|0x80004002|0x80004001/i.test(e.message)) throw e; shared = false; }
      }
      if (!url) url = (await HOST.call('mediaUrl', { path: f.path })).url;
      const r = await fetch(url, { headers: { Range: `bytes=${a}-${b - 1}` } });
      if (!r.ok) throw new Error(`${f.name} could not be read (${r.status})`);
      return r.arrayBuffer();
    }
    const STEP = 16 << 20;
    async function whole() {
      if (f.size <= STEP) return f.size > 0 ? part(0, f.size) : new ArrayBuffer(0);
      const out = new Uint8Array(f.size);
      for (let a = 0; a < f.size; a += STEP) out.set(new Uint8Array(await part(a, Math.min(f.size, a + STEP))), a);
      return out.buffer;
    }
    return { name: f.name, path: f.path, size: f.size, lastModified: f.mtime || Date.now(),
      arrayBuffer: whole, text: async () => new TextDecoder().decode(await whole()),
      slice: (a, b) => ({ arrayBuffer: async () => {
        b = Math.min(b, f.size); const out = [];
        for (let i = a; i < b; i += STEP) out.push(await part(i, Math.min(b, i + STEP)));
        if (out.length === 1) return out[0];
        const all = new Uint8Array(Math.max(0, b - a)); let at = 0;
        for (const x of out) { all.set(new Uint8Array(x), at); at += x.byteLength; }
        return all.buffer;
      } }) };
  }

  const HOST = {
    available: !!wv,
    b64,
    diskFile,
    // a file by its path, read when needed
    async fileAt(path) { const r = await HOST.call('mediaUrl', { path }); return diskFile({ path, name: path.split(/[\\/]/).pop(), size: r.size, mtime: r.mtime, url: r.url }); },
    call(type, payload) {
      if (!wv) return Promise.reject(new Error('This feature needs the OpenSig desktop app (OpenSig.exe).'));
      const id = ++seq;
      return new Promise((res, rej) => { pending.set(id, { res, rej }); wv.postMessage(Object.assign({ id, type }, payload || {})); });
    },
    on(event, fn) { if (!listeners.has(event)) listeners.set(event, []); listeners.get(event).push(fn); },
    // Native open dialog → [{path, name, buffer}], or with paths: [{path, name, size, mtime}] (the files not read yet)
    async openFiles(filter, multi, paths) {
      if (!wv) return null;
      const r = await HOST.call('openFiles', { filter: filter || 'All supported files|*.*', multi: !!multi, lazy: !!paths });
      return (r || []).map(f => f.b64 != null ? { path: f.path, name: f.name, buffer: b64.to(f.b64) } : f);
    },
    async readFile(path) { const f = await HOST.fileAt(path); return { path, name: f.name, buffer: await f.arrayBuffer() }; },
    // part of a file that another program may still be writing → {size, mtime, buffer}; pickFile only returns a path
    async readRange(path, offset, length) { const r = await HOST.call('readRange', { path, offset, length }); return { size: r.size, mtime: r.mtime, buffer: b64.to(r.b64) }; },
    pickFile(filter) { return HOST.call('pickFile', { filter: filter || 'All files (*.*)|*.*' }); },
    writeFile(path, data, append) { return HOST.call('writeFile', { path, b64: b64.from(data instanceof ArrayBuffer ? data : (data.buffer ? data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) : new TextEncoder().encode(String(data)).buffer)), append: !!append }); },
    writeText(path, text, append) { return HOST.call('writeText', { path, text, append: !!append }); },
    pickFolder(title) { return HOST.call('pickFolder', { title: title || '' }); },
    listFiles(folder, pattern, deep) { return HOST.call('listFiles', { folder, pattern: pattern || '*.*', deep: !!deep }); }, // deep: the folders inside it too
    beep() { if (wv) HOST.call('beep').catch(() => {}); else try { const a = new AudioContext(), o = a.createOscillator(); o.frequency.value = 880; o.connect(a.destination); o.start(); o.stop(a.currentTime + 0.15); } catch (e) { /* no audio */ } }
  };
  root.HOST = HOST;
})(window);
