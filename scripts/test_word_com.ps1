$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Add()
$selection = $word.Selection
$selection.TypeText("Hello World from Word COM!")

$testDocx = "$PSScriptRoot\test.docx"
$testPdf = "$PSScriptRoot\test.pdf"

$doc.SaveAs([ref]$testDocx)
$doc.SaveAs([ref]$testPdf, [ref]17) # 17 = wdFormatPDF
$doc.Close()
$word.Quit()
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null

if (Test-Path $testDocx -and (Test-Path $testPdf)) {
    Write-Output "SUCCESS: Created $testDocx and $testPdf"
    Remove-Item $testDocx, $testPdf -ErrorAction SilentlyContinue
} else {
    Write-Output "FAILED"
}
