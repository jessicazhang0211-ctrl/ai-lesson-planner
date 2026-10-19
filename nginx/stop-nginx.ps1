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

Push-Location $ProjectRoot
try {
    & $NginxExe -p "$ProjectRoot\" -c $ConfigPath -s quit
}
finally {
    Pop-Location
}
