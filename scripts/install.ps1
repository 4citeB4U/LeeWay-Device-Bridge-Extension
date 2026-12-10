<#
LeeWay Device Bridge extension — one-command install from GitHub.
Downloads the extension source from the canonical release repo, places it in a stable folder,
and registers browser policy so it reinstalls after a browser or machine restart.
#>
param(
  [ValidateSet('All','Chrome','Edge','Brave','Vivaldi','Opera','Chromium')][string]$Browser = 'All',
  [switch]$NoPolicy,
  [switch]$NoExplorer,
  [switch]$SkipElevation
)
$ErrorActionPreference = 'Stop'
$Repo = '4citeB4U/LeeWay-Device-Bridge-Extension'
$Branch = 'main'
$Id = 'gcpakplfhbidlbegfghlckjimmbnplpj'
$Update = "https://raw.githubusercontent.com/$Repo/$Branch/updates.xml"
$Stable = Join-Path $env:USERPROFILE 'LeeWay\Extensions\leeway-device-bridge-v2'

Write-Host '--- 1. Download extension source from GitHub ---'
$zip = Join-Path $env:TEMP 'leeway-extension-release.zip'
$extract = Join-Path $env:TEMP 'leeway-extension-release'
Invoke-WebRequest -Uri "https://github.com/$Repo/archive/refs/heads/$Branch.zip" -OutFile $zip -UseBasicParsing
Remove-Item -LiteralPath $extract -Recurse -Force -ErrorAction SilentlyContinue
Expand-Archive -LiteralPath $zip -DestinationPath $extract -Force
$source = Get-ChildItem -LiteralPath $extract -Recurse -Directory -Filter 'source' -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
if (-not $source -or -not (Test-Path -LiteralPath (Join-Path $source 'manifest.json'))) {
  throw 'MANIFEST_NOT_FOUND_IN_DOWNLOADED_RELEASE'
}
New-Item -ItemType Directory -Force -Path (Split-Path $Stable) | Out-Null
Copy-Item -Path "$source\*" -Destination $Stable -Recurse -Force
Write-Host "EXTENSION_FOLDER=$Stable"
Write-Host "MANIFEST=$((Get-Content -LiteralPath (Join-Path $Stable 'manifest.json') -Raw | ConvertFrom-Json).name)"

if ($NoPolicy) {
  Write-Host '--- policy registration skipped ---'
} else {
  Write-Host '--- 2. Register browser policy ---'
  $roots = @{
    Chrome   = 'SOFTWARE\Policies\Google\Chrome\ExtensionInstallForcelist'
    Edge     = 'SOFTWARE\Policies\Microsoft\Edge\ExtensionInstallForcelist'
    Brave    = 'SOFTWARE\Policies\BraveSoftware\Brave-Browser\ExtensionInstallForcelist'
    Vivaldi  = 'SOFTWARE\Policies\Vivaldi\Vivaldi\ExtensionInstallForcelist'
    Opera    = 'SOFTWARE\Policies\Opera Software\Opera Stable\ExtensionInstallForcelist'
    Chromium = 'SOFTWARE\Policies\Chromium\Chromium\ExtensionInstallForcelist'
  }
  $keys = if ($Browser -eq 'All') { $roots.Keys } else { @($Browser) }
  $hive = if ($SkipElevation) { 'HKLM' } else { 'HKCU' }
  $denied = $false
  foreach ($k in $keys) {
    if (-not $roots.ContainsKey($k)) { continue }
    $path = "${hive}:\$($roots[$k])"
    try {
      reg add $path /v 1 /t REG_SZ /d "$Id;$Update" /f 2>&1 | Out-Null
      if ($LASTEXITCODE -ne 0) { $denied = $true; Write-Host "POLICY_DENIED=$k" }
      else { Write-Host "POLICY_SET=$k" }
    } catch { $denied = $true; Write-Host "POLICY_DENIED=$k" }
  }
  if ($denied -and -not $SkipElevation) {
    Write-Host 'Elevation required. Relaunching as Administrator...'
    $args = @('-NoProfile','-ExecutionPolicy','Bypass','-File',"`"$PSCommandPath`"",'-Browser',$Browser,'-SkipElevation')
    if ($NoExplorer) { $args += '-NoExplorer' }
    Start-Process powershell -Verb RunAs -ArgumentList $args -Wait | Out-Null
    Write-Host 'Elevated registration finished. Restart your browsers.'
  }
  $firefoxDir = 'C:\Program Files\Mozilla Firefox\distribution'
  if ((Test-Path -LiteralPath 'C:\Program Files\Mozilla Firefox\firefox.exe') -and ($Browser -eq 'All' -or $Browser -eq 'Chrome')) {
    # Firefox is handled separately; do not guess its policy path without admin rights.
    Write-Host 'FIREFOX=use firefox/policies.json from the repo (see firefox/INSTALL.md)'
  }
}

if (-not $NoExplorer) {
  Start-Process explorer.exe $Stable | Out-Null
  Write-Host 'Opened the extension folder in Explorer.'
}
Write-Host 'NEXT: chrome://extensions or edge://extensions -> Developer mode ON -> Load unpacked -> choose the folder printed above.'
