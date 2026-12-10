# =========================================================
#  HEKATÉ – minimální lokální webový server (bez instalace)
#  Prohlížeč nedovolí Pythonu (Pyodide) načíst soubory přímo
#  z disku (file://), proto hru servírujeme přes http://localhost.
# =========================================================
param([switch]$NoBrowser)
$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

$mime = @{
  ".html" = "text/html; charset=utf-8"; ".css" = "text/css; charset=utf-8"
  ".js" = "text/javascript; charset=utf-8"; ".mjs" = "text/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"; ".wasm" = "application/wasm"
  ".zip" = "application/zip"; ".woff2" = "font/woff2"; ".svg" = "image/svg+xml"
  ".png" = "image/png"; ".jpg" = "image/jpeg"; ".ico" = "image/x-icon"; ".md" = "text/plain; charset=utf-8"
}

# najdi volný port
$listener = $null
foreach ($port in 8123..8140) {
  try {
    $l = New-Object System.Net.HttpListener
    $l.Prefixes.Add("http://localhost:$port/")
    $l.Start()
    $listener = $l
    break
  } catch { }
}
if (-not $listener) { Write-Host "Nepodarilo se najit volny port." -ForegroundColor Red; Read-Host "Enter pro ukonceni"; exit 1 }

$url = $listener.Prefixes | Select-Object -First 1
Write-Host ""
Write-Host "  HEKATE - palubni terminal bezi na $url" -ForegroundColor Yellow
Write-Host "  Toto okno nech otevrene po celou dobu hrani. Hru ukoncis zavrenim okna." -ForegroundColor Gray
Write-Host ""
if (-not $NoBrowser) { Start-Process $url }

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $res = $ctx.Response
  try {
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart("/")
    if ($rel -eq "") { $rel = "index.html" }
    $path = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if (-not $path.StartsWith($root) -or -not (Test-Path $path -PathType Leaf)) {
      $res.StatusCode = 404
      $bytes = [Text.Encoding]::UTF8.GetBytes("404 - soubor nenalezen")
    } else {
      $ext = [IO.Path]::GetExtension($path).ToLower()
      $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
      $bytes = [IO.File]::ReadAllBytes($path)
    }
    $res.Headers.Add("Cache-Control", "no-cache")
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
  } catch {
    $res.StatusCode = 500
  } finally {
    $res.OutputStream.Close()
  }
}
