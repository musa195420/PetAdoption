param([Parameter(ValueFromRemainingArguments = $true)][string[]]$NpmArguments)
$ErrorActionPreference = 'Stop'
$backendRoot = Split-Path -Parent $PSScriptRoot
$runtimeDirectory = Join-Path $backendRoot '.tools'
$runtimePath = Join-Path $runtimeDirectory 'node.exe'
if (-not (Test-Path -LiteralPath $runtimePath)) {
  throw 'Run scripts/setup-node.ps1 first.'
}
$npmDirectory = Split-Path -Parent (Get-Command npm.cmd -ErrorAction Stop).Source
$npmCli = Join-Path $npmDirectory 'node_modules/npm/bin/npm-cli.js'
if (-not (Test-Path -LiteralPath $npmCli)) { throw 'Install npm with Node.js before continuing.' }
$previousPath = $env:Path
try {
  $env:Path = $runtimeDirectory + [IO.Path]::PathSeparator + $env:Path
  & $runtimePath $npmCli @NpmArguments
  $npmExitCode = $LASTEXITCODE
} finally {
  $env:Path = $previousPath
}
exit $npmExitCode
