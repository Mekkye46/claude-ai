import os
import re

# The new Sidebar and Layout snippet
NEW_SIDEBAR = """<body>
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
      <a href="/maxi" class="side-item" style="background: rgba(0, 128, 255, 0.08); color: #0080ff; font-weight: 800; margin-top: 1rem;">🤖 Maxi AI Assistant</a>
    </nav>

    <div style="margin-top: auto; padding-top: 2rem; border-top: 1px solid var(--border);">
      <a href="/donate" class="side-item" style="color: #0080ff">❤️ Support Us</a>
      <a href="/about" class="side-item">ℹ️ About System</a>
      <a href="/contact" class="side-item">📧 Contact Us</a>
    </div>
  </aside>

  <main id="mainContent">"""

# Patterns to find old structural blocks
# 1. Matches from <nav id="mainNav"> to the end of </nav>
# 2. Matches from <div class="nav-sections-bar" to the end of </div> (the bar itself)
# 3. Matches from <button class="sb-toggle" to the end of </div> (the sidebar toggle and container)
PATTERNS = [
    r'<nav id="mainNav">.*?</nav>',
    r'<div class="nav-sections-bar".+?</div>\s*</div>',
    r'<button class="sb-toggle".+?<div id="tbSidebar">.+?</div>\s*</div>\s*<div id="appContent">',
]

SKIP_FILES = ['index.html', 'maxi.html', 'design_template_apple.html', 'design_template_final.html']

def migrate_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Skip if already migrated
    if '<aside id="sidebar">' in content:
        print(f"Skipping {filepath} (already migrated)")
        return

    # Replace Nav + Sections Bar + Sidebar Toggle + Sidebar + Wrapper
    # This is a bit complex due to different nesting, so we'll try a more robust approach
    # We want to replace everything from <nav> up to <div class="page active" ...>
    
    start_tag = '<nav id="mainNav">'
    end_tag = '<div class="page active"'
    
    if start_tag in content and end_tag in content:
        parts = content.split(start_tag)
        pre_nav = parts[0]
        remaining = parts[1].split(end_tag)
        post_content = end_tag + remaining[1]
        
        # Check if footer exists, wrap it in </main>
        if '<footer>' in post_content:
            post_content = post_content.replace('<footer>', '</main>\n<footer>')
        
        new_content = pre_nav + NEW_SIDEBAR + post_content
        
        # Ensure styles.css?v=2
        new_content = new_content.replace('href="/styles.css"', 'href="/styles.css?v=2"')
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Migrated {filepath}")
    else:
        print(f"Could not find markers in {filepath}")

def main():
    for filename in os.listdir('.'):
        if filename.endswith('.html') and filename not in SKIP_FILES:
            migrate_file(filename)

if __name__ == "__main__":
    main()
