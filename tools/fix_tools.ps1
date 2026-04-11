# Script to replace old nav-based layout in tools folder with new Apple sidebar layout
$toolsDir = Split-Path -Parent $MyInvocation.MyCommand.Path

$sidebar = @'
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
'@

$oldNavStart = '<body>'
$bodyEndNav = @'
</nav>

</div>
'@

$htmlFiles = Get-ChildItem -Path $toolsDir -Filter '*.html'
$changed = 0

foreach ($file in $htmlFiles) {
  $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
  
  if ($content -match 'id="mainNav"') {
    Write-Host "Updating: $($file.Name)"
    
    # Find where the <body> tag is and where </nav> ends for the sections bar
    # Replace everything from <body> to </div> (closing nav-sections-bar)
    $content = $content -replace '(?s)<body>.*?</div>\s*\n\s*\n<!-- MAIN -->', "$sidebar`n<!-- MAIN -->"
    
    Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
    $changed++
  }
}

Write-Host "Updated $changed files."
