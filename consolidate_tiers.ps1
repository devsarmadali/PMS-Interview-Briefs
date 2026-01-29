$sourceFiles = @(
    "Tier 1 .md",
    "Tier 2 .md",
    "Tier 3 .md",
    "Tier 4 .md",
    "Tier 5 - District Profile.md",
    "Tier 6 - High Probability Topics.md",
    "Tier 7 - Final Conceptual Synthesis.md"
)

$outputFile = "PMS_Interview_Master_Dossier_Compiled.md"
$baseDir = "c:\Users\SA\Documents\PMS- Interview"

# Ensure full paths
$outputPath = Join-Path $baseDir $outputFile

# Clear output file if it exists
if (Test-Path $outputPath) {
    Remove-Item $outputPath
}

Write-Host "Starting consolidation into $outputFile..."

foreach ($file in $sourceFiles) {
    $fullPath = Join-Path $baseDir $file
    if (Test-Path $fullPath) {
        Write-Host "Processing $file..."
        $content = Get-Content $fullPath -Raw
        
        # Add a separator and the content
        Add-Content -Path $outputPath -Value "`n`n---`n`n"
        Add-Content -Path $outputPath -Value $content
    } else {
        Write-Warning "File not found: $file"
    }
}

Write-Host "Consolidation complete! File saved at: $outputPath"
