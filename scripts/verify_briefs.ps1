# ============================================================
# PMS_CSS_Book_Research_Briefs.md - Comprehensive Verification
# ============================================================

$path = "c:\Users\SA\Documents\PMS- Interview\markdown\PMS_CSS_Book_Research_Briefs.md"
$lines = Get-Content $path
$totalLines = $lines.Count
$errors = @()
$warnings = @()

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " DOCUMENT VERIFICATION REPORT" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "File: $path"
Write-Host "Total Lines: $totalLines"
Write-Host "File Size: $((Get-Item $path).Length) bytes"
Write-Host ""

# ---- 1. EXTRACT ALL BOOK HEADERS ----
Write-Host "--- 1. BOOK HEADER EXTRACTION ---" -ForegroundColor Yellow

$bookHeaders = @()
for ($i = 0; $i -lt $totalLines; $i++) {
    if ($lines[$i] -match "^# (Book \d+|Extra Book[^:]*):(.+)$") {
        $bookHeaders += [PSCustomObject]@{
            Line      = $i + 1
            Number    = $Matches[1].Trim()
            Title     = $Matches[2].Trim()
            FullHeader = $lines[$i].Trim()
        }
    }
}

Write-Host "Found $($bookHeaders.Count) book headers."
Write-Host ""

# ---- 2. SEQUENCE CHECK (Books 1-31) ----
Write-Host "--- 2. SEQUENCE CHECK (Books 1-31) ---" -ForegroundColor Yellow

$coreBooks = $bookHeaders | Where-Object { $_.Number -match "^Book \d+$" }
$expectedNumbers = 1..31
$foundNumbers = $coreBooks | ForEach-Object {
    if ($_.Number -match "Book (\d+)") { [int]$Matches[1] }
}

$missingBooks = $expectedNumbers | Where-Object { $_ -notin $foundNumbers }
$duplicateNumbers = $foundNumbers | Group-Object | Where-Object { $_.Count -gt 1 }

if ($missingBooks.Count -eq 0) {
    Write-Host "  [PASS] All books 1-31 present." -ForegroundColor Green
} else {
    $msg = "  [FAIL] Missing books: $($missingBooks -join ', ')"
    Write-Host $msg -ForegroundColor Red
    $errors += $msg
}

if ($duplicateNumbers.Count -eq 0) {
    Write-Host "  [PASS] No duplicate book numbers." -ForegroundColor Green
} else {
    foreach ($dup in $duplicateNumbers) {
        $msg = "  [FAIL] Duplicate Book $($dup.Name) found $($dup.Count) times."
        Write-Host $msg -ForegroundColor Red
        $errors += $msg
    }
}

# Check order
$prevNum = 0
$outOfOrder = $false
foreach ($book in $coreBooks) {
    if ($book.Number -match "Book (\d+)") {
        $num = [int]$Matches[1]
        if ($num -le $prevNum) {
            $msg = "  [FAIL] Book $num (line $($book.Line)) is out of order (after Book $prevNum)."
            Write-Host $msg -ForegroundColor Red
            $errors += $msg
            $outOfOrder = $true
        }
        $prevNum = $num
    }
}
if (-not $outOfOrder) {
    Write-Host "  [PASS] Books are in ascending sequential order." -ForegroundColor Green
}

Write-Host ""

# ---- 3. BRIEF SIZE CHECK (per book) ----
Write-Host "--- 3. BRIEF SIZE CHECK ---" -ForegroundColor Yellow

$allHeaders = $bookHeaders | Sort-Object Line
for ($i = 0; $i -lt $allHeaders.Count; $i++) {
    $startLine = $allHeaders[$i].Line
    if ($i -lt $allHeaders.Count - 1) {
        $endLine = $allHeaders[$i + 1].Line - 1
    } else {
        $endLine = $totalLines
    }
    $briefLines = $endLine - $startLine + 1
    $label = "$($allHeaders[$i].Number): $($allHeaders[$i].Title)"

    if ($briefLines -lt 100) {
        $msg = "  [FAIL] $label - Only $briefLines lines (TRUNCATED?)"
        Write-Host $msg -ForegroundColor Red
        $errors += $msg
    } elseif ($briefLines -lt 250) {
        $msg = "  [WARN] $label - $briefLines lines (short)"
        Write-Host $msg -ForegroundColor DarkYellow
        $warnings += $msg
    } else {
        Write-Host "  [PASS] $label - $briefLines lines" -ForegroundColor Green
    }
}

