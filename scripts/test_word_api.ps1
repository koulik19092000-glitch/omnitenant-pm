$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Add()
$selection = $word.Selection

# Test styles and tables
$selection.Font.Name = "Calibri"
$selection.Font.Size = 16
$selection.Font.Bold = $true
$selection.TypeText("Heading Test`n")
$selection.Font.Bold = $false
$selection.Font.Size = 11
$selection.TypeText("Body text test paragraph.`n")

# Add a test table
$table = $doc.Tables.Add($selection.Range, 2, 2)
$table.Cell(1,1).Range.Text = "Header 1"
$table.Cell(1,2).Range.Text = "Header 2"
$table.Cell(2,1).Range.Text = "Val 1"
$table.Cell(2,2).Range.Text = "Val 2"
$table.Rows.Item(1).Range.Font.Bold = $true

$selection.EndKey(6) # wdStory

# Check saving
$testDocx = "$PSScriptRoot\word_test.docx"
$testPdf = "$PSScriptRoot\word_test.pdf"
$doc.SaveAs([ref]$testDocx)
$doc.SaveAs([ref]$testPdf, [ref]17)
$doc.Close()
$word.Quit()
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null

if ((Test-Path $testDocx) -and (Test-Path $testPdf)) {
    Write-Output "Word COM API test SUCCESS"
    Remove-Item $testDocx, $testPdf -Force
} else {
    Write-Output "FAILED"
}
