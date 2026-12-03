$word = New-Object -ComObject Word.Application
$word.Visible = $false
$doc = $word.Documents.Add()
$sel = $word.Selection

# Test image insertion
$img = "$PSScriptRoot\..\report_assets\college_logo.png"
if (Test-Path $img) {
    $shape = $sel.InlineShapes.AddPicture($img)
    $shape.Width = 100
    $shape.Height = 100
    $sel.ParagraphFormat.Alignment = 1 # Center
    $sel.TypeParagraph()
}

$sel.ParagraphFormat.Alignment = 0 # Left
$sel.Font.Name = "Calibri"
$sel.Font.Size = 14
$sel.Font.Bold = $true
$sel.Font.Color = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(79, 70, 229)) # Indigo
$sel.TypeText("Chapter 1: Test Heading`n")

$sel.Font.Bold = $false
$sel.Font.Size = 11
$sel.Font.Color = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(30, 41, 59))
$sel.TypeText("This is a body paragraph test.`n")

# Test table styling
$table = $doc.Tables.Add($sel.Range, 3, 3)
$table.Borders.Enable = $true
$table.Rows.Item(1).Range.Font.Bold = $true
$table.Rows.Item(1).Range.Shading.BackgroundPatternColor = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(30, 41, 59))
$table.Rows.Item(1).Range.Font.Color = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::White)

$table.Cell(1,1).Range.Text = "Col 1"
$table.Cell(1,2).Range.Text = "Col 2"
$table.Cell(1,3).Range.Text = "Col 3"

$table.Cell(2,1).Range.Text = "Data A"
$table.Cell(2,2).Range.Text = "Data B"
$table.Cell(2,3).Range.Text = "Data C"

$table.Cell(3,1).Range.Text = "Data D"
$table.Cell(3,2).Range.Text = "Data E"
$table.Cell(3,3).Range.Text = "Data F"

$sel.EndKey(6) # wdStory
$sel.TypeParagraph()

# Test code block
$codeRange = $sel.Range
$codeRange.Text = "const testCode = () => { console.log('Hello Word COM'); };`n"
$codeRange.Font.Name = "Consolas"
$codeRange.Font.Size = 9.5
$codeRange.Shading.BackgroundPatternColor = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(244, 244, 246))

$sel.EndKey(6)

$testDocx = "$PSScriptRoot\helper_test.docx"
$testPdf = "$PSScriptRoot\helper_test.pdf"
$doc.SaveAs([ref]$testDocx)
$doc.SaveAs([ref]$testPdf, [ref]17)
$doc.Close()
$word.Quit()
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null

if ((Test-Path $testDocx) -and (Test-Path $testPdf)) {
    Write-Output "Helpers test SUCCESS! Docx and PDF created."
    Remove-Item $testDocx, $testPdf -Force
} else {
    Write-Output "Helpers test FAILED"
}
