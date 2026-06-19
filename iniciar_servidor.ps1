# -------------------------------------------------------------
# Servidor Web Local y Autónomo en PowerShell
# Permite servir la tarjeta digital localmente sin dependencias externas
# -------------------------------------------------------------

$port = 8000
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")

try {
    $listener.Start()
    Clear-Host
    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host "   SERVIDOR LOCAL INICIADO PARA LA TARJETA DIGITAL" -ForegroundColor Green
    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host " Dirección: http://localhost:$port/" -ForegroundColor Yellow
    Write-Host " Ruta física: $PSScriptRoot" -ForegroundColor Gray
    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host " * El sitio web se abrirá automáticamente en tu navegador."
    Write-Host " * Para ver cambios tras editar archivos, solo refresca (F5) en el navegador."
    Write-Host " * Presiona Ctrl + C en esta ventana para apagar el servidor." -ForegroundColor DarkYellow
    Write-Host "==========================================================" -ForegroundColor Cyan

    # Abrir automáticamente en el navegador predeterminado
    Start-Process "http://localhost:$port/"

    # Bucle infinito para recibir y procesar peticiones
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        # Formatear la ruta de solicitud
        $urlPath = $request.Url.LocalPath
        if ($urlPath -eq "/" -or $urlPath -eq "") {
            $urlPath = "/index.html"
        }
        
        # Obtener ruta física del archivo local
        # Eliminamos el primer caracter '/' para evitar rutas incorrectas al unir paths
        $cleanUrlPath = $urlPath.Substring(1).Replace('/', '\')
        $filePath = Join-Path $PSScriptRoot $cleanUrlPath
        
        if (Test-Path $filePath -PathType Leaf) {
            # Leer el archivo como arreglo de bytes
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            
            # Determinar tipo de contenido
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $contentType = switch ($ext) {
                ".html" { "text/html; charset=utf-8" }
                ".css"  { "text/css; charset=utf-8" }
                ".js"   { "application/javascript; charset=utf-8" }
                ".png"  { "image/png" }
                ".jpg"  { "image/jpeg" }
                ".jpeg" { "image/jpeg" }
                ".svg"  { "image/svg+xml" }
                ".ico"  { "image/x-icon" }
                default { "application/octet-stream" }
            }
            
            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            # Archivo no encontrado
            $response.StatusCode = 404
            $errText = "404 - Archivo no encontrado: $urlPath"
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes($errText)
            $response.ContentType = "text/plain; charset=utf-8"
            $response.ContentLength64 = $errBytes.Length
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
        }
        $response.Close()
    }
} catch {
    Write-Host "Error en el servidor: $_" -ForegroundColor Red
} finally {
    if ($listener) {
        $listener.Close()
    }
}
