try {
    $word = New-Object -ComObject Word.Application
    Write-Output "Word COM is AVAILABLE: $($word.Version)"
    $word.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
} catch {
    Write-Output "Word COM NOT available: $($_.Exception.Message)"
}

$py = Get-Command py, python, python3, pandoc -ErrorAction SilentlyContinue
if ($py) {
    $py | Format-Table -AutoSize
} else {
    Write-Output "No py/python/pandoc in PATH"
}