Write-Host ""

# ---- 4. REQUIRED SECTIONS CHECK ----
Write-Host "--- 4. REQUIRED SECTIONS CHECK ---" -ForegroundColor Yellow

$requiredSections = @(
    "## 1. Bibliographic Profile",
    "## 2. Author Dossier",
    "## 4. Central Themes",
    "## 6. Key Concepts",
    "## 7. Excerpts",
    "## 11. PMS/CSS Interview Angles",
    "## 12. Comparative Positioning"
)

for ($i = 0; $i -lt $allHeaders.Count; $i++) {
    $startIdx = $allHeaders[$i].Line - 1
    if ($i -lt $allHeaders.Count - 1) {
        $endIdx = $allHeaders[$i + 1].Line - 2
    } else {
        $endIdx = $totalLines - 1
    }
    $bookContent = $lines[$startIdx..$endIdx] -join "`n"
    $label = "$($allHeaders[$i].Number)"
    $missingSections = @()

    foreach ($section in $requiredSections) {
        if ($bookContent -notmatch [regex]::Escape($section)) {
            $missingSections += $section
        }
    }

    if ($missingSections.Count -eq 0) {
        Write-Host "  [PASS] $label - All required sections present." -ForegroundColor Green
    } else {
        $msg = "  [WARN] $label - Missing: $($missingSections -join '; ')"
        Write-Host $msg -ForegroundColor DarkYellow
        $warnings += $msg
    }
}

Write-Host ""

# ---- 5. DUPLICATE CONTENT CHECK ----
Write-Host "--- 5. DUPLICATE CONTENT CHECK ---" -ForegroundColor Yellow

# Check for duplicate Bibliographic Profile tables (Full Title rows)
$titleRows = @()
for ($i = 0; $i -lt $totalLines; $i++) {
    if ($lines[$i] -match "\*\*Full Title\*\*") {
        $titleContent = $lines[$i].Trim()
        $titleRows += [PSCustomObject]@{
            Line    = $i + 1
            Content = $titleContent
        }
    }
}

$titleGroups = $titleRows | Group-Object -Property Content
$duplicateTitles = $titleGroups | Where-Object { $_.Count -gt 1 }

if ($duplicateTitles.Count -eq 0) {
    Write-Host "  [PASS] No duplicate Full Title rows found." -ForegroundColor Green
} else {
    foreach ($dup in $duplicateTitles) {
        $dupLines = ($dup.Group | ForEach-Object { $_.Line }) -join ", "
        $msg = "  [WARN] Duplicate title at lines: $dupLines - $($dup.Name.Substring(0, [Math]::Min(80, $dup.Name.Length)))..."
        Write-Host $msg -ForegroundColor DarkYellow
        $warnings += $msg
    }
}

Write-Host ""

# ---- 6. ORPHANED CONTENT CHECK ----
Write-Host "--- 6. ORPHANED CONTENT CHECK ---" -ForegroundColor Yellow

# Check for content before the first book header
$firstBookLine = $allHeaders[0].Line
if ($firstBookLine -gt 1) {
    $preContent = ($lines[0..($firstBookLine - 2)] | Where-Object { $_.Trim() -ne "" -and $_.Trim() -ne "---" }).Count
    if ($preContent -gt 0) {
        $msg = "  [WARN] $preContent non-empty lines before first book header (line $firstBookLine)."
        Write-Host $msg -ForegroundColor DarkYellow
        $warnings += $msg
    } else {
        Write-Host "  [PASS] No orphaned content before first book." -ForegroundColor Green
    }
} else {
    Write-Host "  [PASS] First book starts at line 1." -ForegroundColor Green
}

Write-Host ""

# ---- 7. QUOTATION COUNT CHECK ----
Write-Host "--- 7. QUOTATION COUNT CHECK (>= 20 per book) ---" -ForegroundColor Yellow

