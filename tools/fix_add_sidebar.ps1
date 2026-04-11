# Fix-Add-Body-Sidebar.ps1
# Adds <body>, sidebar, <main> wrapper and closes </main> to all tool pages that are missing them

$toolsDir = "c:\Users\mahmo\Desktop\New Website\Tool Box pro max New pages\claude ai\tools"
$enc = [System.Text.Encoding]::UTF8

$sidebarHtml = @'
<body>

<aside id="sidebar">
  <div class="side-logo" onclick="window.location='/'">🛠️ ToolBox Pro Max</div>
  <nav class="side-nav">
    <a href="/" class="side-item">🏠 Home Center</a>
    <a href="/converter" class="side-item">🔄 Converter Lab</a>
    <a href="/radio" class="side-item">📻 Global Radio</a>
    <a href="/photos" class="side-item">🖼️ Photo Studio</a>
    <a href="/books" class="side-item">📚 Digital Library</a>
    <a href="/islam" class="side-item">🕌 Islamic Hub</a>
    <a href="/games" class="side-item">🎮 Browser Games</a>
    <a href="/cv" class="side-item">💼 CV Builder</a>
    <a href="/maxi" class="side-item">🤖 Maxi AI Assistant</a>
    <a href="/tools" class="side-item active">🛠️ All Tools</a>
  </nav>
  <div style="margin-top: auto; padding-top: 2rem; border-top: 1px solid var(--border);">
    <a href="/donate" class="side-item" style="color: var(--brand-blue)">❤️ Support Us</a>
    <a href="/about" class="side-item">ℹ️ About System</a>
    <a href="/contact" class="side-item">📧 Contact Us</a>
  </div>
</aside>

<main id="mainContent">
'@

$closeMain = @'
</main>

<nav id="mobileNav">
  <a href="/" class="mob-item"><i>🏠</i><span>Home</span></a>
  <a href="/converter" class="mob-item"><i>🔄</i><span>Convert</span></a>
  <a href="/radio" class="mob-item"><i>📻</i><span>Radio</span></a>
  <a href="/maxi" class="mob-item"><i>🤖</i><span>AI</span></a>
  <a href="/tools" class="mob-item active"><i>🛠️</i><span>Tools</span></a>
</nav>
'@

$files = Get-ChildItem -Path $toolsDir -Filter "*.html" | Where-Object { $_.Name -ne "pdf-to-text.html" }
$count = 0

foreach ($file in $files) {
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    $content = $enc.GetString($bytes)
    
    # Only process files that have been broken (missing <body> tag or sidebar)
    if ($content -notmatch '<body>') {
        Write-Host "Adding body+sidebar: $($file.Name)"
        
        # Insert sidebar after </head>
        $content = $content -replace '</head>', "</head>`n$sidebarHtml"
        
        # Add closing main and mobile nav before </body></html>
        if ($content -notmatch 'id="mobileNav"') {
            $content = $content -replace '</body></html>', "$closeMain`n</body></html>"
        }
        
        # Fix footer to be inside main (remove standalone footer and add it before </main>)
        $content = $content -replace '(<footer[^>]*>[\s\S]*?</footer>)\s*\n\s*(</main>)', '$2' + "`n`n<footer style='padding: 2rem; text-align: center; border-top: 1px solid var(--border);'><div class='ft-logo'>🛠️ ToolBox Pro Max</div><div style='color:var(--text3);font-size:.68rem;margin-top:.3rem'>© 2026 ToolBox Pro Max</div></footer>"
        
        [System.IO.File]::WriteAllText($file.FullName, $content, $enc)
        $count++
    } elseif ($content -notmatch 'id="sidebar"') {
        Write-Host "Adding sidebar only: $($file.Name)"
        
        $content = $content -replace '<body>', $sidebarHtml
        
        if ($content -notmatch 'id="mobileNav"') {
            $content = $content -replace '</body></html>', "$closeMain`n</body></html>"
        }
        
        [System.IO.File]::WriteAllText($file.FullName, $content, $enc)
        $count++
    } else {
        Write-Host "Already has sidebar: $($file.Name)"
    }
}

Write-Host "`nDone! Fixed $count files."
