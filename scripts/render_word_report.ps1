param (
    [string]$JsonPath = "$PSScriptRoot\report_data.json",
    [string]$DocxOut = "$PSScriptRoot\..\OmniTenant_PM_50_Page_Project_Report.docx",
    [string]$PdfOut = "$PSScriptRoot\..\OmniTenant_PM_50_Page_Project_Report.pdf"
)

Add-Type -AssemblyName System.Drawing

$sw = [System.Diagnostics.Stopwatch]::StartNew()
Write-Host "Loading report data from: $JsonPath"
if (-not (Test-Path $JsonPath)) {
    Write-Error "JSON data file not found at $JsonPath"
    exit 1
}

$rawJson = Get-Content $JsonPath -Raw -Encoding UTF8
$items = ConvertFrom-Json $rawJson

Write-Host "Initializing Microsoft Word COM Automation..."
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.ScreenUpdating = $false
$doc = $word.Documents.Add()
$sel = $word.Selection

# Page Setup: Standard Thesis Margins (Left 1.25", Right 1.0", Top 1.0", Bottom 1.0")
$doc.PageSetup.LeftMargin = 90    # 1.25 inches
$doc.PageSetup.RightMargin = 72   # 1.0 inch
$doc.PageSetup.TopMargin = 72     # 1.0 inch
$doc.PageSetup.BottomMargin = 72  # 1.0 inch
$doc.PageSetup.DifferentFirstPageHeaderFooter = -1 # True (Cover page clean)

# Headers & Footers for Section 1
$section = $doc.Sections.Item(1)
$header = $section.Headers.Item(1) # wdHeaderFooterPrimary
$header.Range.Text = "OMNITENANT PM - MCA Major Project Report (1AY25MC025)"
$header.Range.Font.Name = "Calibri"
$header.Range.Font.Size = 8.5
$header.Range.Font.Italic = $true
$header.Range.Font.Color = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(113, 128, 150))
$header.Range.ParagraphFormat.Alignment = 2 # Right align

$footer = $section.Footers.Item(1) # wdHeaderFooterPrimary
$footer.Range.ParagraphFormat.Alignment = 2 # Right align
$null = $footer.Range.Fields.Add($footer.Range, 33) # wdFieldPage

# Palette
$colNavy = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(26, 54, 93))       # #1A365D
$colSlate = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(45, 55, 72))      # #2D3748
$colCodeBg = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(247, 250, 252))  # #F7FAFC
$colAltRow = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(248, 250, 252))  # #F8FAFC
$colBorder = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(203, 213, 224))  # #CBD5E0
$colWhite = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::White)
$colCodeText = [System.Drawing.ColorTranslator]::ToOle([System.Drawing.Color]::FromArgb(30, 41, 59))

Write-Host "Rendering $($items.Count) sections into Word document..."

