$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$outDir = "$PSScriptRoot\..\report_assets"
if (!(Test-Path $outDir)) {
    New-Item -ItemType Directory -Path $outDir | Out-Null
}

$views = @(
    @{ name = "screenshot_landing.png"; url = "http://127.0.0.1:4173/?view=landing" },
    @{ name = "screenshot_dashboard.png"; url = "http://127.0.0.1:4173/?view=dashboard" },
    @{ name = "screenshot_kanban.png"; url = "http://127.0.0.1:4173/?view=kanban" },
    @{ name = "screenshot_projects.png"; url = "http://127.0.0.1:4173/?view=projects" },
    @{ name = "screenshot_timeline.png"; url = "http://127.0.0.1:4173/?view=timeline" },
    @{ name = "screenshot_team.png"; url = "http://127.0.0.1:4173/?view=team" },
    @{ name = "screenshot_analytics.png"; url = "http://127.0.0.1:4173/?view=analytics" },
    @{ name = "screenshot_financials.png"; url = "http://127.0.0.1:4173/?view=financials" },
    @{ name = "screenshot_settings.png"; url = "http://127.0.0.1:4173/?view=settings" },
    @{ name = "screenshot_superadmin.png"; url = "http://127.0.0.1:4173/?view=superadmin" }
)

foreach ($v in $views) {
    $target = "$outDir\$($v.name)"
    $u = $v.url
    Write-Output "Capturing $($v.name)..."
    Start-Process -FilePath $chrome -ArgumentList "--headless --disable-gpu --window-size=1440,900 --virtual-time-budget=2000 --screenshot=`"$target`" `"$u`"" -Wait
}

Get-ChildItem -Path $outDir -Filter "*.png" | Select-Object Name, Length
