# Loads Backend\.env into the current process environment and starts Spring Boot.
$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

$envFile = Join-Path $scriptDir '.env'
if (-not (Test-Path $envFile)) {
    Write-Error "Missing .env file at $envFile. Copy .env.example to .env and fill in your values."
    exit 1
}

Get-Content $envFile | Where-Object { $_ -and -not $_.TrimStart().StartsWith('#') } | ForEach-Object {
    $parts = $_ -split '=', 2
    if ($parts.Length -eq 2) {
        [System.Environment]::SetEnvironmentVariable($parts[0].Trim(), $parts[1].Trim(), 'Process')
    }
}

Write-Host "Loaded .env. Starting TASKFLOW backend on port $($env:SERVER_PORT)..." -ForegroundColor Green
mvn spring-boot:run
