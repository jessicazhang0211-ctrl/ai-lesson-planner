param(
    [string]$NginxExe = $env:NGINX_EXE
)

$ErrorActionPreference = "Stop"

$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$ConfigPath = "nginx/conf/nginx.conf"

function Resolve-NginxExe {
    param([string]$Candidate)

    if ($Candidate -and (Test-Path -LiteralPath $Candidate)) {
        return (Resolve-Path -LiteralPath $Candidate).Path
    }

    $local = Get-ChildItem -Path (Join-Path $ProjectRoot "tools") -Recurse -Filter nginx.exe -ErrorAction SilentlyContinue |
        Sort-Object FullName |
        Select-Object -First 1
    if ($local) {
        return $local.FullName
    }

    $cmd = Get-Command nginx -ErrorAction SilentlyContinue
    if ($cmd) {
        return $cmd.Source
    }

    throw "nginx.exe not found. Put Nginx under tools\nginx-* or set NGINX_EXE to the full path."
}

$NginxExe = Resolve-NginxExe $NginxExe

@(
    "nginx/logs",
    "nginx/temp/client_body_temp",
    "nginx/temp/proxy_temp",
    "nginx/temp/fastcgi_temp",
    "nginx/temp/uwsgi_temp",
    "nginx/temp/scgi_temp"
) | ForEach-Object {
    New-Item -ItemType Directory -Force -Path (Join-Path $ProjectRoot $_) | Out-Null
}

$listeners = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
if ($listeners) {
    $processes = $listeners |
        Select-Object -ExpandProperty OwningProcess -Unique |
        ForEach-Object {
            $p = Get-Process -Id $_ -ErrorAction SilentlyContinue
            if ($p) { "$($p.ProcessName) (PID $($_))" } else { "PID $($_)" }
        }
    Write-Host "Port 8000 is already listening: $($processes -join ', ')"
    exit 0
}

Push-Location $ProjectRoot
try {
    & $NginxExe -p "$ProjectRoot\" -c $ConfigPath -t
    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }

    Start-Process -FilePath $NginxExe `
        -ArgumentList @("-p", "$ProjectRoot\", "-c", $ConfigPath) `
        -WorkingDirectory (Split-Path -Parent $NginxExe) `
        -WindowStyle Hidden

    Start-Sleep -Milliseconds 800
    $started = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
    if (-not $started) {
        throw "Nginx was started, but port 8000 is not listening. Check nginx/logs/error.log."
    }

    Write-Host "Nginx is running at http://127.0.0.1:8000"
}
finally {
    Pop-Location
}
