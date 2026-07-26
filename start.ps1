Write-Host "Starting TENVIC Sports HR Suite..." -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend:  http://localhost:3000" -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "Login: admin@hrsuite.com / admin123" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop both servers" -ForegroundColor Gray
Write-Host ""

$orig = Get-Location
Set-Location "$PSScriptRoot\backend"
$be = Start-Process -NoNewWindow -FilePath "cmd.exe" -ArgumentList "/c npx tsx src/index.ts" -PassThru

Set-Location "$PSScriptRoot\frontend"
$fe = Start-Process -NoNewWindow -FilePath "cmd.exe" -ArgumentList "/c npx vite" -PassThru

Set-Location $orig

Start-Sleep -Seconds 2
Start-Process "http://localhost:5173"

try {
    while ($true) {
        if ($be.HasExited) { Write-Host "Backend crashed! Restarting..." -ForegroundColor Red; $be = Start-Process -NoNewWindow -FilePath "cmd.exe" -ArgumentList "/c cd /d $PSScriptRoot\backend && npx tsx src/index.ts" -PassThru }
        if ($fe.HasExited) { Write-Host "Frontend crashed! Restarting..." -ForegroundColor Red; $fe = Start-Process -NoNewWindow -FilePath "cmd.exe" -ArgumentList "/c cd /d $PSScriptRoot\frontend && npx vite" -PassThru }
        Start-Sleep -Seconds 5
    }
} finally {
    $be.Kill(); $fe.Kill()
}