$itemIndex = 0
foreach ($item in $items) {
    $itemIndex++
    if ($itemIndex % 25 -eq 0) {
        Write-Host "Processing element $itemIndex / $($items.Count)..."
    }

    switch ($item.type) {
        "cover_page" {
            $sel.ParagraphFormat.Alignment = 1 # Center
            $sel.ParagraphFormat.SpaceBefore = 0
            $sel.ParagraphFormat.SpaceAfter = 12

            # College Logo
            $logoPath = [System.IO.Path]::GetFullPath($item.logoPath)
            if (Test-Path $logoPath) {
                $logoShape = $sel.InlineShapes.AddPicture($logoPath)
                $logoShape.Width = 110
                $logoShape.Height = 110
                $sel.TypeParagraph()
            }

            # Institution Name
            $sel.Font.Name = "Calibri"
            $sel.Font.Size = 16
            $sel.Font.Bold = $true
            $sel.Font.Color = $colNavy
            $sel.TypeText("$($item.institution)`n")

            $sel.Font.Size = 10
            $sel.Font.Bold = $false
            $sel.Font.Color = $colSlate
            $sel.TypeText("$($item.institutionAddress)`n")
            $sel.TypeText("($($item.university))`n`n")

            # Project Title
            $sel.Font.Size = 17
            $sel.Font.Bold = $true
            $sel.Font.Color = $colNavy
            $sel.TypeText("$($item.title)`n`n")

            $sel.Font.Size = 11
            $sel.Font.Bold = $false
            $sel.Font.Italic = $true
            $sel.Font.Color = $colSlate
            $sel.TypeText("$($item.subtitle)`n")

            $sel.Font.Size = 13
            $sel.Font.Bold = $true
            $sel.Font.Italic = $false
            $sel.Font.Color = $colNavy
            $sel.TypeText("$($item.degree)`n`n")

            # Candidate & Guide Details in 2-Column Borderless Table
            $metaTable = $doc.Tables.Add($sel.Range, 1, 2)
            $metaTable.Borders.Enable = $false
            $metaTable.Cell(1,1).Range.ParagraphFormat.Alignment = 0 # Left
            $metaTable.Cell(1,1).Range.Font.Name = "Calibri"
            $metaTable.Cell(1,1).Range.Font.Size = 11
            $metaTable.Cell(1,1).Range.Text = "Submitted By:`nKOULIK DE SARKAR`nUSN: 1AY25MC025`nMCA 4th Semester"

            $metaTable.Cell(1,2).Range.ParagraphFormat.Alignment = 2 # Right
            $metaTable.Cell(1,2).Range.Font.Name = "Calibri"
            $metaTable.Cell(1,2).Range.Font.Size = 11
            $metaTable.Cell(1,2).Range.Text = "Under the Guidance of:`nDr. RAJENDRA JOTAWAR`nAssociate Professor`nDept. of MCA, AIT"

            $null = $sel.EndKey(6)
            $sel.TypeParagraph()
            $sel.ParagraphFormat.Alignment = 1 # Center

            $sel.Font.Size = 11
            $sel.Font.Bold = $true
            $sel.Font.Color = $colNavy
            $sel.TypeText("DEPARTMENT OF MASTER OF COMPUTER APPLICATIONS`n")
            $sel.Font.Size = 11
            $sel.Font.Bold = $false
            $sel.Font.Color = $colSlate
            $sel.TypeText("Academic Year: $($item.academicYear)`n")

            $sel.ParagraphFormat.Alignment = 0 # Reset to Left
        }

        "pagebreak" {
            $null = $sel.InsertBreak(7) # wdPageBreak
        }

        "heading1" {
            $sel.ParagraphFormat.Alignment = 0
            $sel.Font.Name = "Calibri"
            $sel.Font.Size = 16
            $sel.Font.Bold = $true
            $sel.Font.Italic = $false
            $sel.Font.Color = $colNavy
            $sel.ParagraphFormat.SpaceBefore = 14
            $sel.ParagraphFormat.SpaceAfter = 6
            $sel.ParagraphFormat.LineSpacingRule = 0 # Single
            $sel.TypeText("$($item.text)`n")
        }

        "heading2" {
            $sel.ParagraphFormat.Alignment = 0
            $sel.Font.Name = "Calibri"
            $sel.Font.Size = 13
            $sel.Font.Bold = $true
            $sel.Font.Italic = $false
            $sel.Font.Color = $colSlate
            $sel.ParagraphFormat.SpaceBefore = 10
            $sel.ParagraphFormat.SpaceAfter = 4
            $sel.TypeText("$($item.text)`n")
        }

        "heading3" {
            $sel.ParagraphFormat.Alignment = 0
            $sel.Font.Name = "Calibri"
            $sel.Font.Size = 11.5
            $sel.Font.Bold = $true
            $sel.Font.Italic = $false
            $sel.Font.Color = $colSlate
            $sel.ParagraphFormat.SpaceBefore = 8
            $sel.ParagraphFormat.SpaceAfter = 3
            $sel.TypeText("$($item.text)`n")
        }

        "paragraph" {
            $sel.ParagraphFormat.Alignment = 3 # wdAlignParagraphJustify
            $sel.Font.Name = "Calibri"
            $sel.Font.Size = 11
            $sel.Font.Bold = $false
            $sel.Font.Italic = $false
            $sel.Font.Color = $colSlate
            $sel.ParagraphFormat.SpaceBefore = 0
            $sel.ParagraphFormat.SpaceAfter = 5
            $sel.ParagraphFormat.LineSpacing = 14.4 # 1.2 line spacing
            $sel.TypeText("$($item.text)`n")
        }

        "code" {
            # Caption
            $sel.ParagraphFormat.Alignment = 0
            $sel.Font.Name = "Calibri"
            $sel.Font.Size = 9.5
            $sel.Font.Bold = $true
            $sel.Font.Italic = $true
            $sel.Font.Color = $colNavy
            $sel.ParagraphFormat.SpaceBefore = 6
            $sel.ParagraphFormat.SpaceAfter = 2
            $sel.TypeText("$($item.caption)`n")

            # Code text with shading and monospace font
            $codeRange = $sel.Range
            $codeRange.Text = "$($item.text)`n"
            $codeRange.Font.Name = "Consolas"
            $codeRange.Font.Size = 8.5
            $codeRange.Font.Bold = $false
            $codeRange.Font.Italic = $false
            $codeRange.Font.Color = $colCodeText
            $codeRange.ParagraphFormat.LineSpacingRule = 0 # Single
            $codeRange.ParagraphFormat.SpaceBefore = 0
            $codeRange.ParagraphFormat.SpaceAfter = 0
            $codeRange.Shading.BackgroundPatternColor = $colCodeBg
            $null = $sel.EndKey(6)
            $sel.TypeParagraph()
        }

        "table" {
            $rowCount = $item.rows.Count + 1
            $colCount = $item.headers.Count
            $table = $doc.Tables.Add($sel.Range, $rowCount, $colCount)
            $table.Borders.Enable = $true
            $table.Borders.InsideColor = $colBorder
            $table.Borders.OutsideColor = $colBorder
            $table.AutoFitBehavior(2) # wdAutoFitWindow

            # Header Row
            $headerRow = $table.Rows.Item(1)
            $headerRow.Range.Font.Name = "Calibri"
            $headerRow.Range.Font.Bold = $true
            $headerRow.Range.Font.Size = 9.5
            $headerRow.Range.Font.Color = $colWhite
            $headerRow.Range.Shading.BackgroundPatternColor = $colNavy
            $headerRow.HeadingFormat = -1 # Repeat header on new page

            for ($c = 0; $c -lt $colCount; $c++) {
                $table.Cell(1, $c + 1).Range.Text = $item.headers[$c]
                $table.Cell(1, $c + 1).Range.ParagraphFormat.Alignment = 1 # Center
            }

            # Data Rows
            for ($r = 0; $r -lt $item.rows.Count; $r++) {
                $rowObj = $item.rows[$r]
                for ($c = 0; $c -lt $colCount; $c++) {
                    $cell = $table.Cell($r + 2, $c + 1)
                    $cell.Range.Text = $rowObj[$c]
                    $cell.Range.Font.Name = "Calibri"
                    $cell.Range.Font.Size = 9
                    $cell.Range.Font.Bold = $false
                    $cell.Range.Font.Color = $colSlate
                    if ($r % 2 -eq 1) {
                        $cell.Range.Shading.BackgroundPatternColor = $colAltRow
                    }
                }
            }

            $null = $sel.EndKey(6)
            $sel.TypeParagraph()
        }

        "image" {
            $imgPath = [System.IO.Path]::GetFullPath($item.path)
            if (Test-Path $imgPath) {
                $sel.ParagraphFormat.Alignment = 1 # Center
                $sel.ParagraphFormat.SpaceBefore = 6
                $sel.ParagraphFormat.SpaceAfter = 2
                $shape = $sel.InlineShapes.AddPicture($imgPath)
                # Constrain max width to 420 points while maintaining aspect ratio
                if ($shape.Width -gt 420) {
                    $origW = $shape.Width
                    $shape.Width = 420
                    $shape.Height = ($shape.Height * (420 / $origW))
                }
                $sel.TypeParagraph()

                $sel.Font.Name = "Calibri"
                $sel.Font.Size = 9.5
                $sel.Font.Bold = $false
                $sel.Font.Italic = $true
                $sel.Font.Color = $colNavy
                $sel.ParagraphFormat.SpaceBefore = 2
                $sel.ParagraphFormat.SpaceAfter = 8
                $sel.TypeText("$($item.caption)`n")
                $sel.ParagraphFormat.Alignment = 0 # Reset to left
                $sel.TypeParagraph()
            }
        }
    }
}

Write-Host "Updating document statistics..."
$finalPages = $doc.ComputeStatistics(2) # 2 = wdStatisticPages
Write-Host ">>> TOTAL GENERATED PAGES: $finalPages <<<"

# Save Word Document (.docx)
$resolvedDocx = [System.IO.Path]::GetFullPath($DocxOut)
Write-Host "Saving Word document to: $resolvedDocx"
$doc.SaveAs([ref]$resolvedDocx)

# Save PDF Document (.pdf) (17 = wdFormatPDF)
$resolvedPdf = [System.IO.Path]::GetFullPath($PdfOut)
Write-Host "Saving PDF document to: $resolvedPdf"
$doc.SaveAs([ref]$resolvedPdf, [ref]17)

$doc.Close(0)
$word.Quit()
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null

$elapsedSec = [math]::Round($sw.Elapsed.TotalSeconds, 1)
Write-Host "Report Generation Completed in $elapsedSec seconds!"
Write-Host "DOCX: $resolvedDocx"
Write-Host "PDF:  $resolvedPdf"
Write-Host "Final Verified Page Count: $finalPages Pages"
