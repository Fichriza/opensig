"""Builds desktop/dist/OpenSig-mac-source.zip, the Mac download: every file of a commit in mac/ and opensig/ (not
opensig/test/) under OpenSig-mac/, so mac/build-mac.sh finds opensig beside it. The files come from git, not from the
working tree, and get Unix permissions (scripts executable) and the commit's date, so a commit always gives the same zip.
Python 3 standard library only; run from anywhere: python desktop/build-mac-zip.py [commit, default HEAD]"""
import os, subprocess, sys, time, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rev = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'


def git(*args):
    return subprocess.run(['git', '-C', ROOT, *args], capture_output=True, check=True).stdout


files = [f for f in git('ls-tree', '-r', '--name-only', rev, 'mac', 'opensig').decode().splitlines() if not f.startswith('opensig/test/')]
date = time.localtime(int(git('show', '-s', '--format=%ct', rev).decode().strip()))[:6]
out = os.path.join(ROOT, 'desktop', 'dist', 'OpenSig-mac-source.zip')
os.makedirs(os.path.dirname(out), exist_ok=True)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f in sorted(files, key=lambda p: (not p.startswith('mac/'), p.count('/'), p)):  # mac/ first, then by depth
        info = zipfile.ZipInfo('OpenSig-mac/' + f, date)
        info.create_system = 3  # Unix, so macOS keeps the permissions
        info.external_attr = (0o100755 if f.endswith('.sh') else 0o100644) << 16
        info.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(info, git('show', f'{rev}:{f}'))
print(f'{out}: {len(files)} files from {git("rev-parse", "--short", rev).decode().strip()}, {os.path.getsize(out)} bytes')
