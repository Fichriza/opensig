// Run: node --test test/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { compare, parseRelease } = require('../js/update.js');

test('versions compare part by part', () => {
  assert.equal(compare('1.26.1202', '1.26.1202'), 0);
  assert.equal(compare('v1.26.1202', '1.26.1202'), 0);          // the release tag
  assert.equal(compare('1.26.1202', '1.26.1202.0'), 0);
  assert.equal(compare('1.26.1202.1', '1.26.1202'), 1);         // a second release on one day
  assert.equal(compare('1.26.1203', '1.26.1202.1'), 1);
  assert.equal(compare('1.26.1201.1', '1.26.1202'), -1);
  assert.equal(compare('1.27.101', '1.26.1231'), 1);            // numbers, not text: 101 < 1231 but 27 > 26
  assert.equal(compare('1.26.999', '1.26.1000'), -1);
  assert.equal(compare('v1.26.1223b', '1.26.1223'), 1);         // a letter for a second release on one day
  assert.equal(compare('1.26.1223b', '1.26.1223b'), 0);
  assert.equal(compare('1.26.1223b', '1.26.1223c'), -1);
  assert.equal(compare('1.26.1224', '1.26.1223b'), 1);
});

const sha = c => c.repeat(64);
const release = {
  tag_name: 'v1.26.1203',
  html_url: 'https://github.com/Fichriza/opensig/releases/tag/v1.26.1203',
  body: `Notes\n\n${sha('b')}  OpenSig.exe\n`,
  assets: [
    { name: 'OpenSig-Setup.exe', size: 10, digest: 'sha256:' + sha('A'), browser_download_url: 'https://github.com/Fichriza/opensig/releases/download/v1.26.1203/OpenSig-Setup.exe' },
    { name: 'OpenSig.exe', size: 20, browser_download_url: 'https://github.com/Fichriza/opensig/releases/download/v1.26.1203/OpenSig.exe' },
    { name: 'elsewhere.exe', size: 30, digest: 'sha256:' + sha('c'), browser_download_url: 'https://example.com/elsewhere.exe' }
  ]
};

test('a release gives its version, page and checked files', () => {
  const r = parseRelease(release);
  assert.equal(r.version, '1.26.1203');
  assert.equal(r.page, release.html_url);
  assert.deepEqual(Object.keys(r.files), ['OpenSig-Setup.exe', 'OpenSig.exe']); // only files on OpenSig's release page
  assert.equal(r.files['OpenSig-Setup.exe'].sha256, sha('a'));                  // GitHub's digest, lower case
  assert.equal(r.files['OpenSig.exe'].sha256, sha('b'));                        // no digest: the checksum in the notes
  assert.equal(r.files['OpenSig.exe'].size, 20);
});

test('an answer that is not a release gives nothing to install', () => {
  for (const j of [null, {}, { tag_name: '', assets: 'x' }]) {
    const r = parseRelease(j);
    assert.equal(r.version, '');
    assert.deepEqual(r.files, {});
    assert.equal(r.page, 'https://github.com/Fichriza/opensig/releases/latest');
  }
  assert.equal(parseRelease({ tag_name: 'v2', html_url: 'https://evil.example/page' }).page, 'https://github.com/Fichriza/opensig/releases/latest');
});

test('version.js has the version the builds read', () => {
  const src = fs.readFileSync(path.join(__dirname, '../js/version.js'), 'utf8');
  const m = /OPENSIG_VERSION = '(\d+\.\d+\.\d+(\.\d+)?[a-z]?)'/.exec(src); // the pattern of build.ps1 and build-installer.ps1
  assert.ok(m, 'version.js must set OPENSIG_VERSION in the form the build scripts read');
  const root = {};
  new Function('window', 'globalThis', src)(root, root);
  assert.equal(root.OPENSIG_VERSION, m[1]);
});
