# Fix-Encoding-And-Emojis.ps1
# This script fixes the broken emojis by using HTML entities and ensures UTF-8 with BOM encoding

$toolsDir = "c:\Users\mahmo\Desktop\New Website\Tool Box pro max New pages\claude ai\tools"
$utf8NoBOM = New-Object System.Text.UTF8Encoding $false
$utf8WithBOM = New-Object System.Text.UTF8Encoding $true

# Define the CLEAN sidebar with HTML entities for Emojis to avoid encoding issues
$cleanSidebar = @'
<body>

<aside id="sidebar">
  <div class="side-logo" onclick="window.location='/'">&#128187; ToolBox Pro Max</div>
  <nav class="side-nav">
    <a href="/" class="side-item">&#127175; Home Center</a>
    <a href="/converter" class="side-item">&#128256; Converter Lab</a>
    <a href="/radio" class="side-item">&#128267; Global Radio</a>
    <a href="/photos" class="side-item">&#128444; Photo Studio</a>
    <a href="/books" class="side-item">&#128218; Digital Library</a>
    <a href="/islam" class="side-item">&#128540; Islamic Hub</a>
    <a href="/games" class="side-item">&#127918; Browser Games</a>
    <a href="/cv" class="side-item">&#128188; CV Builder</a>
    <a href="/maxi" class="side-item">&#129302; Maxi AI Assistant</a>
    <a href="/tools" class="side-item active">&#128187; All Tools</a>
  </nav>
  <div style="margin-top: auto; padding-top: 2rem; border-top: 1px solid var(--border);">
    <a href="/donate" class="side-item" style="color: var(--brand-blue)">&#10084; Support Us</a>
    <a href="/about" class="side-item">&#8505; About System</a>
    <a href="/contact" class="side-item">&#128231; Contact Us</a>
  </div>
</aside>

<main id="mainContent">
'@

$files = Get-ChildItem -Path $toolsDir -Filter "*.html"

foreach ($file in $files) {
    Write-Host "Processing: $($file.Name)"
    
    # Read handles different encodings automatically
    $content = Get-Content -Path $file.FullName -Raw
    
    # 1. Remove ANY broken sidebar variations (handling the weird characters seen in screenshot)
    # This regex is broad to catch the specific broken marks
    $content = [regex]::Replace($content, '(?s)<aside id="sidebar">.*?</aside>', "")
    
    # 2. Ensure <body> starts clean and put the NEW sidebar
    if ($content -match '<body>') {
        $content = $content -replace '<body>', $cleanSidebar
    } else {
        # If body was deleted by previous failed regex, put it back after </head>
        $content = $content -replace '</head>', "</head>`n$cleanSidebar"
    }

    # 3. Fix the Mobile Nav emojis too
    $mobileNavPattern = '(?s)<nav id="mobileNav">.*?</nav>'
    $cleanMobileNav = @'
<nav id="mobileNav">
  <a href="/" class="mob-item"><i>&#127175;</i><span>Home</span></a>
  <a href="/converter" class="mob-item"><i>&#128256;</i><span>Convert</span></a>
  <a href="/radio" class="mob-item"><i>&#128267;</i><span>Radio</span></a>
  <a href="/maxi" class="mob-item"><i>&#129302;</i><span>AI</span></a>
  <a href="/tools" class="mob-item active"><i>&#128187;</i><span>Tools</span></a>
</nav>
'@
    $content = [regex]::Replace($content, $mobileNavPattern, $cleanMobileNav)

    # Save with UTF-8 with BOM to ensure Arabic and Symbols work
    [System.IO.File]::WriteAllText($file.FullName, $content, $utf8WithBOM)
}

Write-Host "`nSuccessfully fixed all files with clean encodings and entities."
