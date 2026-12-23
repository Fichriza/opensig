# Builds dist\OpenSig-Setup.exe: the installer (Setup.cs) carrying dist\OpenSig.exe, gzip-compressed.
# OpenSig.exe is built first when it is missing or with -Rebuild. The version shown in Settings ▸ Apps is the one in
# ..\opensig\js\version.js, which OpenSig.exe also carries; -Version only confirms it (a different one stops the build).
# -App packs another build (e.g. dist\OpenSig-new.exe while OpenSig is running).
param([string]$Version = '', [switch]$Rebuild, [string]$App = '')
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$dist = Join-Path $here 'dist'
$cache = Join-Path $env:TEMP 'osbuild'
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$app = if ($App) { (Resolve-Path $App).Path } else { Join-Path $dist 'OpenSig.exe' }
$ico = Join-Path $cache 'opensig.ico'
if ($Rebuild -or -not (Test-Path $app) -or -not (Test-Path $ico)) {
  & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $here 'build.ps1')
  if ($LASTEXITCODE) { throw "build.ps1 failed ($LASTEXITCODE)" }
}
$m = Select-String -Path (Join-Path $here '..\opensig\js\version.js') -Pattern "OPENSIG_VERSION = '(\d+\.\d+\.\d+(\.\d+)?[a-z]?)'"
if (-not $m) { throw 'No OPENSIG_VERSION in opensig\js\version.js' }
$appVersion = $m.Matches[0].Groups[1].Value
if (-not $Version) { $Version = $appVersion }
if ($Version -ne $appVersion) { throw "Version $Version is not the one in opensig\js\version.js ($appVersion). Set it there, then build OpenSig.exe again (-Rebuild)." }
$built = (Get-Item $app).VersionInfo.ProductVersion
if ($built -and $built -ne $Version) { throw "$app is version $built, not $Version. Build it again (-Rebuild)." }
# the assembly version has four numbers: 1.26.1223 is 1.26.1223.0, and 1.26.1223b is 1.26.1223.2
$full = if ($Version -match '^(\d+\.\d+\.\d+)([a-z]?)$') { $Matches[1] + '.' + $(if ($Matches[2]) { [int][char]$Matches[2].ToLower() - 96 } else { 0 }) } else { $Version -replace '[a-z]$' }

# 1. the payload: OpenSig.exe, gzip-compressed
$gz = Join-Path $cache 'OpenSig.exe.gz'
$in = [IO.File]::OpenRead($app); $out = [IO.File]::Create($gz)
$z = New-Object IO.Compression.GZipStream($out, [IO.Compression.CompressionLevel]::Optimal)
$in.CopyTo($z); $z.Close(); $in.Close()

# 2. version information (also shown in the file's Properties ▸ Details)
$info = Join-Path $cache 'SetupInfo.cs'
@"
using System.Reflection;
[assembly: AssemblyTitle("OpenSig Setup")]
[assembly: AssemblyProduct("OpenSig")]
[assembly: AssemblyDescription("Installs OpenSig, signal analysis with linked windows")]
[assembly: AssemblyVersion("$full")]
[assembly: AssemblyFileVersion("$full")]
static class Info { public const string Version = "$Version"; }
"@ | Set-Content -Encoding UTF8 $info

# 3. compile
$setup = Join-Path $dist 'OpenSig-Setup.exe'
& $csc /nologo /target:winexe /platform:anycpu /optimize+ /out:$setup /win32icon:$ico /win32manifest:"$here\app.manifest" `
  /resource:"$gz,payload.OpenSig.exe.gz" /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:System.dll `
  "$here\Setup.cs" $info
if ($LASTEXITCODE -ne 0) { throw "csc failed ($LASTEXITCODE)" }
Get-Item $app, $setup | Select-Object Name, Length, LastWriteTime
