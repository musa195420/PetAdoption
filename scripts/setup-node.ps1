# Install the pinned Node runtime inside this repository, without changing PATH.
$ErrorActionPreference = 'Stop'
$backendRoot = Split-Path -Parent $PSScriptRoot
$runtimeDirectory = Join-Path $backendRoot '.tools'
$nodeVersion = (Get-Content -LiteralPath (Join-Path $backendRoot '.nvmrc')).Trim()
$nodeArchitecture = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
$relativeBinary = "win-$nodeArchitecture/node.exe"
$downloadRoot = "https://nodejs.org/dist/v$nodeVersion"
New-Item -ItemType Directory -Force -Path $runtimeDirectory | Out-Null
$runtimePath = Join-Path $runtimeDirectory 'node.exe'
Invoke-WebRequest -UseBasicParsing "$downloadRoot/$relativeBinary" -OutFile $runtimePath
$checksums = (Invoke-WebRequest -UseBasicParsing "$downloadRoot/SHASUMS256.txt").Content
$checksumLine = ($checksums -split "`n" | Where-Object { $_.Trim().EndsWith(" $relativeBinary") })
if (-not $checksumLine) { throw 'Node checksum entry was not found.' }
$expectedHash = ($checksumLine -split '\s+')[0]
$actualHash = (Get-FileHash -LiteralPath $runtimePath -Algorithm SHA256).Hash
if ($actualHash -ne $expectedHash) { throw 'Node runtime checksum verification failed.' }
& $runtimePath --version
Write-Output 'Pinned Node runtime is ready for the VS Code workspace.'
