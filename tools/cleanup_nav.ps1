$toolsDir = "c:\Users\mahmo\Desktop\New Website\Tool Box pro max New pages\claude ai\tools"

$files = Get-ChildItem -Path $toolsDir -Filter "*.html" | Where-Object { $_.Name -ne "pdf-to-text.html" -and $_.Name -ne "word-to-pdf.html" }
$enc = [System.Text.Encoding]::UTF8

foreach ($file in $files) {
    if ($file.Name -eq "cleanup_nav.ps1") { continue }
    
    $content = [System.IO.File]::ReadAllText($file.FullName, $enc)
    
    # Remove old mainNav
    $content = [regex]::Replace($content, '(?s)<!-- ===== NAVIGATION.*?<nav id="mainNav">.*?</nav>', "")
    $content = [regex]::Replace($content, '(?s)<nav id="mainNav">.*?</nav>', "")
    
    # Remove old sections bar
    $content = [regex]::Replace($content, '(?s)<!-- ===== SECTIONS BAR.*?<div class="nav-sections-bar"[^>]*>.*?</div>\s*</div>', "")
    $content = [regex]::Replace($content, '(?s)<div class="nav-sections-bar"[^>]*>.*?</div>\s*</div>', "")
    
    # Replace footer
    $content = [regex]::Replace($content, '(?s)<footer[^>]*>.*?</footer>', "<footer style='padding: 2rem; text-align: center; border-top: 1px solid var(--border); margin-top: 2rem;'><div class='ft-logo'>ToolBox Pro Max</div><div style='color:var(--text3);font-size:.68rem;margin-top:.3rem'>Copyright 2026 ToolBox Pro Max - Free online tools for everyone</div></footer>")

    [System.IO.File]::WriteAllText($file.FullName, $content, $enc)
}

Write-Host "Cleanup completed."
