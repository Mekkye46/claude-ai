# Fix-Tools-Sidebar.ps1
# Replaces broken emoji sidebar with correct HTML entities

$toolsDir = "c:\Users\mahmo\Desktop\New Website\Tool Box pro max New pages\claude ai\tools"

$newSidebar = @"
<body>
<aside id="sidebar">
  <div class="side-logo" onclick="window.location='/'">&#x1F6E0;&#xFE0F; ToolBox Pro Max</div>
  <nav class="side-nav">
    <a href="/" class="side-item">&#x1F3E0; Home Center</a>
    <a href="/converter" class="side-item">&#x1F504; Converter Lab</a>
    <a href="/radio" class="side-item">&#x1F4FB; Global Radio</a>
    <a href="/photos" class="side-item">&#x1F5BC;&#xFE0F; Photo Studio</a>
    <a href="/books" class="side-item">&#x1F4DA; Digital Library</a>
    <a href="/islam" class="side-item">&#x1F54C; Islamic Hub</a>
    <a href="/games" class="side-item">&#x1F3AE; Browser Games</a>
    <a href="/cv" class="side-item">&#x1F4BC; CV Builder</a>
    <a href="/maxi" class="side-item">&#x1F916; Maxi AI Assistant</a>
    <a href="/tools" class="side-item active">&#x1F6E0;&#xFE0F; All Tools</a>
  </nav>
  <div style="margin-top: auto; padding-top: 2rem; border-top: 1px solid var(--border);">
    <a href="/donate" class="side-item" style="color: var(--brand-blue)">&#x2764;&#xFE0F; Support Us</a>
    <a href="/about" class="side-item">&#x2139;&#xFE0F; About System</a>
    <a href="/contact" class="side-item">&#x1F4E7; Contact Us</a>
  </div>
</aside>
"@

$mobileNav = @"

<!-- Global Radio Bar -->
<div id="radioBar">
  <div class="rb-cover">
    &#x1F4FB;
    <div class="rb-eq"><span></span><span></span><span></span><span></span></div>
  </div>
  <div class="rb-info">
    <div class="rb-name" id="rbName">Select a station</div>
    <div class="rb-live">
      <div class="rb-dot"></div>
      <span class="rb-live-txt" id="rbLive">Live</span>
      <span class="rb-paused-txt">Paused</span>
    </div>
  </div>
  <button class="rb-btn rb-play-btn" id="rbPlayPauseBtn" onclick="rbTogglePause()" title="Pause">&#x23F8;</button>
  <button class="rb-btn rb-close-btn" onclick="rbCloseBar()" title="Close">&#x2715;</button>
</div>

<nav id="mobileNav">
  <a href="/" class="mob-item"><i>&#x1F3E0;</i><span>Home</span></a>
  <a href="/converter" class="mob-item"><i>&#x1F504;</i><span>Convert</span></a>
  <a href="/radio" class="mob-item"><i>&#x1F4FB;</i><span>Radio</span></a>
  <a href="/maxi" class="mob-item"><i>&#x1F916;</i><span>AI</span></a>
  <a href="/tools" class="mob-item active"><i>&#x1F6E0;&#xFE0F;</i><span>Tools</span></a>
</nav>
"@

$files = Get-ChildItem -Path $toolsDir -Filter "*.html"
$enc = [System.Text.Encoding]::UTF8
$count = 0

foreach ($file in $files) {
    if ($file.Name -eq "fix_tools.ps1") { continue }
    
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    $content = $enc.GetString($bytes)
    
    # Remove broken sidebar (contains garbled emojis like ðŸ› )
    $content = [regex]::Replace($content, '(?s)<body>\n<aside id="sidebar">.*?</aside>\n', "`n")
    
    # Add correct sidebar after <body> tag and before <!-- MAIN -->
    if ($content -match '<!-- MAIN -->') {
        $content = $content -replace '<body>', $newSidebar
    }
    
    # Add mobile nav before </body> if not present
    if ($content -notmatch 'id="mobileNav"') {
        $content = $content -replace '</body></html>', "$mobileNav`n</body></html>"
    }
    
    [System.IO.File]::WriteAllText($file.FullName, $content, $enc)
    $count++
    Write-Host "Updated: $($file.Name)"
}

Write-Host "`nDone! Updated $count files."
