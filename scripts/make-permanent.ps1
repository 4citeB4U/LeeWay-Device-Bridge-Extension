<# Applies GitHub-based permanent installation policy for the LeeWay extension. #>
param([switch]$SkipElevation)
$ErrorActionPreference = 'Stop'
$Id = 'gcpakplfhbidlbegfghlckjimmbnplpj'
$Update = 'https://raw.githubusercontent.com/4citeB4U/LeeWay-Device-Bridge-Extension/main/updates.xml'
$targets = @(
  'HKLM\SOFTWARE\Policies\Google\Chrome\ExtensionInstallForcelist',
  'HKLM\SOFTWARE\Policies\Microsoft\Edge\ExtensionInstallForcelist'
)
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin -and -not $SkipElevation) {
  Write-Host 'Requesting Administrator permission...'
  $args = @('-NoProfile','-ExecutionPolicy','Bypass','-File',"`"$PSCommandPath`"",'-SkipElevation')
  Start-Process powershell -Verb RunAs -ArgumentList $args -Wait | Out-Null
  Write-Host 'Elevated run finished. Verify below, then restart browsers.'
  exit
}
if (-not $isAdmin) { throw 'STILL_NOT_ADMINISTRATOR' }
foreach ($path in $targets) {
  reg add $path /v 1 /t REG_SZ /d "$Id;$Update" /f 2>&1 | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "FAILED_TO_SET_POLICY=$path" }
  Write-Host "POLICY_SET=$path"
}
foreach ($path in $targets) {
  $out = reg query $path /v 1 2>&1
  Write-Host "$path => $out"
}
Write-Host 'DONE: close and reopen Chrome and Edge.'