for ($i = 0; $i -lt $allHeaders.Count; $i++) {
    $startIdx = $allHeaders[$i].Line - 1
    if ($i -lt $allHeaders.Count - 1) {
        $endIdx = $allHeaders[$i + 1].Line - 2
    } else {
        $endIdx = $totalLines - 1
    }
    $bookContent = $lines[$startIdx..$endIdx]
    $quoteCount = ($bookContent | Where-Object { $_ -match "^> " }).Count
    $label = "$($allHeaders[$i].Number)"

    if ($quoteCount -ge 20) {
        Write-Host "  [PASS] $label - $quoteCount quotations." -ForegroundColor Green
    } elseif ($quoteCount -ge 10) {
        $msg = "  [WARN] $label - Only $quoteCount quotations (target: 20)."
        Write-Host $msg -ForegroundColor DarkYellow
        $warnings += $msg
    } else {
        $msg = "  [FAIL] $label - Only $quoteCount quotations (minimum 20 required)."
        Write-Host $msg -ForegroundColor Red
        $errors += $msg
    }
}

Write-Host ""

# ---- 8. CROSS-REFERENCE WITH books.md ----
Write-Host "--- 8. CROSS-REFERENCE WITH books.md ---" -ForegroundColor Yellow

$booksListPath = "c:\Users\SA\Documents\PMS- Interview\markdown\books.md"
$booksListLines = Get-Content $booksListPath
$canonicalTitles = @()
foreach ($line in $booksListLines) {
    if ($line -match "^- _(.+?)_") {
        $canonicalTitles += $Matches[1]
    }
}

Write-Host "  Canonical books from books.md: $($canonicalTitles.Count)"

$briefContent = $lines -join "`n"
foreach ($title in $canonicalTitles) {
    # Search for approximate match
    $searchTitle = $title.Split("—")[0].Trim().Split(":")[0].Trim()
    if ($briefContent -match [regex]::Escape($searchTitle)) {
        Write-Host "  [PASS] Found: $title" -ForegroundColor Green
    } else {
        $msg = "  [FAIL] NOT FOUND: $title"
        Write-Host $msg -ForegroundColor Red
        $errors += $msg
    }
}

Write-Host ""

# ---- 9. EMPTY LINE / FORMATTING CHECK ----
Write-Host "--- 9. FORMATTING CHECK ---" -ForegroundColor Yellow

# Check for excessive consecutive empty lines (>5)
$consecutiveEmpty = 0
$maxConsecutive = 0
$maxConsecutiveLine = 0
for ($i = 0; $i -lt $totalLines; $i++) {
    if ($lines[$i].Trim() -eq "") {
        $consecutiveEmpty++
        if ($consecutiveEmpty -gt $maxConsecutive) {
            $maxConsecutive = $consecutiveEmpty
            $maxConsecutiveLine = $i + 1
        }
    } else {
        $consecutiveEmpty = 0
    }
}

if ($maxConsecutive -le 5) {
    Write-Host "  [PASS] No excessive empty line gaps (max: $maxConsecutive)." -ForegroundColor Green
} else {
    $msg = "  [WARN] Max consecutive empty lines: $maxConsecutive at line $maxConsecutiveLine."
    Write-Host $msg -ForegroundColor DarkYellow
    $warnings += $msg
}

Write-Host ""

# ---- SUMMARY ----
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Total Books: $($coreBooks.Count) core + $($bookHeaders.Count - $coreBooks.Count) extras = $($bookHeaders.Count)"
$errColor = if ($errors.Count -eq 0) { "Green" } else { "Red" }
Write-Host "  Errors: $($errors.Count)" -ForegroundColor $errColor
$warnColor = if ($warnings.Count -eq 0) { "Green" } else { "DarkYellow" }
Write-Host "  Warnings: $($warnings.Count)" -ForegroundColor $warnColor

if ($errors.Count -gt 0) {
    Write-Host ""
    Write-Host "  ERRORS:" -ForegroundColor Red
    foreach ($e in $errors) { Write-Host "    $e" -ForegroundColor Red }
}

if ($warnings.Count -gt 0) {
    Write-Host ""
    Write-Host "  WARNINGS:" -ForegroundColor DarkYellow
    foreach ($w in $warnings) { Write-Host "    $w" -ForegroundColor DarkYellow }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
