$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$bundledNode = Join-Path $env:USERPROFILE ".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
$node = $null

if (Test-Path $bundledNode) {
  $node = $bundledNode
} else {
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if ($cmd) {
    $node = $cmd.Source
  }
}

if (-not $node) {
  Write-Host "Node.js was not found. Please install Node.js 24+ and run this file again." -ForegroundColor Red
  Read-Host "Press Enter to exit"
  exit 1
}

try {
  & $node --version | Out-Null
} catch {
  Write-Host "Node.js was found but could not be executed:" -ForegroundColor Red
  Write-Host $node
  Read-Host "Press Enter to exit"
  exit 1
}

function Test-PortFree([int]$port) {
  $listener = $null
  try {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Parse("127.0.0.1"), $port)
    $listener.Start()
    return $true
  } catch {
    return $false
  } finally {
    if ($listener) {
      $listener.Stop()
    }
  }
}

$port = 8787
while (-not (Test-PortFree $port)) {
  $port += 1
}

$env:PORT = "$port"
$url = "http://127.0.0.1:$port/"

Write-Host ""
Write-Host "PTCG AI Platform MVP is starting..." -ForegroundColor Cyan
Write-Host "Project folder: $root"
Write-Host "Open URL: $url"
Write-Host "Close this window to stop the server."
Write-Host ""

Start-Job -ScriptBlock {
  param($targetUrl)
  Start-Sleep -Seconds 2
  Start-Process $targetUrl
} -ArgumentList $url | Out-Null

Set-Location $root
& $node "packages/match-server/src/server.ts"
