$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$outDir = "$PSScriptRoot\..\report_assets"
if (!(Test-Path $outDir)) {
    New-Item -ItemType Directory -Path $outDir | Out-Null
}

$url = "https://dashing-melomakarona-61d812.netlify.app"
$target = "$outDir\screenshot_dashboard.png"

Start-Process -FilePath $chrome -ArgumentList "--headless --disable-gpu --window-size=1440,900 --screenshot=`"$target`" $url" -Wait
if (Test-Path $target) {
    $item = Get-Item $target
    Write-Output "Screenshot captured: $target (Size: $($item.Length) bytes)"
} else {
    Write-Output "Screenshot capture failed"
}
