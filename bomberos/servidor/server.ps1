param(
    [int]$StartPort = 8080,
    [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"

# Carpeta raiz de la app (relativa a este script para funcionar en cualquier laptop)
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$packageDir = Split-Path -Parent $scriptDir
$rootFull = [System.IO.Path]::GetFullPath((Join-Path $packageDir "app")).TrimEnd("\") + "\"

if (-not (Test-Path -LiteralPath $rootFull -PathType Container)) {
    throw "No se encontro la carpeta 'app' en: $rootFull"
}

$mimeTypes = @{
    ".html"  = "text/html; charset=utf-8"
    ".css"   = "text/css; charset=utf-8"
    ".js"    = "application/javascript; charset=utf-8"
    ".json"  = "application/json; charset=utf-8"
    ".jpg"   = "image/jpeg"
    ".jpeg"  = "image/jpeg"
    ".png"   = "image/png"
    ".gif"   = "image/gif"
    ".avif"  = "image/avif"
    ".svg"   = "image/svg+xml"
    ".ico"   = "image/x-icon"
    ".pdf"   = "application/pdf"
    ".woff"  = "font/woff"
    ".woff2" = "font/woff2"
}

$listener = $null
$selectedPort = $null

for ($p = $StartPort; $p -le ($StartPort + 15); $p++) {
    $candidateListener = New-Object System.Net.HttpListener
    $candidateListener.Prefixes.Add("http://localhost:$p/")
    try {
        $candidateListener.Start()
        $listener = $candidateListener
        $selectedPort = $p
        break
    }
    catch {
        try { $candidateListener.Close() } catch {}
    }
}

if (-not $listener) {
    Write-Host "Error: No se encontro un puerto libre entre $StartPort y $($StartPort + 15)." -ForegroundColor Red
    Read-Host "Presiona Enter para cerrar"
    exit 1
}

$url = "http://localhost:$selectedPort/"
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  Cuerpo de Bomberos - Libro Digital de Guardia" -ForegroundColor White
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Sistema iniciado en: $url" -ForegroundColor Green
Write-Host ""
Write-Host "  * Si el navegador no se abre solo, entra a la"
Write-Host "    direccion de arriba."
Write-Host "  * No cierres esta ventana mientras uses el sistema."
Write-Host "  * Para detenerlo, cierra esta ventana o presiona Ctrl+C."
Write-Host ""

if (-not $NoBrowser) {
    Start-Process $url
}

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        try {
            $rawPath = [System.Uri]::UnescapeDataString($request.Url.AbsolutePath)
            if ([string]::IsNullOrEmpty($rawPath) -or $rawPath -eq "/") {
                $rawPath = "/index.html"
            }

            $relative = $rawPath.TrimStart("/").Replace("/", "\")
            $candidate = [System.IO.Path]::GetFullPath((Join-Path $rootFull $relative))

            if (-not $candidate.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
                $response.StatusCode = 403
                $bytes = [System.Text.Encoding]::UTF8.GetBytes("403 Forbidden")
                $response.OutputStream.Write($bytes, 0, $bytes.Length)
            }
            elseif (Test-Path -LiteralPath $candidate -PathType Leaf) {
                $ext = [System.IO.Path]::GetExtension($candidate).ToLowerInvariant()
                $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
                $bytes = [System.IO.File]::ReadAllBytes($candidate)

                $response.StatusCode = 200
                $response.ContentType = $contentType
                $response.Headers.Add("Cache-Control", "no-store")
                $response.ContentLength64 = $bytes.Length
                if ($request.HttpMethod -ne "HEAD") {
                    $response.OutputStream.Write($bytes, 0, $bytes.Length)
                }
            }
            else {
                $response.StatusCode = 404
                $response.ContentType = "text/plain; charset=utf-8"
                $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 No encontrado: $rawPath")
                $response.ContentLength64 = $bytes.Length
                if ($request.HttpMethod -ne "HEAD") {
                    $response.OutputStream.Write($bytes, 0, $bytes.Length)
                }
            }
        }
        catch {
            $response.StatusCode = 500
            $bytes = [System.Text.Encoding]::UTF8.GetBytes("500 Error interno")
            try { $response.OutputStream.Write($bytes, 0, $bytes.Length) } catch {}
        }
        finally {
            try { $response.OutputStream.Close() } catch {}
        }
    }
}
finally {
    if ($listener.IsListening) { $listener.Stop() }
    $listener.Close()
}
