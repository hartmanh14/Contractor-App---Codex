$files = @(
  "docs\START_HERE.md",
  "docs\CURRENT_STATUS.md",
  "docs\NEXT_STEPS.md",
  "docs\DECISIONS.md",
  "docs\SESSION_LOG.md",
  "docs\MONETIZATION.md"
)

foreach ($file in $files) {
  if (Test-Path $file) {
    Write-Host ""
    Write-Host ("=" * 80)
    Write-Host $file
    Write-Host ("=" * 80)
    Get-Content $file
  }
}
