/* OpenSig updates. The version is js/version.js. When the desktop app starts, and from Help ▸ Check for updates…, OpenSig
   asks GitHub for its latest release: only the release's number, page and file list come back, and none of the user's
   files or settings is sent. A newer release is offered; the Windows app downloads it, checks its SHA-256 against the
   release and installs it (host: updateInstall, updateRestart), the Mac app and the browser open the release page.
   In OpenSig.exe the start also tells the splash screen what it is doing (host: splash, splashDone). */
(function (root) {
  'use strict';
  const REPO = 'Fichriza/opensig';
  const LATEST = `https://api.github.com/repos/${REPO}/releases/latest`, PAGE = `https://github.com/${REPO}/releases/latest`;
  const DOWNLOADS = `https://github.com/${REPO}/releases/download/`;

  // part by part, missing parts are 0: 1.26.1202 < 1.26.1202.1 < 1.26.1203; a letter comes after the number without it:
  // 1.26.1223 < 1.26.1223b < 1.26.1224; a leading "v" (the tag) is ignored
  function compare(a, b) {
    const p = v => String(v || '').trim().replace(/^v/i, '').split('.').map(n => { const m = /^(\d+)([a-z]?)/i.exec(n); return m ? +m[1] + (m[2] ? (parseInt(m[2], 36) - 9) / 100 : 0) : 0; });
    const x = p(a), y = p(b);
    for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0) ? 1 : -1;
    return 0;
  }
  // the parts of GitHub's answer the update needs; a file's SHA-256 is GitHub's digest of it, else the one in the notes
  function parseRelease(j) {
    const notes = {};
    for (const m of String((j && j.body) || '').matchAll(/\b([0-9a-f]{64})\s+(\S+)/gi)) notes[m[2]] = m[1].toLowerCase();
    const files = {};
    for (const a of (j && j.assets) || []) {
      const url = String(a.browser_download_url || ''), d = /^sha256:([0-9a-f]{64})$/i.exec(a.digest || '');
      if (url.startsWith(DOWNLOADS)) files[a.name] = { url, size: a.size || 0, sha256: d ? d[1].toLowerCase() : notes[a.name] || '' };
    }
    const page = String((j && j.html_url) || '');
    return { version: String((j && j.tag_name) || '').replace(/^v/i, ''), page: page.startsWith(`https://github.com/${REPO}/`) ? page : PAGE, files };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { compare, parseRelease, REPO };
  if (!root || !root.APP || !root.UI) return;

  const { APP, UI, HOST } = root, S = APP.S, { dialog, toast, h } = UI;
  const VERSION = root.OPENSIG_VERSION || '0';
  const MAC_APP = /OpenSigMac\//.test(navigator.userAgent), DESKTOP = HOST.available || MAC_APP;
  const opts = () => Object.assign({ check: true, skip: '' }, S.settings.updates);
  const setOpts = o => { S.settings.updates = Object.assign(opts(), o); APP.saveSettings(); };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const splash = status => HOST.available ? HOST.call('splash', { status }).catch(() => {}) : Promise.resolve();
  const reveal = () => HOST.available ? HOST.call('splashDone').catch(() => {}) : Promise.resolve();
  const openPage = url => HOST.available ? HOST.call('openUrl', { url }).catch(e => toast(e.message, 'err')) : root.open(url, '_blank', 'noopener');
  const mb = n => (n / 1048576).toFixed(1);

  async function latest(ms = 10000) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
    try {
      let r;
      try { r = await fetch(LATEST, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store', signal: ctl.signal }); }
      catch (e) { throw new Error(ctl.signal.aborted ? `GitHub did not answer within ${ms / 1000} s.` : 'GitHub could not be reached. Is this computer online?'); }
      if (r.status === 403 || r.status === 429) throw new Error('GitHub refused the check for now (too many requests from this network). Try again later.');
      if (!r.ok) throw new Error(`GitHub answered ${r.status} to the update check.`);
      const rel = parseRelease(await r.json());
      if (!rel.version) throw new Error('GitHub gave no version number for the latest release.');
      return rel;
    } finally { clearTimeout(t); }
  }

  // Help ▸ Check for updates…: also offers a version that was skipped
  async function checkNow() {
    toast('Checking for updates…');
    const rel = await latest();
    const c = compare(rel.version, VERSION);
    if (c > 0) return offer(rel);
    toast(c === 0 ? `OpenSig ${VERSION} is the latest version.` : `This OpenSig (${VERSION}) is newer than the latest release (${rel.version}).`);
  }

  async function offer(rel) {
    const install = HOST.available, open = APP.tabs ? APP.tabs.list().some(t => t.wins.size) : S.wins.size > 0;
    const keep = S.settings.restoreLast ? ' Your workspace tabs are saved and open again.' : open ? ' Save your work first: the open windows are not kept.' : '';
    const v = await dialog({
      title: 'Update OpenSig',
      intro: `OpenSig ${rel.version} is available. You have ${VERSION}.`,
      fields: [
        { type: 'info', label: h('button', { type: 'button', class: 'linkish', onclick: () => openPage(rel.page) }, `What is new in ${rel.version}`) },
        { type: 'info', label: install ? 'Install now downloads it from GitHub, checks it, closes OpenSig, installs it and starts it again.' + keep : 'Download it from the release page.' }],
      ok: install ? 'Install now' : 'Open the release page', cancel: 'Later',
      extra: [{ label: 'Skip this version', result: 'skip' }] });
    if (v === 'skip') { setOpts({ skip: rel.version }); toast(`OpenSig ${rel.version} will not be offered at the start again. Help ▸ Check for updates… still finds it.`); return; }
    if (!v) return;
    if (!install) return openPage(rel.page);
    return installUpdate(rel);
  }

  let progress = null;
  if (HOST.available) HOST.on('updateProgress', m => { if (progress) progress(m); });
  async function installUpdate(rel) {
    const ctl = {}, fill = h('div'), bar = h('div', { class: 'upd-bar', role: 'progressbar', 'aria-label': 'Download', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 0 }, fill);
    const text = h('div', {}, 'Connecting to GitHub…');
    let done = false, cancelled = false;
    dialog({ title: 'Updating OpenSig', intro: `Downloading OpenSig ${rel.version}.`, fields: [{ type: 'info', label: h('div', {}, text, bar) }], ok: false, cancel: 'Cancel', control: ctl })
      .then(() => { if (!done) { cancelled = true; HOST.call('updateCancel').catch(() => {}); } });
    progress = m => {
      const pct = m.total > 0 ? Math.min(100, Math.round(100 * m.done / m.total)) : 0;
      fill.style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct);
      text.textContent = m.total > 0 ? `${mb(m.done)} of ${mb(m.total)} MB` : `${mb(m.done)} MB`;
    };
    const fail = async e => {
      done = true; progress = null; ctl.close();
      HOST.call('updateCancel').catch(() => {}); // removes a downloaded file that was not installed
      if (cancelled) { toast('Update cancelled'); return; }
      if (await dialog({ title: 'Update OpenSig', intro: 'The update was not installed. ' + e.message, fields: [], ok: 'Open the release page', cancel: 'Close' })) openPage(rel.page);
    };
    try {
      await HOST.call('updateInstall', { version: rel.version, setup: rel.files['OpenSig-Setup.exe'] || null, exe: rel.files['OpenSig.exe'] || null });
    } catch (e) { return fail(e); }
    if (cancelled) return;
    progress = null; fill.style.width = '100%'; bar.setAttribute('aria-valuenow', 100);
    text.textContent = 'Downloaded and checked. OpenSig closes now and starts again with the new version.';
    await sleep(900);
    if (cancelled) return;
    try { done = true; await HOST.call('updateRestart'); } catch (e) { done = false; return fail(e); }
  }

  // the desktop app's start: the check runs while the splash shows, for at most 2.5 s; an answer that comes later is still offered
  async function onStart() {
    if (!DESKTOP || !opts().check) return reveal();
    await splash('Checking for updates…');
    const pending = latest(8000).catch(e => { console.warn('Update check: ' + e.message); return null; });
    const rel = await Promise.race([pending, sleep(2500).then(() => undefined)]);
    await reveal();
    const r = rel === undefined ? await pending : rel;
    if (!r || compare(r.version, VERSION) <= 0 || r.version === opts().skip) return;
    while (document.querySelector('dialog[open]')) await sleep(500); // after a "Recover workspace" question
    offer(r);
  }

  const help = UI.MENUS.find(m => m.label === 'Help');
  if (help) help.items.splice(help.items.length - 1, 0, { label: 'Check for updates…', run: checkNow });
  if (document.readyState === 'complete') setTimeout(onStart, 0); else addEventListener('load', () => setTimeout(onStart, 0));

  root.UPDATE = { version: VERSION, compare, parseRelease, latest, check: checkNow, offer, options: opts, setOptions: setOpts };
})(typeof window !== 'undefined' ? window : null);
