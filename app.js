// ==========================================
// ToolBox Pro Max - Full App Script v5
// ==========================================

// ==========================================
// PWA INSTALL LOGIC
// ==========================================
var _pwaPrompt = null;

window.addEventListener('beforeinstallprompt', function(e) {
  e.preventDefault();
  _pwaPrompt = e;
  var btn = document.getElementById('installAppBtn');
  if (btn) btn.classList.add('visible');
});

window.addEventListener('appinstalled', function() {
  _pwaPrompt = null;
  var btn = document.getElementById('installAppBtn');
  if (btn) btn.classList.remove('visible');
});

function triggerInstall() {
  if (!_pwaPrompt) return;
  _pwaPrompt.prompt();
  _pwaPrompt.userChoice.then(function(result) {
    if (result.outcome === 'accepted') {
      var btn = document.getElementById('installAppBtn');
      if (btn) btn.classList.remove('visible');
    }
    _pwaPrompt = null;
  });
}

// Translation helper - English ONLY
const T = (en, ar) => en;

// Language setting  
var lang = 'en';

// Radio fetch with fallback servers
async function radioFetch(url) {
  const servers = [
    'https://all.api.radio-browser.info',
    'https://de1.api.radio-browser.info',
    'https://nl1.api.radio-browser.info',
    'https://at1.api.radio-browser.info'
  ];
  const path = url.replace(/^https?:\/\/[^/]+/, '');
  for (const srv of servers) {
    try {
      const r = await fetch(srv + path, {signal: AbortSignal.timeout(5000)});
      if (r.ok) return r;
    } catch(e) { continue; }
  }
  throw new Error('All radio servers unavailable');
}

// ==========================================
// CRITICAL FUNCTIONS — declared early (hoisted)
// ==========================================

function applyTheme(){
  var saved=localStorage.getItem('tbp_theme')||'ios';
  document.documentElement.setAttribute('data-theme',saved);
  document.querySelectorAll('.ts-dot').forEach(function(d){d.classList.remove('active');});
  var a=document.getElementById('ts-'+saved);if(a)a.classList.add('active');
}
function setTheme(t){
  document.documentElement.setAttribute('data-theme',t);
  localStorage.setItem('tbp_theme',t);
  document.querySelectorAll('.ts-dot').forEach(function(d){d.classList.remove('active');});
  var a=document.getElementById('ts-'+t);if(a)a.classList.add('active');
}
function showSection(id){
  var map={'home':'/','index':'/','tools':'/tools','converter':'/converter',
    'radio':'/radio','photos':'/photos','books':'/books','cv':'/cv',
    'cvbuilder':'/cv','islam':'/islam','games':'/games','maxi':'/maxi',
    'about':'/about','contact':'/contact','donate':'/donate',
    'privacy':'/privacy','terms':'/terms'};
  if(map[id]) window.location.href=map[id];
}
function showStatic(id){showSection(id);}
function navigateTo(id){showSection(id);}
function goHome(){window.location.href='/';}
function toggleLang(){}
function showPage(id){
  document.querySelectorAll('.page').forEach(function(p){
    p.style.display='none'; p.classList.remove('active');
  });
  var el=document.getElementById('page-'+id);
  if(el){el.style.display='';el.classList.add('active');}
  window.scrollTo(0,0);
}
function sbInitActive(pageId){
  document.querySelectorAll('.sb-item').forEach(function(el){el.classList.remove('active');});
  var el=document.getElementById('sbi-'+pageId);
  if(el) el.classList.add('active');
}
function sbSearchTools(){
  var q=((document.getElementById('sbSearch')||{}).value||'').toLowerCase();
  document.querySelectorAll('#sbToolsList .sb-item').forEach(function(item){
    item.style.display=item.textContent.toLowerCase().includes(q)?'':'none';
  });
}
function renderSBTools(){
  var list=document.getElementById('sbToolsList');
  if(!list||typeof TOOLS==='undefined') return;
  var isLocal = window.location.protocol === 'file:';
  var inTools = window.location.pathname.indexOf('/tools/') > -1 || window.location.pathname.indexOf('\\tools\\') > -1;
  list.innerHTML=TOOLS.map(function(t){
    var name=t.name&&t.name.en?t.name.en:(typeof t.name==='string'?t.name:'Tool');
    var slug='';
    if(typeof TOOL_SLUGS!=='undefined' && TOOL_SLUGS[t.id]) {
        if(isLocal) slug = inTools ? (TOOL_SLUGS[t.id] + '.html') : ('tools/' + TOOL_SLUGS[t.id] + '.html');
        else slug = '/tools/' + TOOL_SLUGS[t.id];
    }
    var _href=slug?slug:'/tools#'+t.id;
    var _onclick=slug?'':' onclick="event.preventDefault();openTool(\''+t.id+'\')"';
    return '<a class="sb-item" href="'+_href+'"'+_onclick+'>'
      +'<div class="sb-item-icon">'+t.icon+'</div><span>'+name+'</span></a>';
  }).join('');
}
function openTool(id){
  if(typeof TOOL_SLUGS!=='undefined' && TOOL_SLUGS[id]) {
    var isLocal = window.location.protocol === 'file:';
    var inTools = window.location.pathname.indexOf('/tools/') > -1 || window.location.pathname.indexOf('\\tools\\') > -1;
    if(isLocal) {
        window.location.href = inTools ? (TOOL_SLUGS[id] + '.html') : ('tools/' + TOOL_SLUGS[id] + '.html');
    } else {
        window.location.href = '/tools/' + TOOL_SLUGS[id];
    }
    return;
  }
  if(document.getElementById('toolPageInner')){
    if(typeof openToolPage==='function') openToolPage(id);
    showPage('tool');
  } else {
    window.location.href=(window.location.protocol==='file:'?'tools.html':'/tools')+'#'+id;
  }
}


// ===== CONFIG: PDF.js worker =====
if(typeof pdfjsLib!=='undefined') pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ===== THEME =====
// ===== 3-THEME SYSTEM =====
let currentTheme = localStorage.getItem('tbp_theme')||'ios';
function applyTheme(){
  // Apply data-theme attribute
  document.documentElement.setAttribute('data-theme', currentTheme);
  // Update active dot
  document.querySelectorAll('.ts-dot').forEach(d => d.classList.remove('active'));
  var active = document.getElementById('ts-' + currentTheme);
  if(active) active.classList.add('active');
}
function setTheme(t){
  currentTheme = t;
  localStorage.setItem('tbp_theme', t);
  applyTheme();
}
// Legacy toggleTheme kept for safety
function toggleTheme(){ setTheme(currentTheme==='ios'?'midnight':'ios'); }
applyTheme();

// ===== VIEW TOGGLE =====
let currentView = localStorage.getItem('tbp_view')||'large';
function setView(v,btn){
  currentView=v;
  localStorage.setItem('tbp_view',v);
  document.querySelectorAll('.vt-btn').forEach(b=>b.classList.remove('active'));
  if(btn)btn.classList.add('active');
  else{const b=document.getElementById('vt-'+v);if(b)b.classList.add('active');}
  const grid=document.getElementById('toolsGrid');
  if(grid){grid.classList.remove('view-small','view-list');if(v!=='large')grid.classList.add('view-'+v);}
}
function initViewToggle(){
  setView(currentView);
}

// ===== FAVORITES =====
let favorites = JSON.parse(localStorage.getItem('tbp_favs')||'[]');
let showingFavs = false;
function toggleFav(btnOrId, e){
  if(e) e.stopPropagation();
  var id = typeof btnOrId==='string' ? btnOrId : (btnOrId.dataset?btnOrId.dataset.id:btnOrId);
  if(favorites.includes(id)){favorites=favorites.filter(function(f){return f!==id;});}
  else{favorites.push(id);}
  localStorage.setItem('tbp_favs',JSON.stringify(favorites));
  renderTools();
}
function showFavorites(){
  showingFavs=!showingFavs;
  const btn=document.getElementById('favTabBtn');
  if(btn){btn.style.background=showingFavs?'var(--accent)':'';btn.style.color=showingFavs?'#fff':'';}
  renderTools();
}

// ===== LANG =====
// lang defined above
function toggleLang(){
  lang=lang==='en'?'ar':'en';
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  document.getElementById('langBtn').textContent=lang==='en'?'🌐 العربية':'🌐 English';
  document.querySelectorAll('.t').forEach(el=>{const v=el.dataset[lang];if(v)el.textContent=v;});
  document.querySelectorAll('.t-ph').forEach(el=>{const v=el.dataset[lang];if(v)el.placeholder=v;});
  renderTools();
  // Update slideshow text
  document.querySelectorAll('.slide .t').forEach(el=>{const v=el.dataset[lang];if(v)el.textContent=v;});
  // Re-render active section if needed
  const hash=location.hash.replace('#','');
  if(hash==='radio'&&radioLoaded)loadRadioCountries();
  if(hash==='games')renderGames();
  if(hash==='wallpapers'&&wallLoaded)initWallpapers();
  if(hash==='books')initBooks();
}
// T() provided above
// ===== HASH ROUTING =====
function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const el=document.getElementById('page-'+id);
  if(el)el.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  document.querySelectorAll('.sec-btn').forEach(b=>b.classList.remove('active'));
  const primaryPages=['home','about','contact','donate'];
  const nb=document.getElementById('nb-'+(id==='tool'?'home':id));
  if(nb){
    if(primaryPages.includes(id)||id==='tool'||id==='home'){
      nb.classList.add('active');
    } else {
      nb.classList.add('active');
    }
  }
  window.scrollTo(0,0);
}
function goHome(){location.hash='home';}
function showStatic(id){location.hash=id;}
function showSection(id){location.hash=id;}

function setPPLang(l){
  document.getElementById('pp-en').style.display=l==='en'?'block':'none';
  document.getElementById('pp-ar').style.display=l==='ar'?'block':'none';
  document.getElementById('pp-en-btn').style.background=l==='en'?'var(--accent)':'var(--card)';
  document.getElementById('pp-en-btn').style.color=l==='en'?'#fff':'var(--text2)';
  document.getElementById('pp-en-btn').style.borderColor=l==='en'?'var(--accent)':'var(--border)';
  document.getElementById('pp-ar-btn').style.background=l==='ar'?'var(--accent)':'var(--card)';
  document.getElementById('pp-ar-btn').style.color=l==='ar'?'#fff':'var(--text2)';
  document.getElementById('pp-ar-btn').style.borderColor=l==='ar'?'var(--accent)':'var(--border)';
}
function setToSLang(l){
  document.getElementById('tos-en').style.display=l==='en'?'block':'none';
  document.getElementById('tos-ar').style.display=l==='ar'?'block':'none';
  document.getElementById('tos-en-btn').style.background=l==='en'?'var(--accent)':'var(--card)';
  document.getElementById('tos-en-btn').style.color=l==='en'?'#fff':'var(--text2)';
  document.getElementById('tos-en-btn').style.borderColor=l==='en'?'var(--accent)':'var(--border)';
  document.getElementById('tos-ar-btn').style.background=l==='ar'?'var(--accent)':'var(--card)';
  document.getElementById('tos-ar-btn').style.color=l==='ar'?'#fff':'var(--text2)';
  document.getElementById('tos-ar-btn').style.borderColor=l==='ar'?'var(--accent)':'var(--border)';
}

function handleHash(){
  const hash=location.hash.replace('#','')||'home';
  const sections=['converter','radio','games','wallpapers','cvbuilder','books','quiz','cars','photos','islam','tools','maxi'];
  const statics=['about','contact','donate','privacy','terms'];
  if(hash==='home'){
    showPage('home');
  }else if(statics.includes(hash)){
    showPage(hash);
  }else if(sections.includes(hash)){
    showPage(hash);
    if(hash==='radio'&&!radioLoaded)loadRadioCountries();
    if(hash==='games')renderGames();
    if(hash==='wallpapers'&&!wallLoaded)initWallpapers();
    if(hash==='converter')initConverter();
    if(hash==='cvbuilder')initCVBuilder();
    if(hash==='books')initBooks();
    if(hash==='quiz')initQuiz();
    if(hash==='cars')initCars();
    if(hash==='photos')initPhotos();
    if(hash==='islam')initIslam();
    if(hash==='tools')initToolsPage();
    if(hash==='maxi'){if(typeof initMaxi==='function')initMaxi();}
  }else if(hash==='quiz'){
    showPage('quiz');
    if(typeof initQuiz==='function')initQuiz();
  }else if(hash==='cars'){
    showPage('cars');
    if(typeof initCars==='function')initCars();
  }else if(hash==='tools'){showPage('tools');if(typeof initToolsPage==='function')initToolsPage();
  }else if(hash==='photos'){showPage('photos');initPhotos();
  }else if(hash==='islam'){showPage('islam');initIslam();
  }else if(hash.startsWith('tool-')){
    openToolPage(hash.replace('tool-',''));
  }else{
    showPage('home');
  }
}
window.addEventListener('hashchange',handleHash);
// Only run handleHash on load if there's an actual hash in the URL.
// Without this check, multi-page URLs like /games or /converter have no hash,
// so hash defaults to 'home' and wipes out the correct page content.
window.addEventListener('load',()=>{if(location.hash)setTimeout(handleHash,100);});

// ===== TOOL SLUG MAPPING → standalone SEO pages =====
const TOOL_SLUGS={
  'pdf2txt':'pdf-to-text',
  'word2pdf':'word-to-pdf',
  'qrcode':'qr-code-generator',
  'wifiqr':'wifi-qr-code',
  'ipinfo':'ip-address-info',
  'useragent':'user-agent-detector',
  'ytmp3':'youtube-to-mp3',
  'yttrending':'youtube-trending-tags',
  'ytinfo':'youtube-video-info',
  'ytthumbnail':'youtube-thumbnail-downloader',
  'fancytext':'fancy-text-generator',
  'tafqeet':'number-to-words',
  'imgcompress':'image-compressor',
  'imgconvert':'image-converter',
  'svg2png':'svg-to-png',
  'imgcolor':'image-color-analyzer',
  'passgen':'password-generator',
  'passcheck':'password-strength-checker',
  'base64':'base64-encoder-decoder',
  'jsonformat':'json-formatter',
  'htmlbeautify':'html-css-beautifier',
  'uagenerate':'random-user-agent',
  'invoice':'invoice-generator',
  'currency':'currency-converter',
  'weather':'weather-lookup',
  'wordcount':'word-counter',
  'bmi':'bmi-calculator',
  'worldclock':'world-clock',
  'colorpicker':'color-picker',
  'prayertimes':'prayer-times',
  'hijridate':'hijri-date-converter'
};

// ===== TOOLS DATA =====
const TOOLS=[
  // ===== TOP TOOLS (User Priority) =====
  {id:'pdf2txt',cat:'pdf',icon:'📄',color:'#dbeafe',
   name:{en:'PDF → TXT',ar:'PDF إلى نص'},tags:{en:['PDF','Text','Arabic','Extract'],ar:['PDF','نص','عربي','استخراج']},
   desc:{en:'Extract text from any PDF and download it as a plain .txt file — fully supports Arabic and English text. Works directly in your browser, no server needed. Perfect for extracting text from contracts, books, reports, and scanned PDFs. 100% private and offline.',
    ar:'استخرج النص من أي PDF وتنزيله كملف .txt — يدعم العربي والإنجليزي بالكامل. يعمل مباشرة في متصفحك بدون سيرفر. مثالي لاستخراج النص من العقود والكتب والتقارير والـ PDF الممسوح ضوئياً. خصوصية 100%.'}},
  {id:'word2pdf',cat:'pdf',icon:'📝',color:'#dcfce7',
   name:{en:'Word → PDF',ar:'Word إلى PDF'},tags:{en:['Word','PDF','Convert'],ar:['ورد','PDF','تحويل']},
   desc:{en:'Convert Word documents (.docx) to PDF by rendering the content in your browser and using the built-in Print-to-PDF feature. Upload your file, preview the formatted content, then save as PDF with your browser\'s print dialog. Great for resumes, reports, proposals, and any document you need to share as a fixed-format PDF.',
    ar:'حوّل مستندات Word (.docx) إلى PDF عن طريق عرض المحتوى في متصفحك واستخدام ميزة الطباعة إلى PDF. ارفع ملفك، معاين المحتوى المنسق، ثم احفظه كـ PDF. مثالي للسير الذاتية والتقارير والمقترحات.'}},
  {id:'qrcode',cat:'security',icon:'📱',color:'#ede9fe',
   name:{en:'QR Code Generator',ar:'مولّد QR Code'},tags:{en:['QR','URL','vCard','Phone'],ar:['QR','رابط','بطاقة']},
   desc:{en:'Generate QR codes for URLs, phone numbers, plain text, and detailed vCards (name, company, job title, email, phone). Customize size and download as PNG. Perfect for business cards, flyers, menus, and marketing materials.',ar:'أنشئ رموز QR للروابط وأرقام الهواتف والنصوص و vCard المفصّل (الاسم والشركة والمسمى الوظيفي والبريد والهاتف). مثالي لبطاقات العمل والنشرات.'}},
  {id:'wifiqr',cat:'security',icon:'📶',color:'#dbeafe',
   name:{en:'WiFi QR Code',ar:'QR الواي فاي'},tags:{en:['WiFi','QR','Network'],ar:['واي فاي','QR']},
   desc:{en:'Create a WiFi QR code that lets anyone connect to your network by scanning — no password typing needed. Enter SSID, password, and security type. Perfect for cafes, offices, hotels, and events.',ar:'أنشئ رمز QR للواي فاي يتيح الاتصال بالشبكة فوراً بالمسح دون كتابة كلمة المرور. مثالي للمقاهي والمكاتب والفنادق.'}},
  {id:'ipinfo',cat:'api',icon:'🌐',color:'#dcfce7',
   name:{en:'IP Address Info',ar:'معلومات الـ IP'},tags:{en:['IP','Location','Network'],ar:['IP','موقع','شبكة']},
   desc:{en:'Get your public IP address with location details, ISP, timezone and more.',ar:'احصل على عنوان IP العام مع تفاصيل الموقع ومزود الخدمة والمنطقة الزمنية.'}},
  {id:'useragent',cat:'useragent',icon:'🔍',color:'#dbeafe',
   name:{en:'User Agent Detector',ar:'كاشف المتصفح'},tags:{en:['Browser','Device','OS'],ar:['متصفح','جهاز','نظام']},
   desc:{en:'Detect your device details — browser, OS, screen resolution, platform and more. View your complete user agent string.',ar:'اكشف تفاصيل جهازك — المتصفح ونظام التشغيل ودقة الشاشة والمنصة وأكثر.'}},
  {id:'ytmp3',cat:'youtube',icon:'🎵',color:'#fce7f3',
   name:{en:'YouTube to MP3 Info',ar:'يوتيوب إلى MP3'},tags:{en:['YouTube','MP3','Audio'],ar:['يوتيوب','صوت','MP3']},
   desc:{en:'Get download links and info for YouTube audio extraction. Provides direct links to popular converter services.',ar:'احصل على روابط تنزيل واستخراج الصوت من يوتيوب. يوفر روابط مباشرة لخدمات التحويل الشائعة.'}},
  {id:'yttrending',cat:'youtube',icon:'🔥',color:'#fef3c7',
   name:{en:'YouTube Trending Tags',ar:'تاجات يوتيوب الرائجة'},tags:{en:['YouTube','Tags','SEO'],ar:['يوتيوب','تاجات','سيو']},
   desc:{en:'Generate trending YouTube tags and SEO-optimized keywords for any topic. Boost your video discoverability.',ar:'أنشئ تاجات يوتيوب الرائجة وكلمات مفتاحية محسّنة لأي موضوع. عزز وصول فيديوهاتك.'}},
  {id:'ytinfo',cat:'youtube',icon:'📺',color:'#fee2e2',
   name:{en:'YouTube Video Info',ar:'معلومات فيديو يوتيوب'},tags:{en:['YouTube','Video','Info'],ar:['يوتيوب','فيديو','معلومات']},
   desc:{en:'Extract detailed information from any YouTube video — title, description, channel, duration, views, and more. Just paste the URL and get instant video metadata.',ar:'استخرج معلومات تفصيلية من أي فيديو يوتيوب — العنوان والوصف والقناة والمدة والمشاهدات وأكثر.'}},
  {id:'fancytext',cat:'fun',icon:'✨',color:'#fce7f3',
   name:{en:'Fancy Text Generator',ar:'مولد نصوص مزخرفة'},tags:{en:['Text','Fancy','Decoration'],ar:['نص','زخرفة','تزيين']},
   desc:{en:'Transform your text into fancy decorated fonts with special Unicode characters. Perfect for social media bios, usernames, and creative writing. Includes emoji library.',ar:'حوّل نصك لخطوط مزخرفة بأحرف يونيكود خاصة. مثالي لبايو السوشيال ميديا والأسماء والكتابة الإبداعية. يشمل مكتبة إيموجي.'}},
  {id:'tafqeet',cat:'smart',icon:'🔢',color:'#e0f2fe',
   name:{en:'Number to Words',ar:'تفقيط الأرقام'},tags:{en:['Tafqeet','Numbers','Words','Arabic'],ar:['تفقيط','أرقام','كلمات','تحويل']},
   desc:{en:'Convert any number to written words in 10 languages: Arabic, English, French, Spanish, Italian, Russian, Chinese, Japanese, Korean, and Hindi. Perfect for financial documents, invoices, and legal papers.',
    ar:'حوّل أي رقم إلى كلمات بـ 10 لغات: العربية والإنجليزية والفرنسية والإسبانية والإيطالية والروسية والصينية واليابانية والكورية والهندية. مثالي للمستندات المالية والفواتير والأوراق القانونية.'}},
  // ===== IMAGES =====
  {id:'imgcompress',cat:'image',icon:'📦',color:'#fef3c7',
   name:{en:'Image Compressor',ar:'ضاغط الصور'},tags:{en:['Compress','Optimize','Size'],ar:['ضغط','تحسين']},
   desc:{en:'Reduce image file sizes significantly without visible quality loss. Preview the compressed result before downloading, and control compression with a quality slider. Supports JPG, PNG, and WebP. See exactly how much space you save before downloading.',ar:'قلل أحجام ملفات الصور بشكل كبير دون فقدان جودة مرئي. معاينة النتيجة المضغوطة قبل التنزيل والتحكم في الضغط بشريط تمرير.'}},
  {id:'imgconvert',cat:'image',icon:'🔄',color:'#fce7f3',
   name:{en:'Image Converter',ar:'محوّل الصور'},tags:{en:['JPG','PNG','WebP','BMP'],ar:['صور','تحويل']},
   desc:{en:'Convert images between JPG, PNG, WebP, and BMP formats instantly in your browser. Upload any image and download it in your chosen format with one click. Useful for web optimization, creating compatible formats for different platforms, and converting screenshots.',ar:'حوّل الصور بين JPG و PNG و WebP و BMP فوراً في متصفحك. ارفع أي صورة وقم بتنزيلها بالصيغة المختارة بنقرة واحدة.'}},
  {id:'svg2png',cat:'image',icon:'📐',color:'#ede9fe',
   name:{en:'SVG → PNG',ar:'SVG إلى PNG'},tags:{en:['SVG','PNG','Vector'],ar:['SVG','PNG']},
   desc:{en:'Convert SVG vector graphics to PNG raster images at any resolution. Choose your output width and the tool maintains the correct aspect ratio automatically. Ideal for converting logos, icons, and illustrations.',ar:'حوّل رسومات SVG المتجهة إلى صور PNG بأي دقة. اختر عرض الإخراج والأداة تحافظ على نسبة العرض تلقائياً.'}},
  {id:'imgcolor',cat:'color',icon:'🖼️',color:'#dcfce7',
   name:{en:'Image Color Analyzer',ar:'محلل ألوان الصور'},tags:{en:['Palette','Colors','Extract'],ar:['لوحة','ألوان']},
   desc:{en:'Upload any image and automatically extract its dominant color palette with HEX codes. Perfect for brand designers, UI/UX designers, and artists. Click any extracted color to copy its code instantly.',ar:'ارفع أي صورة واستخرج تلقائياً لوحة ألوانها السائدة مع رموز HEX. مثالي لمصممي العلامات التجارية والمصممين الجرافيكيين.'}},
  // ===== PASSWORD / SECURITY =====
  {id:'passgen',cat:'security',icon:'🔐',color:'#dcfce7',
   name:{en:'Password Generator',ar:'مولّد كلمات السر'},tags:{en:['Password','Security','Random'],ar:['كلمة مرور','أمان']},
   desc:{en:'Generate cryptographically strong passwords with control over length and character sets. Get a visual strength meter. Generated entirely in your browser — we never see your passwords.',ar:'أنشئ كلمات مرور قوية مع تحكم في الطول ومجموعات الأحرف. احصل على مقياس قوة بصري. يتم التوليد في متصفحك فقط.'}},
  {id:'passcheck',cat:'security',icon:'🛡️',color:'#fef3c7',
   name:{en:'Password Strength',ar:'قوة كلمة السر'},tags:{en:['Password','Strength','Check'],ar:['كلمة مرور','قوة']},
   desc:{en:'Check the strength of any password in real-time with detailed criteria analysis. Get a strength rating and visual meter from Weak to Very Strong.',ar:'تحقق من قوة أي كلمة مرور في الوقت الفعلي مع تحليل معايير مفصل. احصل على تقييم من ضعيف إلى قوي جداً.'}},
  // ===== DEV / PROGRAMMING =====
  {id:'base64',cat:'dev',icon:'B64',color:'#fef3c7',
   name:{en:'Base64 Encoder/Decoder',ar:'محوّل Base64'},tags:{en:['Base64','Encode','Decode'],ar:['Base64','تشفير']},
   desc:{en:'Encode text to Base64 or decode Base64 back to text. Useful for API tokens, email encoding, image embedding in CSS/HTML, and data URLs. Works entirely in your browser.',ar:'شفّر نصاً إلى Base64 أو فك تشفيره. مفيد لرموز API وترميز البريد الإلكتروني وتضمين الصور في CSS/HTML.'}},
  {id:'jsonformat',cat:'dev',icon:'{}',color:'#dbeafe',
   name:{en:'JSON Formatter',ar:'منسّق JSON'},tags:{en:['JSON','Format','Validate'],ar:['JSON','تنسيق']},
   desc:{en:'Paste any unformatted JSON and instantly beautify it with proper indentation. Validate for errors and get helpful messages. Also supports minifying. Indispensable for developers working with APIs.',ar:'الصق أي JSON غير منسق وقم بتجميله فوراً. تحقق من الأخطاء وتلقَّ رسائل مفيدة. يدعم أيضاً ضغط JSON.'}},
  {id:'htmlbeautify',cat:'dev',icon:'💅',color:'#ede9fe',
   name:{en:'HTML/CSS Beautifier',ar:'منسّق HTML/CSS'},tags:{en:['HTML','CSS','Format'],ar:['HTML','CSS','تنسيق']},
   desc:{en:'Paste messy or minified HTML/CSS and get clean, properly indented, readable code instantly. Great for debugging, code review, or learning from minified source code.',ar:'الصق كود HTML أو CSS فوضوي أو مضغوط واحصل فوراً على كود نظيف قابل للقراءة. رائع لتصحيح الأخطاء ومراجعة الكود.'}},
  {id:'uagenerate',cat:'useragent',icon:'🎲',color:'#fce7f3',
   name:{en:'Random User Agent Generator',ar:'مولد User Agent عشوائي'},tags:{en:['UserAgent','Random','Fake'],ar:['متصفح','عشوائي']},
   desc:{en:'Generate random/fake user agent strings for any browser and OS combination. Perfect for testing and development.',ar:'أنشئ سلاسل User Agent عشوائية لأي متصفح ونظام تشغيل. مثالي للاختبار والتطوير.'}},
  // ===== TIME =====
  {id:'worldclock',cat:'smart',icon:'🌍',color:'#fce7f3',
   name:{en:'World Clock',ar:'الساعة العالمية'},tags:{en:['Time','Clock','Timezone'],ar:['وقت','مناطق زمنية']},
   desc:{en:'View the current time in major cities worldwide — Cairo, Riyadh, Dubai, London, New York, Tokyo and more — all updating in real-time every second.',ar:'اعرض الوقت الحالي في المدن الكبرى — القاهرة والرياض ودبي ولندن ونيويورك وطوكيو — كلها تتحدث كل ثانية.'}},
  // ===== BUSINESS / SMART =====
  {id:'invoice',cat:'biz',icon:'🧾',color:'#dcfce7',
   name:{en:'Invoice Generator',ar:'منشئ الفواتير'},tags:{en:['Invoice','PDF','Tax','Business'],ar:['فاتورة','PDF','ضريبة','أعمال']},
   desc:{en:'Create professional invoices with up to 20 line items, VAT/tax calculation, custom logo upload (PNG) with left/center/right positioning, and download as PDF. Supports discount per item and overall total with tax. Perfect for freelancers, small businesses, and professionals who need a quick, beautiful invoice without subscribing to expensive software.',
    ar:'أنشئ فواتير احترافية بما يصل إلى 20 صنف، مع حساب ضريبة القيمة المضافة، ورفع الشعار (PNG) مع تحديد موضعه يسار/وسط/يمين، والتنزيل كـ PDF. يدعم الخصم لكل صنف والإجمالي مع الضريبة. مثالي للعاملين المستقلين والشركات الصغيرة.'}},
  {id:'currency',cat:'api',icon:'💱',color:'#dcfce7',
   name:{en:'Currency Converter',ar:'محول العملات'},tags:{en:['Currency','Exchange','Money'],ar:['عملات','تحويل','أموال']},
   desc:{en:'Convert between 150+ world currencies with live exchange rates. Fast and accurate currency conversion.',ar:'حوّل بين أكثر من 150 عملة عالمية بأسعار صرف حية. تحويل سريع ودقيق.'}},
  {id:'weather',cat:'weather',icon:'🌤️',color:'#dbeafe',
   name:{en:'Weather Lookup',ar:'حالة الطقس'},tags:{en:['Weather','Temperature','Forecast'],ar:['طقس','حرارة','توقعات']},
   desc:{en:'Get current weather conditions for any city worldwide — temperature, humidity, wind speed, and conditions.',ar:'احصل على حالة الطقس الحالية لأي مدينة — الحرارة والرطوبة وسرعة الرياح.'}},
  {id:'wordcount',cat:'smart',icon:'📊',color:'#fef3c7',
   name:{en:'Word Counter',ar:'عدّاد الكلمات'},tags:{en:['Words','Characters','Count'],ar:['كلمات','أحرف']},
   desc:{en:'Count words, characters, sentences, and estimate reading time for any text — supports English and Arabic. Updates in real-time as you type.',ar:'احسب الكلمات والأحرف والجمل وقدّر وقت القراءة لأي نص — يدعم العربي والإنجليزي. يتحدث فوراً أثناء الكتابة.'}},
  {id:'bmi',cat:'smart',icon:'⚖️',color:'#dcfce7',
   name:{en:'BMI Calculator',ar:'حاسبة BMI'},tags:{en:['BMI','Health','Weight'],ar:['BMI','صحة']},
   desc:{en:'Calculate your Body Mass Index using the WHO formula. Get your BMI score, health category, and ideal weight range. Supports metric (kg/cm) and imperial (lbs/in) units.',ar:'احسب مؤشر كتلة جسمك باستخدام صيغة منظمة الصحة العالمية. احصل على BMI وفئة الصحة ونطاق وزنك المثالي.'}},
  // ===== YOUTUBE =====
  {id:'ytthumbnail',cat:'social',icon:'▶️',color:'#fee2e2',
   name:{en:'YouTube Thumbnails',ar:'صور يوتيوب'},tags:{en:['YouTube','Thumbnail','Download'],ar:['يوتيوب','صور']},
   desc:{en:'Download thumbnails of any YouTube video in all resolutions — Max (1280×720), High (480×360), Medium (320×180), Default (120×90). Paste the URL and preview all sizes instantly.',ar:'قم بتنزيل الصور المصغرة لأي فيديو يوتيوب بجميع الدقات. الصق رابط الفيديو ومعاينة الأحجام فوراً.'}},
  // ===== COLOR =====
  {id:'colorpicker',cat:'color',icon:'🎯',color:'#fce7f3',
   name:{en:'Color Picker',ar:'منتقي الألوان'},tags:{en:['HEX','RGB','CMYK','HSL'],ar:['ألوان','HEX','RGB']},
   desc:{en:'Pick any color and instantly get its HEX, RGB, CMYK, and HSL values. Browse popular color swatches or use the interactive picker. Copy any format with one click. Essential for designers and developers.',ar:'اختر أي لون واحصل فوراً على قيم HEX و RGB و CMYK و HSL. تصفح مجموعة ألوان شائعة أو استخدم المحدد التفاعلي.'}},
  // ===== ISLAMIC / PRAYER =====
  {id:'prayertimes',cat:'prayer',icon:'🕌',color:'#dcfce7',
   name:{en:'Prayer Times',ar:'مواقيت الصلاة'},tags:{en:['Prayer','Islam','Azan'],ar:['صلاة','أذان','إسلام']},
   desc:{en:'Get accurate prayer times for any city worldwide. Supports all calculation methods including Umm Al-Qura, ISNA, Egyptian, and more.',ar:'احصل على مواقيت الصلاة الدقيقة لأي مدينة في العالم. يدعم جميع طرق الحساب.'}},
  {id:'hijridate',cat:'prayer',icon:'📅',color:'#ede9fe',
   name:{en:'Hijri Date Converter',ar:'محول التاريخ الهجري'},tags:{en:['Hijri','Calendar','Islamic'],ar:['هجري','تقويم','إسلامي']},
   desc:{en:'Convert between Gregorian and Hijri (Islamic) calendar dates instantly. Shows both dates with day names.',ar:'حوّل بين التاريخ الميلادي والهجري فوراً. يعرض التاريخين مع أسماء الأيام.'}}
];

// ===== RENDER =====
let curCat='all';
function renderTools(f,s){
  f=f||curCat;var _si=document.getElementById('searchInput');s=s||(_si?_si.value:'')||'';
  let list=TOOLS;
  if(f!=='all')list=list.filter(t=>t.cat===f);
  if(s)list=list.filter(t=>t.name[lang].toLowerCase().includes(s.toLowerCase())||t.desc[lang].toLowerCase().includes(s.toLowerCase()));
  var grid=document.getElementById('toolsGrid');
  if(!grid) return; // not on tools page
  if(!list.length){grid.innerHTML='<div style="grid-column:1/-1;text-align:center;color:var(--text3);padding:3rem">'+T('No tools found.','لا توجد أدوات.')+'</div>';return;}
  grid.innerHTML='';
  list.forEach(function(t){
    var isFav=favorites.includes(t.id);
    var card=document.createElement('div'); card.className='tool-card';
    var favId=t.id;
    var favBtn=document.createElement('button');
    favBtn.className='fav-btn'+(isFav?' active':'');
    favBtn.innerHTML=isFav?'❤️':'🤍';
    favBtn.onclick=function(e){e.stopPropagation();toggleFav(favId,e);};
    var iconDiv=document.createElement('div');iconDiv.className='t-icon-w';iconDiv.style.background=t.color;iconDiv.textContent=t.icon;
    var nameDiv=document.createElement('div');nameDiv.className='t-name';nameDiv.textContent=t.name[lang];
    var descDiv=document.createElement('div');descDiv.className='t-desc';descDiv.textContent=t.desc[lang];
    var openBtn=document.createElement('a');openBtn.className='t-open';openBtn.textContent=lang==='en'?'Open →':'افتح ←';
    var _slug=TOOL_SLUGS[favId];
    openBtn.href=_slug?'/tools/'+_slug:'#tool-'+favId;
    if(!_slug){openBtn.onclick=function(e){e.preventDefault();location.hash='tool-'+favId;};}
    card.appendChild(favBtn);card.appendChild(iconDiv);card.appendChild(nameDiv);card.appendChild(descDiv);card.appendChild(openBtn);
    grid.appendChild(card);
  });
}

// ===== WORD COUNT =====
function countW(){const t=document.getElementById('wcT').value;const w=t.trim()?t.trim().split(/\s+/).length:0;document.getElementById('wcW').textContent=w;document.getElementById('wcC').textContent=t.length;document.getElementById('wcCN').textContent=t.replace(/\s/g,'').length;document.getElementById('wcS').textContent=t.split(/[.!?؟]+/).filter(s=>s.trim()).length;const sec=Math.round((w/200)*60);document.getElementById('wcTm').textContent=sec<60?sec+'s':Math.floor(sec/60)+'m '+sec%60+'s';}

// ===== INVOICE =====
let logoData=null, logoPos='left';
let invRows=[];

function initInvoice(){
  document.getElementById('invDate').value=new Date().toISOString().split('T')[0];
  invRows=[];
  for(let i=0;i<3;i++)addInvRow();
}

function loadLogo(inp){
  const f=inp.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=e=>{logoData=e.target.result;const p=document.getElementById('logoPreview');p.src=logoData;p.classList.add('show');};
  r.readAsDataURL(f);
}

function setLogoPos(pos,btn){
  logoPos=pos;
  document.querySelectorAll('.logo-pos-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
}

function addInvRow(){
  if(invRows.length>=20){alert(T('Maximum 20 items','الحد الأقصى 20 صنف'));return;}
  const id='row_'+Date.now()+'_'+Math.random().toString(36).slice(2);
  invRows.push(id);
  const tbody=document.getElementById('invBody');
  const tr=document.createElement('tr');
  tr.id=id;
  tr.innerHTML=`
    <td><input type="text" placeholder="${T('Item description','وصف الصنف')}" onchange="calcInv()"></td>
    <td><input type="number" class="qty-inp" value="1" min="0" oninput="calcInv()"></td>
    <td><input type="number" class="price-inp" value="0" min="0" step="0.01" oninput="calcInv()"></td>
    <td><input type="number" class="disc-inp" value="0" min="0" max="100" oninput="calcInv()"></td>
    <td style="font-weight:700;color:var(--accent)" class="row-total">0.00</td>
    <td><button onclick="removeRow('${id}')" style="background:var(--red-light);border:none;color:var(--red);border-radius:5px;padding:3px 7px;cursor:pointer;font-size:.75rem">✕</button></td>`;
  tbody.appendChild(tr);
  calcInv();
}

function removeRow(id){
  const el=document.getElementById(id);if(el)el.remove();
  invRows=invRows.filter(r=>r!==id);
  calcInv();
}

function calcInv(){
  let subtotal=0,totalDisc=0;
  const rows=document.querySelectorAll('#invBody tr');
  rows.forEach(row=>{
    const inputs=row.querySelectorAll('input[type=number]');
    if(inputs.length<3)return;
    const qty=parseFloat(inputs[0].value)||0;
    const price=parseFloat(inputs[1].value)||0;
    const disc=parseFloat(inputs[2].value)||0;
    const rowBase=qty*price;
    const rowDisc=rowBase*(disc/100);
    const rowTotal=rowBase-rowDisc;
    subtotal+=rowBase;totalDisc+=rowDisc;
    const totEl=row.querySelector('.row-total');
    if(totEl)totEl.textContent=rowTotal.toFixed(2);
  });
  const taxPct=parseFloat(document.getElementById('invTax')?.value)||0;
  const curr=document.getElementById('invCurr')?.value||'$';
  const taxAmt=(subtotal-totalDisc)*(taxPct/100);
  const grand=subtotal-totalDisc+taxAmt;
  document.getElementById('invSub').textContent=curr+' '+subtotal.toFixed(2);
  document.getElementById('invDisc').textContent='- '+curr+' '+totalDisc.toFixed(2);
  document.getElementById('invTaxLbl').textContent=T(`Tax (${taxPct}%)`,`الضريبة (${taxPct}%)`);
  document.getElementById('invTaxAmt').textContent=curr+' '+taxAmt.toFixed(2);
  document.getElementById('invTotal').textContent=curr+' '+grand.toFixed(2);
}

function downloadInvoice(){
  const curr=document.getElementById('invCurr')?.value||'$';
  const num=document.getElementById('invNum')?.value||'INV-001';
  const date=document.getElementById('invDate')?.value||'';
  const from=(document.getElementById('invFrom')?.value||'').replace(/\n/g,'<br>');
  const to=(document.getElementById('invTo')?.value||'').replace(/\n/g,'<br>');
  const notes=document.getElementById('invNotes')?.value||'';
  const taxPct=parseFloat(document.getElementById('invTax')?.value)||0;

  let subtotal=0,totalDisc=0;
  let rowsHTML='';
  document.querySelectorAll('#invBody tr').forEach((row,i)=>{
    const desc=row.querySelector('input[type=text]')?.value||'';
    const inputs=row.querySelectorAll('input[type=number]');
    if(inputs.length<3)return;
    const qty=parseFloat(inputs[0].value)||0;
    const price=parseFloat(inputs[1].value)||0;
    const disc=parseFloat(inputs[2].value)||0;
    const rowBase=qty*price,rowDisc=rowBase*(disc/100),rowTotal=rowBase-rowDisc;
    subtotal+=rowBase;totalDisc+=rowDisc;
    rowsHTML+=`<tr style="background:${i%2===0?'#f9f9f9':'#fff'}">
      <td style="padding:9px 12px;border-bottom:1px solid #eee">${desc||'—'}</td>
      <td style="padding:9px 12px;border-bottom:1px solid #eee;text-align:center">${qty}</td>
      <td style="padding:9px 12px;border-bottom:1px solid #eee;text-align:right">${curr} ${price.toFixed(2)}</td>
      <td style="padding:9px 12px;border-bottom:1px solid #eee;text-align:center">${disc}%</td>
      <td style="padding:9px 12px;border-bottom:1px solid #eee;text-align:right;font-weight:700">${curr} ${rowTotal.toFixed(2)}</td>
    </tr>`;
  });

  const taxAmt=(subtotal-totalDisc)*(taxPct/100);
  const grand=subtotal-totalDisc+taxAmt;

  const logoAlignMap={left:'left',center:'center',right:'right'};
  const logoHTML=logoData?`<div style="text-align:${logoAlignMap[logoPos]};margin-bottom:16px"><img src="${logoData}" style="max-height:70px;max-width:200px;object-fit:contain"></div>`:'';

  const html=`<!DOCTYPE html><html>
<head><meta charset="UTF-8"><title>Invoice ${num}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:Arial,sans-serif;font-size:13px;color:#111;background:#fff}
  .inv-wrap{max-width:800px;margin:0 auto;padding:40px}
  .inv-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:30px;flex-wrap:wrap;gap:16px}
  .inv-title{font-size:28px;font-weight:900;color:#4f46e5;letter-spacing:-0.5px}
  .inv-num{font-size:13px;color:#666;margin-top:4px}
  .addresses{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px}
  .addr-block h4{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#999;margin-bottom:6px}
  .addr-block p{font-size:13px;color:#333;line-height:1.6}
  table{width:100%;border-collapse:collapse;margin-bottom:16px}
  thead tr{background:#4f46e5;color:#fff}
  thead th{padding:10px 12px;font-size:12px;font-weight:700;text-align:left}
  .totals-wrap{display:flex;justify-content:flex-end}
  .totals{width:280px}
  .tot-row{display:flex;justify-content:space-between;padding:6px 0;font-size:13px;border-bottom:1px solid #eee}
  .tot-row.grand{font-size:16px;font-weight:900;color:#4f46e5;border-top:2px solid #4f46e5;border-bottom:none;padding-top:10px;margin-top:4px}
  .notes{margin-top:24px;background:#f9f9f9;border-radius:8px;padding:14px;font-size:12px;color:#555;line-height:1.7}
  .footer{text-align:center;margin-top:32px;font-size:11px;color:#aaa;border-top:1px solid #eee;padding-top:16px}
  @media print{body{margin:0}@page{margin:15mm}}
</style></head>
<body><div class="inv-wrap">
  ${logoHTML}
  <div class="inv-header">
    <div><div class="inv-title">${T('INVOICE','فاتورة')}</div><div class="inv-num"># ${num}</div></div>
    <div style="text-align:right;color:#666;font-size:13px"><div style="margin-bottom:4px"><strong>${T('Date:','التاريخ:')}</strong> ${date}</div></div>
  </div>
  <div class="addresses">
    <div class="addr-block"><h4>${T('FROM','من')}</h4><p>${from||'—'}</p></div>
    <div class="addr-block"><h4>${T('BILL TO','إلى')}</h4><p>${to||'—'}</p></div>
  </div>
  <table>
    <thead><tr>
      <th style="width:40%">${T('Description','الوصف')}</th>
      <th style="width:12%;text-align:center">${T('Qty','الكمية')}</th>
      <th style="width:18%;text-align:right">${T('Unit Price','سعر الوحدة')}</th>
      <th style="width:12%;text-align:center">${T('Disc','خصم')}</th>
      <th style="width:18%;text-align:right">${T('Total','الإجمالي')}</th>
    </tr></thead>
    <tbody>${rowsHTML}</tbody>
  </table>
  <div class="totals-wrap"><div class="totals">
    <div class="tot-row"><span>${T('Subtotal','المجموع')}</span><span>${curr} ${subtotal.toFixed(2)}</span></div>
    <div class="tot-row"><span>${T('Discount','الخصم')}</span><span>- ${curr} ${totalDisc.toFixed(2)}</span></div>
    <div class="tot-row"><span>${T(`VAT (${taxPct}%)`,`ضريبة (${taxPct}%)`)}</span><span>${curr} ${taxAmt.toFixed(2)}</span></div>
    <div class="tot-row grand"><span>${T('TOTAL','الإجمالي الكلي')}</span><span>${curr} ${grand.toFixed(2)}</span></div>
  </div></div>
  ${notes?`<div class="notes"><strong>${T('Notes:','ملاحظات:')}</strong> ${notes}</div>`:''}
  <div class="footer">${T('Generated by ToolBox Pro Max — toolboxpromax.com','تم الإنشاء بواسطة ToolBox Pro Max — toolboxpromax.com')}</div>
</div>
<script>window.onload=function(){window.print()}<\/script>
</body></html>`;

  const win=window.open('','_blank','width=900,height=1000');
  win.document.write(html);win.document.close();
}

// ===== HELPERS =====
function cpR(id,okId){const el=document.getElementById(id);if(!el)return;navigator.clipboard.writeText(el.textContent).catch(()=>{});showOk(okId);}
function showOk(id){const m=document.getElementById(id);if(m){m.style.display='block';setTimeout(()=>m.style.display='none',2000);}}
function toggleFAQ(el) { el.classList.toggle('active'); }
// emailjs.init moved to library onload callback (see head loader script)
try{if(typeof emailjs!=='undefined')emailjs.init('tbdSQNqaggT6kq8wo');}catch(e){}
function sendMsg(){
  if(typeof emailjs==='undefined'){alert('Please wait a moment and try again.');return;}
  const n=document.getElementById('cName').value.trim();
  const e=document.getElementById('cEmail').value.trim();
  const m=document.getElementById('cMsg').value.trim();
  if(!n||!e||!m){alert(document.documentElement.lang==='ar'?'يرجى ملء جميع الحقول':'Please fill all fields');return;}
  const btn=document.querySelector('#page-contact .btn-p');
  const ok=document.getElementById('cOk');
  btn.disabled=true;btn.style.opacity='0.7';
  emailjs.send('toolbox.promax','template_x87vwms',{name:n,email:e,message:m})
  .then(()=>{
    ok.style.display='block';
    btn.disabled=false;btn.style.opacity='1';
    document.getElementById('cName').value='';
    document.getElementById('cEmail').value='';
    document.getElementById('cMsg').value='';
    setTimeout(()=>ok.style.display='none',4000);
  }).catch(()=>{
    alert(document.documentElement.lang==='ar'?'فشل الإرسال، حاول مرة أخرى':'Failed to send. Please try again.');
    btn.disabled=false;btn.style.opacity='1';
  });
}

initViewToggle();

// pdfjsLib worker configured safely after defer load
if(typeof pdfjsLib !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
} else {
  window.addEventListener('load', function(){
    if(typeof pdfjsLib !== 'undefined') pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  });
}

// --- Word to PDF functions ---
var wordFileData = null;
function handleWord(inp) {
  var f = inp.files ? inp.files[0] : inp;
  if (!f) return;
  wordFileData = f;
  var bar = document.getElementById('wBar');
  if (bar) {
    bar.classList.add('show');
    var wbn = document.getElementById('wBName');
    var wbs = document.getElementById('wBSize');
    if (wbn) wbn.textContent = f.name;
    if (wbs) wbs.textContent = fmtB(f.size);
  }
  var prog = document.getElementById('wProg');
  var progFill = document.getElementById('wProgFill');
  if (prog) prog.style.display = 'block';
  if (progFill) progFill.style.width = '30%';
  var reader = new FileReader();
  reader.onload = function(e) {
    if (progFill) progFill.style.width = '60%';
    mammoth.convertToHtml({arrayBuffer: e.target.result}).then(function(result) {
      if (progFill) progFill.style.width = '100%';
      setTimeout(function() {
        var prev = document.getElementById('wPreview');
        var prevWrap = document.getElementById('wPreviewWrap');
        var btn = document.getElementById('wBtn');
        if (prev) prev.innerHTML = result.value || '<p style="color:var(--text2);font-style:italic">No text content found.</p>';
        if (prevWrap) prevWrap.style.display = 'block';
        if (btn) btn.style.display = 'block';
        if (prog) prog.style.display = 'none';
      }, 300);
    }).catch(function(err) {
      if (prog) prog.style.display = 'none';
      alert(T('Error reading file: ', 'خطأ في قراءة الملف: ') + err.message);
    });
  };
  reader.onerror = function() {
    if (prog) prog.style.display = 'none';
    alert(T('Could not read file', 'تعذّر قراءة الملف'));
  };
  reader.readAsArrayBuffer(f);
}

function doWord2PDF() {
  var preview = document.getElementById('wPreview');
  if (!preview || !preview.innerHTML.trim()) return alert(T('Please select a Word file first', 'اختر ملف Word أولاً'));
  var btn = document.getElementById('wBtn');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ ' + T('Generating PDF...', 'جاري إنشاء PDF...'); }
  var name = wordFileData ? wordFileData.name.replace(/\.(docx?)$/i, '') : 'document';
  var element = document.createElement('div');
  element.style.cssText = 'direction:auto;padding:24px;font-family:Arial,sans-serif;line-height:1.8;font-size:13pt;color:#000;background:#fff;';
  element.innerHTML = preview.innerHTML;
  document.body.appendChild(element);
  var opt = {
    margin: [12, 15, 12, 15],
    filename: name + '.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, logging: false },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };
  html2pdf().set(opt).from(element).save().then(function() {
    document.body.removeChild(element);
    if (btn) { btn.disabled = false; btn.textContent = '✅ ' + T('Downloaded! Convert another?', 'تم التنزيل! تحويل ملف آخر؟'); }
  }).catch(function(err) {
    if (document.body.contains(element)) document.body.removeChild(element);
    if (btn) { btn.disabled = false; btn.textContent = '👁️ ' + T('Open Print Dialog', 'فتح نافذة الطباعة'); }
    alert(T('PDF generation failed. Try printing instead (Ctrl+P → Save as PDF).', 'فشل إنشاء PDF. جرّب الطباعة بدلاً من ذلك (Ctrl+P → حفظ كـ PDF).'));
  });
}

// ============================================================
// ===== ALL NEW FEATURE FUNCTIONS =====
// ============================================================

// ===== YOUTUBE VIDEO INFO =====
function fetchYTInfo(){
  const url=document.getElementById('ytInfoU').value.trim();
  const m=url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  if(!m){document.getElementById('ytInfoR').innerHTML=`<p style="color:var(--red);font-size:.8rem">❌ ${T('Invalid YouTube URL','رابط يوتيوب غير صالح')}</p>`;return;}
  const vid=m[1];
  const r=document.getElementById('ytInfoR');
  r.innerHTML=`<div class="loading-box"><div class="spinner"></div></div>`;
  fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${vid}`)
    .then(res=>res.json()).then(d=>{
      const title=d.title||'N/A';
      const author=d.author_name||'N/A';
      const authorUrl=d.author_url||'#';
      // Generate suggested tags and hashtags from title
      const words=title.replace(/[^a-zA-Z0-9\s]/g,'').split(/\s+/).filter(w=>w.length>2);
      const tags=words.slice(0,10).join(', ');
      const hashtags=words.slice(0,8).map(w=>'#'+w).join(' ');
      r.innerHTML=`
        <div style="text-align:center;margin-bottom:1rem"><img src="https://img.youtube.com/vi/${vid}/maxresdefault.jpg" style="width:100%;border-radius:10px;border:1px solid var(--border)" onerror="this.src='https://img.youtube.com/vi/${vid}/hqdefault.jpg'"></div>
        <div class="ua-info">
          <div class="ua-row"><span class="ua-label">${T('Title','العنوان')}</span><span class="ua-value" style="font-size:.78rem">${title}</span></div>
          <div class="ua-row"><span class="ua-label">${T('Channel','القناة')}</span><span class="ua-value"><a href="${authorUrl}" target="_blank" style="color:var(--accent);text-decoration:none">${author}</a></span></div>
          <div class="ua-row"><span class="ua-label">Video ID</span><span class="ua-value">${vid}</span></div>
          <div class="ua-row"><span class="ua-label">${T('Embed','تضمين')}</span><span class="ua-value" style="font-size:.68rem">https://youtube.com/embed/${vid}</span></div>
          <div class="ua-row"><span class="ua-label">${T('Short URL','رابط قصير')}</span><span class="ua-value">https://youtu.be/${vid}</span></div>
        </div>
        <div style="margin-top:.8rem"><label class="fl">🏷️ ${T('Suggested Tags','تاجات مقترحة')}</label>
          <div class="rbox show" id="ytTags" style="font-size:.8rem">${tags}</div>
          <button class="cp-btn" onclick="navigator.clipboard.writeText(document.getElementById('ytTags').textContent);this.textContent='✅ Copied';setTimeout(()=>this.textContent='📋 Copy Tags',1000)">📋 ${T('Copy Tags','نسخ التاجات')}</button>
        </div>
        <div style="margin-top:.6rem"><label class="fl">#️⃣ ${T('Suggested Hashtags','هاشتاجات مقترحة')}</label>
          <div class="rbox show" id="ytHash" style="font-size:.8rem">${hashtags}</div>
          <button class="cp-btn" onclick="navigator.clipboard.writeText(document.getElementById('ytHash').textContent);this.textContent='✅ Copied';setTimeout(()=>this.textContent='📋 Copy Hashtags',1000)">📋 ${T('Copy Hashtags','نسخ الهاشتاجات')}</button>
        </div>
        <div style="margin-top:.8rem"><label class="fl">🖼️ ${T('Thumbnails','صور مصغرة')}</label>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:.5rem;margin-top:.4rem">
          ${['maxresdefault','hqdefault','mqdefault','default'].map(k=>`<div><img src="https://img.youtube.com/vi/${vid}/${k}.jpg" style="width:100%;border-radius:6px;border:1px solid var(--border)"><a href="https://img.youtube.com/vi/${vid}/${k}.jpg" target="_blank" download style="display:block;text-align:center;font-size:.7rem;color:var(--accent);font-weight:700;margin-top:.3rem">⬇️ ${k}</a></div>`).join('')}
        </div></div>`;
    }).catch(()=>{
      r.innerHTML=`<div class="ua-info"><div class="ua-row"><span class="ua-label">Video ID</span><span class="ua-value">${vid}</span></div></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:.5rem;margin-top:.8rem">
          ${['maxresdefault','hqdefault','mqdefault','default'].map(k=>`<div><img src="https://img.youtube.com/vi/${vid}/${k}.jpg" style="width:100%;border-radius:6px;border:1px solid var(--border)"><a href="https://img.youtube.com/vi/${vid}/${k}.jpg" target="_blank" download style="display:block;text-align:center;font-size:.7rem;color:var(--accent);font-weight:700;margin-top:.3rem">⬇️ ${k}</a></div>`).join('')}
        </div>`;
    });
}

// ===== YT MP3 LINKS =====
function getYTMp3Links(){
  const url=document.getElementById('ytMp3U').value.trim();
  const m=url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  if(!m){document.getElementById('ytMp3R').innerHTML=`<p style="color:var(--red);font-size:.8rem">❌ ${T('Invalid URL','رابط غير صالح')}</p>`;return;}
  const vid=m[1];
  const services=[
    {name:'Y2Mate',url:`https://www.y2mate.com/youtube/${vid}`,icon:'🎵'},
    {name:'SaveFrom.net',url:`https://en.savefrom.net/1-youtube-video-downloader-228/?url=https://www.youtube.com/watch?v=${vid}`,icon:'💾'},
    {name:'YTMP3',url:`https://ytmp3.cc/en/youtube-to-mp3/?url=https://www.youtube.com/watch?v=${vid}`,icon:'🎶'},
    {name:'9Convert',url:`https://9convert.com/en/download?url=https://www.youtube.com/watch?v=${vid}`,icon:'⬇️'}
  ];
  document.getElementById('ytMp3R').innerHTML=`
    <div class="info-note">💡 ${T('Click any service below to convert and download:','اضغط على أي خدمة للتحويل والتنزيل:')}</div>
    ${services.map(s=>`<a href="${s.url}" target="_blank" rel="noopener" style="display:block;background:#fff;border:1.5px solid var(--border);border-radius:9px;padding:.8rem 1rem;margin-top:.5rem;text-decoration:none;color:var(--text);font-weight:700;font-size:.85rem;transition:all .18s" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">${s.icon} ${s.name} →</a>`).join('')}
    <div style="margin-top:.8rem"><img src="https://img.youtube.com/vi/${vid}/mqdefault.jpg" style="width:100%;border-radius:8px;border:1px solid var(--border)"></div>`;
}

// ===== YT TRENDING TAGS =====
function generateYTTags(){
  const topic=document.getElementById('ytTagInp').value.trim();
  if(!topic)return;
  const bases=[topic,topic+' tutorial',topic+' 2026',topic+' tips',topic+' how to','best '+topic,topic+' for beginners',topic+' review',topic+' guide',topic+' explained',topic+' step by step',topic+' tricks',topic+' hack',topic+' ideas',topic+' challenge',topic+' compilation',topic+' vlog',topic+' reaction',topic+' top 10',topic+' free',topic+' easy',topic+' advanced',topic+' comparison',topic+' vs',topic+' in arabic',topic+' trending',topic+' viral',topic+' shorts',topic+' latest',topic+' new'];
  const r=document.getElementById('ytTagR');
  r.textContent=bases.join(', ');
  r.classList.add('show');
  document.getElementById('ytTagCp').style.display='inline-flex';
}

// ===== PRAYER TIMES (Aladhan API) =====
async function fetchPrayer(){
  const city=document.getElementById('prayerCity').value.trim();
  const country=document.getElementById('prayerCountry').value.trim();
  const method=document.getElementById('prayerMethod').value;
  if(!city)return;
  const r=document.getElementById('prayerR');
  r.innerHTML=`<div class="loading-box"><div class="spinner"></div></div>`;
  try{
    const res=await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`);
    const data=await res.json();
    if(data.code!==200)throw new Error('City not found');
    const t=data.data.timings;
    const d=data.data.date;
    const prayers=[
      {n:T('Fajr','الفجر'),t:t.Fajr,icon:'🌙'},
      {n:T('Sunrise','الشروق'),t:t.Sunrise,icon:'🌅'},
      {n:T('Dhuhr','الظهر'),t:t.Dhuhr,icon:'☀️'},
      {n:T('Asr','العصر'),t:t.Asr,icon:'🌤️'},
      {n:T('Maghrib','المغرب'),t:t.Maghrib,icon:'🌇'},
      {n:T('Isha','العشاء'),t:t.Isha,icon:'🌙'}
    ];
    r.innerHTML=`
      <div class="prayer-card">
        <div style="text-align:center;margin-bottom:.8rem">
          <div style="font-size:.75rem;color:var(--text3)">${d.readable}</div>
          <div style="font-size:.88rem;font-weight:800;color:var(--accent)">${d.hijri.day} ${d.hijri.month.en} ${d.hijri.year} ${T('AH','هـ')}</div>
          <div style="font-size:.72rem;color:var(--text3)">${city}, ${country}</div>
        </div>
        ${prayers.map(p=>`<div class="prayer-row"><span class="prayer-name">${p.icon} ${p.n}</span><span class="prayer-time">${p.t}</span></div>`).join('')}
      </div>`;
  }catch(e){r.innerHTML=`<p style="color:var(--red);font-size:.8rem">❌ ${T('Error fetching prayer times','خطأ في جلب مواقيت الصلاة')}: ${e.message}</p>`;}
}

// ===== HIJRI DATE =====
async function convertHijri(){
  const date=document.getElementById('hijriInp').value;
  if(!date)return;
  const r=document.getElementById('hijriR');
  r.innerHTML=`<div class="loading-box"><div class="spinner"></div></div>`;
  try{
    const [y,m,d]=date.split('-');
    const res=await fetch(`https://api.aladhan.com/v1/gToH/${d}-${m}-${y}`);
    const json=await res.json();
    if(json.code!==200)throw new Error('Invalid');
    const h=json.data.hijri;
    const g=json.data.gregorian;
    r.innerHTML=`<div class="ua-info">
      <div class="ua-row"><span class="ua-label">${T('Gregorian','ميلادي')}</span><span class="ua-value">${g.date} (${g.day})</span></div>
      <div class="ua-row"><span class="ua-label">${T('Hijri','هجري')}</span><span class="ua-value">${h.date} (${h.day})</span></div>
      <div class="ua-row"><span class="ua-label">${T('Hijri Month','الشهر الهجري')}</span><span class="ua-value">${h.month.en} / ${h.month.ar}</span></div>
      <div class="ua-row"><span class="ua-label">${T('Hijri Year','السنة الهجرية')}</span><span class="ua-value">${h.year} ${T('AH','هـ')}</span></div>
      <div class="ua-row"><span class="ua-label">${T('Weekday','يوم الأسبوع')}</span><span class="ua-value">${h.weekday.en} / ${h.weekday.ar}</span></div>
    </div>`;
  }catch(e){r.innerHTML=`<p style="color:var(--red);font-size:.8rem">❌ ${T('Error converting date. Check your date and try again.','خطأ في تحويل التاريخ. تأكد من التاريخ وحاول تاني.')}</p>`;}
}

// ===== USER AGENT DETECTOR =====
function detectUA(){
  const ua=navigator.userAgent;
  const r=document.getElementById('uaR');
  const getBrowser=()=>{if(ua.includes('Firefox'))return'Firefox';if(ua.includes('Edg'))return'Edge';if(ua.includes('OPR')||ua.includes('Opera'))return'Opera';if(ua.includes('Chrome'))return'Chrome';if(ua.includes('Safari'))return'Safari';return'Unknown';};
  const getOS=()=>{if(ua.includes('Windows'))return'Windows';if(ua.includes('Mac'))return'macOS';if(ua.includes('Linux'))return'Linux';if(ua.includes('Android'))return'Android';if(ua.includes('iPhone')||ua.includes('iPad'))return'iOS';return'Unknown';};
  const getDevice=()=>{if(/Mobi|Android|iPhone|iPad/i.test(ua))return T('Mobile/Tablet','موبايل/تابلت');return T('Desktop','كمبيوتر');};
  r.innerHTML=`<div class="ua-info">
    <div class="ua-row"><span class="ua-label">${T('Browser','المتصفح')}</span><span class="ua-value">${getBrowser()}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Operating System','نظام التشغيل')}</span><span class="ua-value">${getOS()}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Device Type','نوع الجهاز')}</span><span class="ua-value">${getDevice()}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Screen','الشاشة')}</span><span class="ua-value">${screen.width}×${screen.height}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Color Depth','عمق اللون')}</span><span class="ua-value">${screen.colorDepth}-bit</span></div>
    <div class="ua-row"><span class="ua-label">${T('Language','اللغة')}</span><span class="ua-value">${navigator.language}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Platform','المنصة')}</span><span class="ua-value">${navigator.platform}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Cookies','الكوكيز')}</span><span class="ua-value">${navigator.cookieEnabled?'✅ Enabled':'❌ Disabled'}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Touch','اللمس')}</span><span class="ua-value">${'ontouchstart'in window?'✅ Yes':'❌ No'}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Online','متصل')}</span><span class="ua-value">${navigator.onLine?'✅ Yes':'❌ No'}</span></div>
  </div>
  <div style="margin-top:.8rem"><label class="fl">${T('Full User Agent:','User Agent الكامل:')}</label>
  <div class="rbox show" style="font-family:monospace;font-size:.72rem">${ua}</div></div>
  <button class="cp-btn" onclick="navigator.clipboard.writeText('${ua.replace(/'/g,"\\'")}');showOk('uaCopyOk')">📋 ${T('Copy User Agent','نسخ User Agent')}</button>
  <div class="ok-m" id="uaCopyOk">${T('✅ Copied!','✅ تم!')}</div>`;
}

// ===== RANDOM UA GENERATOR =====
function generateUA(){
  const browser=document.getElementById('uaBrowser').value;
  const os=document.getElementById('uaOS').value;
  const count=parseInt(document.getElementById('uaCount').value)||5;
  const oses={windows:['Windows NT 10.0; Win64; x64','Windows NT 11.0; Win64; x64'],mac:['Macintosh; Intel Mac OS X 10_15_7','Macintosh; Intel Mac OS X 14_0'],linux:['X11; Linux x86_64','X11; Ubuntu; Linux x86_64'],android:['Linux; Android 14; SM-S918B','Linux; Android 13; Pixel 7'],ios:['iPhone; CPU iPhone OS 17_0 like Mac OS X','iPad; CPU OS 17_0 like Mac OS X']};
  const bv={chrome:()=>{const v=Math.floor(Math.random()*20)+110;return`Chrome/${v}.0.${Math.floor(Math.random()*9999)}.${Math.floor(Math.random()*200)} Safari/537.36`;},firefox:()=>`Firefox/${Math.floor(Math.random()*20)+110}.0`,safari:()=>`Version/17.${Math.floor(Math.random()*5)} Safari/605.1.15`,edge:()=>{const v=Math.floor(Math.random()*20)+110;return`Chrome/${v}.0.0.0 Safari/537.36 Edg/${v}.0.0.0`;},opera:()=>{const v=Math.floor(Math.random()*20)+95;return`Chrome/120.0.0.0 Safari/537.36 OPR/${v}.0.0.0`;}};
  const results=[];
  for(let i=0;i<count;i++){
    const osStr=oses[os][Math.floor(Math.random()*oses[os].length)];
    results.push(`Mozilla/5.0 (${osStr}) AppleWebKit/537.36 (KHTML, like Gecko) ${bv[browser]()}`);
  }
  const r=document.getElementById('uaGenR');
  r.textContent=results.join('\n\n');
  r.classList.add('show');
  document.getElementById('uaGenCp').style.display='inline-flex';
}

// ===== WEATHER =====
async function fetchWeatherTool(){
  const city=document.getElementById('weatherCity').value.trim();
  if(!city)return;
  const r=document.getElementById('weatherR');
  r.innerHTML=`<div class="loading-box"><div class="spinner"></div></div>`;
  try{
    const res=await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
    const d=await res.json();
    const c=d.current_condition[0];
    const tempC=parseInt(c.temp_C);
    const code=parseInt(c.weatherCode);
    // Smart weather message
    let smartMsg='',smartColor='var(--green)';
    if(tempC>=40){smartMsg=T('⚠️ Extreme heat! Stay hydrated, avoid direct sunlight, and wear light clothing.','⚠️ حرارة شديدة! اشرب مية كتير وابعد عن الشمس والبس هدوم خفيفة.');smartColor='var(--red)';}
    else if(tempC>=35){smartMsg=T('🌡️ Very hot day. Drink plenty of water and limit outdoor activities.','🌡️ يوم حر جداً. اشرب مية كتير وقلل النشاط في الشارع.');smartColor='var(--orange)';}
    else if(tempC>=25&&tempC<35){smartMsg=T('☀️ Warm and pleasant! Great day to go outside. Don\'t forget sunscreen.','☀️ الجو حلو ودافي! يوم حلو للخروج. ماتنساش واقي الشمس.');smartColor='var(--green)';}
    else if(tempC>=15&&tempC<25){smartMsg=T('🌤️ Perfect weather! Enjoy your day with comfortable temperatures.','🌤️ الجو مثالي! استمتع بيومك بدرجة حرارة مريحة.');smartColor='var(--green)';}
    else if(tempC>=5&&tempC<15){smartMsg=T('🧥 Cool weather. Wear a jacket when going out.','🧥 الجو بارد شوية. البس جاكيت لو هتنزل.');smartColor='var(--blue)';}
    else{smartMsg=T('🥶 Very cold! Bundle up warm and be careful on the roads.','🥶 برد شديد! اتدفّي كويس وخلي بالك وانت ماشي.');smartColor='var(--blue)';}
    if([176,263,266,293,296,299,302,305,308,353,356,359,200,386,389].includes(code)){smartMsg=T('🌧️ Rain expected! Carry an umbrella and drive carefully. Roads may be slippery.','🌧️ متوقع مطر! خد شمسية وسوق بحذر. الطريق ممكن يكون زلق.');smartColor='var(--blue)';}
    if([227,230,323,326,329,332,335,338].includes(code)){smartMsg=T('❄️ Snow conditions! Drive very carefully and dress warmly.','❄️ ثلوج! سوق بحذر شديد والبس هدوم تقيلة.');smartColor='var(--blue)';}
    r.innerHTML=`<div class="ua-info">
      <div style="text-align:center;font-size:2.5rem;margin:.5rem 0">${getWeatherEmoji(c.weatherCode)}</div>
      <div style="text-align:center;font-size:1.3rem;font-weight:800;color:var(--accent)">${c.temp_C}°C / ${c.temp_F}°F</div>
      <div style="text-align:center;font-size:.82rem;color:var(--text3);margin-bottom:.8rem">${c.weatherDesc[0].value}</div>
      <div style="background:${smartColor==='var(--red)'?'var(--red-light)':smartColor==='var(--orange)'?'var(--orange-light)':smartColor==='var(--blue)'?'var(--blue-light)':'var(--green-light)'};border-radius:9px;padding:10px;font-size:.8rem;color:${smartColor};font-weight:600;text-align:center;margin-bottom:.8rem;line-height:1.6">${smartMsg}</div>
      <div class="ua-row"><span class="ua-label">${T('Feels Like','الإحساس')}</span><span class="ua-value">${c.FeelsLikeC}°C</span></div>
      <div class="ua-row"><span class="ua-label">${T('Humidity','الرطوبة')}</span><span class="ua-value">${c.humidity}%</span></div>
      <div class="ua-row"><span class="ua-label">${T('Wind','الرياح')}</span><span class="ua-value">${c.windspeedKmph} km/h ${c.winddir16Point}</span></div>
      <div class="ua-row"><span class="ua-label">${T('Pressure','الضغط')}</span><span class="ua-value">${c.pressure} mb</span></div>
      <div class="ua-row"><span class="ua-label">${T('Visibility','الرؤية')}</span><span class="ua-value">${c.visibility} km</span></div>
      <div class="ua-row"><span class="ua-label">${T('UV Index','مؤشر UV')}</span><span class="ua-value">${c.uvIndex}</span></div>
    </div>`;
  }catch(e){r.innerHTML=`<p style="color:var(--red);font-size:.8rem">❌ ${e.message}</p>`;}
}
function getWeatherEmoji(code){const c=parseInt(code);if(c===113)return'☀️';if(c===116)return'⛅';if(c===119||c===122)return'☁️';if([176,263,266,293,296,299,302,305,308,353,356,359].includes(c))return'🌧️';if([200,386,389].includes(c))return'⛈️';if([227,230,323,326,329,332,335,338,368,371,374,377,392,395].includes(c))return'🌨️';return'🌤️';}

// ===== QUOTES =====
async function fetchQuote(){
  const r=document.getElementById('quoteR');
  r.innerHTML=`<div class="loading-box"><div class="spinner"></div></div>`;
  try{
    if(lang==='ar'){
      // Arabic quotes
      const arQuotes=[
        {q:'العلم نور والجهل ظلام',a:'مثل عربي'},
        {q:'من جد وجد ومن زرع حصد',a:'مثل عربي'},
        {q:'الصبر مفتاح الفرج',a:'مثل عربي'},
        {q:'لا تؤجل عمل اليوم إلى الغد',a:'مثل عربي'},
        {q:'اطلبوا العلم من المهد إلى اللحد',a:'حديث شريف'},
        {q:'إذا أردت أن تطاع فاطلب المستطاع',a:'مثل عربي'},
        {q:'العقل زينة والأدب كنز',a:'مثل عربي'},
        {q:'الوقت كالسيف إن لم تقطعه قطعك',a:'مثل عربي'},
        {q:'القراءة غذاء الروح',a:'مثل عربي'},
        {q:'التعليم في الصغر كالنقش على الحجر',a:'مثل عربي'},
        {q:'كل إنسان يؤخذ منه ويُرد عليه إلا صاحب هذا القبر',a:'الإمام مالك'},
        {q:'ليس الشديد بالصُرعة إنما الشديد الذي يملك نفسه عند الغضب',a:'حديث شريف'},
        {q:'أحبب لأخيك ما تحب لنفسك',a:'حديث شريف'},
        {q:'خير الناس أنفعهم للناس',a:'حديث شريف'},
        {q:'إنما الأعمال بالنيات',a:'حديث شريف'}
      ];
      const d=arQuotes[Math.floor(Math.random()*arQuotes.length)];
      r.innerHTML=`<div style="background:#fff;border:1.5px solid var(--border);border-radius:12px;padding:1.5rem;box-shadow:var(--shadow);text-align:center;direction:rtl">
        <div style="font-size:2rem;margin-bottom:.5rem">💬</div>
        <div style="font-size:1rem;font-weight:600;color:var(--text);line-height:1.8;margin-bottom:.8rem;font-style:italic">"${d.q}"</div>
        <div style="font-size:.82rem;color:var(--accent);font-weight:700">— ${d.a}</div>
      </div>
      <button class="btn-s" onclick="fetchQuote()" style="margin-top:.7rem">🔄 اقتباس آخر</button>`;
    }else{
      const res=await fetch('https://dummyjson.com/quotes/random');
      const d=await res.json();
      r.innerHTML=`<div style="background:#fff;border:1.5px solid var(--border);border-radius:12px;padding:1.5rem;box-shadow:var(--shadow);text-align:center">
        <div style="font-size:2rem;margin-bottom:.5rem">💬</div>
        <div style="font-size:1rem;font-weight:600;color:var(--text);line-height:1.8;margin-bottom:.8rem;font-style:italic">"${d.quote}"</div>
        <div style="font-size:.82rem;color:var(--accent);font-weight:700">— ${d.author}</div>
      </div>
      <button class="btn-s" onclick="fetchQuote()" style="margin-top:.7rem">🔄 Another Quote</button>`;
    }
  }catch(e){r.innerHTML=`<p style="color:var(--red);font-size:.8rem">❌ ${e.message}</p>`;}
}

// ===== CURRENCY =====
async function convertCurrency(){
  const amt=parseFloat(document.getElementById('currAmt').value)||0;
  const from=document.getElementById('currFrom').value;
  const to=document.getElementById('currTo').value;
  const r=document.getElementById('currR');
  r.innerHTML=`<div class="loading-box"><div class="spinner"></div></div>`;
  try{
    const res=await fetch(`https://api.exchangerate-api.com/v4/latest/${from}`);
    const d=await res.json();
    const rate=d.rates[to];
    const result=(amt*rate).toFixed(4);
    r.innerHTML=`<div class="ua-info">
      <div style="text-align:center;padding:.8rem 0">
        <div style="font-size:1.5rem;font-weight:800;color:var(--accent)">${amt} ${from} = ${result} ${to}</div>
        <div style="font-size:.78rem;color:var(--text3);margin-top:.3rem">1 ${from} = ${rate.toFixed(6)} ${to}</div>
      </div>
    </div>`;
  }catch(e){r.innerHTML=`<p style="color:var(--red);font-size:.8rem">❌ ${e.message}</p>`;}
}

// ===== NASA APOD =====
async function fetchNASA(){
  const r=document.getElementById('nasaR');
  r.innerHTML=`<div class="loading-box"><div class="spinner"></div></div>`;
  try{
    const res=await fetch('https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY');
    const d=await res.json();
    r.innerHTML=`
      <div style="border-radius:12px;overflow:hidden;border:1.5px solid var(--border);box-shadow:var(--shadow)">
        ${d.media_type==='image'?`<img src="${d.url}" style="width:100%;display:block">`:`<iframe src="${d.url}" style="width:100%;height:400px;border:none"></iframe>`}
        <div style="padding:1rem">
          <div style="font-size:.95rem;font-weight:800;margin-bottom:.3rem">${d.title}</div>
          <div style="font-size:.72rem;color:var(--text3);margin-bottom:.5rem">${d.date}</div>
          <div style="font-size:.8rem;color:var(--text2);line-height:1.7">${d.explanation?.substring(0,300)}...</div>
        </div>
      </div>`;
  }catch(e){r.innerHTML=`<p style="color:var(--red);font-size:.8rem">❌ ${e.message}</p>`;}
}

// ===== ROBOHASH =====
function genRobo(){
  const text=document.getElementById('roboInp').value.trim()||'ToolBox';
  const set=document.getElementById('roboSet').value;
  const r=document.getElementById('roboR');
  const url=`https://robohash.org/${encodeURIComponent(text)}?set=${set}&size=300x300`;
  r.innerHTML=`<img src="${url}" style="width:200px;height:200px;border-radius:16px;border:2px solid var(--border);box-shadow:var(--shadow-lg)" alt="Avatar">
    <br><a href="${url}" download="robot_avatar.png" style="display:inline-flex;align-items:center;gap:.3rem;margin-top:.8rem;background:var(--accent-light);color:var(--accent);border:1.5px solid var(--accent-mid);padding:5px 13px;border-radius:7px;font-size:.74rem;font-weight:700;text-decoration:none">⬇️ ${T('Download','تنزيل')}</a>`;
}

// ===== RANDOM IMAGE (Unsplash) =====
function fetchRandomImg(){
  const cat=document.getElementById('unsplashCat').value;
  const r=document.getElementById('unsplashR');
  const w=800,h=600;
  const url=cat?`https://source.unsplash.com/${w}x${h}/?${cat}&t=${Date.now()}`:`https://picsum.photos/${w}/${h}?random=${Date.now()}`;
  r.innerHTML=`<div class="loading-box"><div class="spinner"></div></div>`;
  const img=new Image();
  img.onload=()=>{r.innerHTML=`<img src="${img.src}" style="width:100%;border-radius:12px;border:1.5px solid var(--border);box-shadow:var(--shadow-lg)"><br>
    <a href="${img.src}" download="wallpaper.jpg" target="_blank" style="display:inline-flex;align-items:center;gap:.3rem;margin-top:.8rem;background:var(--accent-light);color:var(--accent);border:1.5px solid var(--accent-mid);padding:5px 13px;border-radius:7px;font-size:.74rem;font-weight:700;text-decoration:none">⬇️ ${T('Download','تنزيل')}</a>
    <button class="btn-s" onclick="fetchRandomImg()" style="margin-top:.5rem">🔄 ${T('Another','صورة أخرى')}</button>`;};
  img.onerror=()=>{r.innerHTML=`<p style="color:var(--red);font-size:.8rem">❌ Failed to load</p>`;};
  img.src=url;
}

// ===== JSON PLACEHOLDER =====
async function fetchJP(){
  const type=document.getElementById('jpType').value;
  const limit=parseInt(document.getElementById('jpLimit').value)||5;
  const r=document.getElementById('jpR');
  r.textContent='Loading...';r.classList.add('show');
  try{
    const res=await fetch(`https://jsonplaceholder.typicode.com/${type}?_limit=${limit}`);
    const data=await res.json();
    r.textContent=JSON.stringify(data,null,2);
    document.getElementById('jpCp').style.display='inline-flex';
  }catch(e){r.textContent='❌ '+e.message;}
}

// ===== IP INFO =====
async function fetchIPInfo(){
  const r=document.getElementById('ipR');
  r.innerHTML=`<div class="loading-box"><div class="spinner"></div></div>`;
  try{
    const res=await fetch('https://ipapi.co/json/');
    const d=await res.json();
    r.innerHTML=`<div class="ua-info">
      <div class="ua-row"><span class="ua-label">IP</span><span class="ua-value">${d.ip}</span></div>
      <div class="ua-row"><span class="ua-label">${T('City','المدينة')}</span><span class="ua-value">${d.city}</span></div>
      <div class="ua-row"><span class="ua-label">${T('Region','المنطقة')}</span><span class="ua-value">${d.region}</span></div>
      <div class="ua-row"><span class="ua-label">${T('Country','الدولة')}</span><span class="ua-value">${d.country_name} ${d.country_code_iso3}</span></div>
      <div class="ua-row"><span class="ua-label">ISP</span><span class="ua-value">${d.org}</span></div>
      <div class="ua-row"><span class="ua-label">${T('Timezone','التوقيت')}</span><span class="ua-value">${d.timezone}</span></div>
      <div class="ua-row"><span class="ua-label">${T('Coordinates','الإحداثيات')}</span><span class="ua-value">${d.latitude}, ${d.longitude}</span></div>
    </div>`;
  }catch(e){r.innerHTML=`<p style="color:var(--red);font-size:.8rem">❌ ${e.message}</p>`;}
}

// ============================================================
// ===== FILE CONVERTER (MConverter API) =====
// ============================================================
const CLOUDCONVERT_KEY='eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiIxIiwianRpIjoiNzFlMDhhZmQ5OTEyMGVkY2YwZGQwMjMwNGY1OTA2YmMxOGVjNTlmMzdmY2MwYjE3MzgwMWZkOGRkOWMyOTZlMmEyMzA2NmMyMzA0NGFhYzMiLCJpYXQiOjE3NzQ5OTQ1NTcuMTUyOTk0LCJuYmYiOjE3NzQ5OTQ1NTcuMTUyOTk1LCJleHAiOjQ5MzA2NjgxNTcuMTQ3ODksInN1YiI6Ijc0OTM4NjMyIiwic2NvcGVzIjpbInVzZXIucmVhZCIsInRhc2sucmVhZCIsInRhc2sud3JpdGUiLCJ3ZWJob29rLndyaXRlIiwid2ViaG9vay5yZWFkIl19.bf-cmK5roFrDAKbAg3cr-L_kJb89P5bE07tVRRQ3UXB4eM5uY-1S_Xq0pPFOeqHtSwIffnyIn9GLREoYOnrlAkI9hybh5gWkokUIGMfS0Vmlvbg0jywopIEW9dIKJ4UYg_SszacR2jwjYoax812jMIiUJ2acdS13VoGNuq5bUyy1lfmNg7tKHnuElL0v9pG8TAb2rY5K_IyUGZSqM21PtVHNRMfdvxSaft_VCKlAGfgGiO16ckJdp8tT0mebNi0yDN66uCxtB6IyPxubvm7AurIvbVw6PwhmL9YWlLOmXOpyjQGpjt7MhnJylBFUnsigXNvdkSXpuCQoBlNTZVH7ff_fBQN--CotOYvWZEZop5N-s0X-PSsbJSQj4Ah8CweiAYxqBCLIzHNZrYMUPM7HspYR4tkxuABS6kHkdimTqfioX-4Z0Ej6zIXMv4UYPsYsFabTFyNT1Fq8PoJuSGh6V8gV8mzArhCE6b2Hv9b9TrCicNej_Qlw2jDJ6SBZxIwKpJhtyfAL5gaYU24fJN3nUl_OOvY2txvfon2chJRfS9pOIsCaFLe6a5OkJGK-cIHAWuKIyCUOnsx8QzjC8FPh3vzarCekZMROqU9laOvSYIxb6HxObsBKwwdU0_9a1zoE-zZjZhSMRkbXgB5zNeovH9CvG3l_v2mkwT2T62JVfAs'; // ← ضع مفتاحك هنا
// ===== FILE CONVERTER — Dynamic formats from CloudConvert API =====
// Fallback static list (لو الـ API ما اشتغلش)
const CONV_CATS_FALLBACK={
  'Document':['pdf','doc','docx','odt','rtf','txt','html','md','epub','csv','xlsx','xls','pptx','ppt','pages','numbers','key','latex','djvu'],
  'Image':['jpg','jpeg','png','gif','webp','bmp','svg','ico','tiff','avif','heic','jxl','psd','ai','eps','raw','cr2','nef','arw'],
  'Video':['mp4','avi','mkv','mov','wmv','webm','flv','3gp','m4v','mpeg','mpg','ts','mts','vob','ogv','rm','rmvb'],
  'Audio':['mp3','wav','aac','flac','ogg','wma','m4a','ac3','aiff','opus','amr','ape','dts','ra','mid','midi'],
  'Archive':['zip','rar','7z','tar','gz','bz2','iso','xz','lz','cab','ace'],
  'E-book':['epub','mobi','azw','azw3','fb2','pdf','lit','pdb','lrf','cbz','cbr'],
  'Spreadsheet':['xlsx','xls','csv','ods','numbers','tsv'],
  'Presentation':['pptx','ppt','odp','key','pdf']
};
// Cat icons
const CAT_ICONS={'Document':'📄','Image':'🖼️','Video':'🎬','Audio':'🎵','Archive':'🗜️','E-book':'📚','Spreadsheet':'📊','Presentation':'📽️'};

let convSelectedCat='Document', convSelectedFmt='', convFile=null;
let convDynamicFormats={}; // بيتملى من API

function initConverter(){
  convDynamicFormats={};
  renderConvCats();
}

function fetchFormatsForFile(inputExt){
  if(!inputExt||!CLOUDCONVERT_KEY||CLOUDCONVERT_KEY==='YOUR_CLOUDCONVERT_API_KEY_HERE') return;
  fetch('https://api.cloudconvert.com/v2/convert/formats?filter[input_format]='+inputExt,{
    headers:{'Authorization':'Bearer '+CLOUDCONVERT_KEY}
  })
  .then(function(r){return r.json();})
  .then(function(data){
    if(!data.data||!data.data.length) return;
    var validOutputs=new Set(data.data.map(function(item){return item.output_format;}));
    var filtered={};
    Object.keys(CONV_CATS_FALLBACK).forEach(function(cat){
      var fmts=(CONV_CATS_FALLBACK[cat]||[]).filter(function(f){return validOutputs.has(f);});
      if(fmts.length) filtered[cat]=fmts;
    });
    if(Object.keys(filtered).length){convDynamicFormats=filtered;renderConvCats();renderConvFormats();}
  })
  .catch(function(){});
}

function renderConvCats(){
  var cats=document.getElementById('convCats');
  if(!cats) return;
  var available=Object.keys(convDynamicFormats).length?convDynamicFormats:CONV_CATS_FALLBACK;
  cats.innerHTML=Object.keys(available).map(function(c){
    var icon=CAT_ICONS[c]||'📁';
    return '<button class="conv-cat-btn'+(c===convSelectedCat?' active':'')+'" onclick="selectConvCat(\''+c+'\',this)">'+icon+' '+c+'</button>';
  }).join('');
  renderConvFormats();
}

function selectConvCat(cat,btn){
  convSelectedCat=cat;
  convSelectedFmt='';
  document.querySelectorAll('#convCats .conv-cat-btn').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  renderConvFormats();
  document.getElementById('convBtn').style.display='none';
}
function renderConvFormats(){
  var available=Object.keys(convDynamicFormats).length?convDynamicFormats:CONV_CATS_FALLBACK;
  var fmts=available[convSelectedCat]||[];
  var inputExt=convFile?convFile.name.split('.').pop().toLowerCase():'';
  document.getElementById('convTargetFmts').innerHTML=fmts
    .filter(function(f){return f!==inputExt;})
    .map(function(f){
      return '<div class="conv-fmt'+(f===convSelectedFmt?' active':'')+'" onclick="selectConvFmt(\''+f+'\',this)">'+f.toUpperCase()+'</div>';
    }).join('');
}
function handleConvFile(){
  convFile=document.getElementById('convFileInp').files[0];
  if(!convFile)return;
  document.getElementById('convFileBar').classList.add('show');
  document.getElementById('convFileName').textContent=convFile.name;
  document.getElementById('convFileSize').textContent=fmtB(convFile.size);

  renderConvFormats();
  if(convSelectedFmt)document.getElementById('convBtn').style.display='block';
}
function selectConvFmt(fmt, el){
  convSelectedFmt = fmt;
  document.querySelectorAll('.conv-fmt').forEach(function(b){ b.classList.remove('active'); });
  if(el) el.classList.add('active');
  var btn = document.getElementById('convBtn');
  if(btn) btn.style.display = 'block';
}
async function startConversion(){
  if(!convFile||!convSelectedFmt)return;
  const prog=document.getElementById('convProg');
  const fill=document.getElementById('convProgFill');
  const label=document.getElementById('convProgLbl');
  const result=document.getElementById('convResult');
  prog.style.display='block';
  result.style.display='none';
  document.getElementById('convBtn').style.display='none';

  // Step 1: Upload file
  label.textContent=T('Uploading file...','جاري رفع الملف...');
  fill.style.width='10%';

  try{
    // Create job on CloudConvert
    const jobRes=await fetch('https://api.cloudconvert.com/v2/jobs',{
      method:'POST',
      headers:{
        'Authorization':'Bearer '+CLOUDCONVERT_KEY,
        'Content-Type':'application/json'
      },
      body:JSON.stringify({
        tasks:{
          'upload-file':{operation:'import/upload'},
          'convert-file':{
            operation:'convert',
            input:'upload-file',
            output_format:convSelectedFmt.toLowerCase()
          },
          'export-file':{
            operation:'export/url',
            input:'convert-file'
          }
        }
      })
    });

    if(!jobRes.ok){
      const err=await jobRes.json().catch(()=>({}));
      throw new Error(err.message||'Job creation failed ('+jobRes.status+')');
    }

    const job=await jobRes.json();
    fill.style.width='25%';

    // Find upload task
    const uploadTask=job.data.tasks.find(t=>t.name==='upload-file');
    if(!uploadTask)throw new Error('Upload task not found');

    // Step 2: Upload the actual file
    label.textContent=T('Uploading file...','جاري رفع الملف...');
    const uploadForm=new FormData();
    Object.entries(uploadTask.result.form.parameters).forEach(([k,v])=>uploadForm.append(k,v));
    uploadForm.append('file',convFile);

    const uploadRes=await fetch(uploadTask.result.form.url,{
      method:'POST',
      body:uploadForm
    });
    if(!uploadRes.ok)throw new Error('Upload failed ('+uploadRes.status+')');

    fill.style.width='50%';
    label.textContent=T('Converting...','جاري التحويل...');

    // Step 3: Poll job until done
    const jobId=job.data.id;
    let exportTask=null;
    for(let i=0;i<30;i++){
      await new Promise(r=>setTimeout(r,2000));
      const pollRes=await fetch('https://api.cloudconvert.com/v2/jobs/'+jobId,{
        headers:{'Authorization':'Bearer '+CLOUDCONVERT_KEY}
      });
      const pollData=await pollRes.json();
      const tasks=pollData.data.tasks;
      const failed=tasks.find(t=>t.status==='error');
      if(failed)throw new Error(failed.message||'Conversion failed');
      exportTask=tasks.find(t=>t.name==='export-file'&&t.status==='finished');
      if(exportTask)break;
      fill.style.width=Math.min(50+i*2,88)+'%';
    }

    if(!exportTask)throw new Error(T('Conversion timed out. Please try again.','انتهت المهلة. حاول مجدداً.'));

    // Step 4: Download
    fill.style.width='100%';
    label.textContent=T('Done! Downloading...','تم! جاري التنزيل...');
    const fileUrl=exportTask.result.files[0].url;
    const a=document.createElement('a');
    a.href=fileUrl;
    a.download=convFile.name.replace(/\.[^.]+$/,'')+'.'+convSelectedFmt.toLowerCase();
    a.target='_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setTimeout(()=>{
      prog.style.display='none';
      result.style.display='block';
      result.className='success-note';
      result.innerHTML=`✅ ${T('Conversion complete! File downloaded.','اكتمل التحويل! تم تنزيل الملف.')}`;
      document.getElementById('convBtn').style.display='block';
    },800);

  }catch(e){
    prog.style.display='none';
    document.getElementById('convBtn').style.display='block';
    result.style.display='block';
    result.className='info-note';
    result.innerHTML=`❌ ${T('Error:','خطأ:')} ${e.message}`;
  }
}

// ============================================================
// ===== GLOBAL RADIO =====
// ============================================================
let radioLoaded=false,radioStations=[],currentRadioCountry='',radioPlayer=null;
const RADIO_COUNTRIES=[
  {code:'DZ',name:'Algeria',ar:'الجزائر',flag:'🇩🇿'},
  {code:'AU',name:'Australia',ar:'أستراليا',flag:'🇦🇺'},
  {code:'BH',name:'Bahrain',ar:'البحرين',flag:'🇧🇭'},
  {code:'BR',name:'Brazil',ar:'البرازيل',flag:'🇧🇷'},
  {code:'CA',name:'Canada',ar:'كندا',flag:'🇨🇦'},
  {code:'EG',name:'Egypt',ar:'مصر',flag:'🇪🇬'},
  {code:'FR',name:'France',ar:'فرنسا',flag:'🇫🇷'},
  {code:'DE',name:'Germany',ar:'ألمانيا',flag:'🇩🇪'},
  {code:'IN',name:'India',ar:'الهند',flag:'🇮🇳'},
  {code:'IQ',name:'Iraq',ar:'العراق',flag:'🇮🇶'},
  {code:'IT',name:'Italy',ar:'إيطاليا',flag:'🇮🇹'},
  {code:'JP',name:'Japan',ar:'اليابان',flag:'🇯🇵'},
  {code:'JO',name:'Jordan',ar:'الأردن',flag:'🇯🇴'},
  {code:'KR',name:'South Korea',ar:'كوريا',flag:'🇰🇷'},
  {code:'KW',name:'Kuwait',ar:'الكويت',flag:'🇰🇼'},
  {code:'LB',name:'Lebanon',ar:'لبنان',flag:'🇱🇧'},
  {code:'MY',name:'Malaysia',ar:'ماليزيا',flag:'🇲🇾'},
  {code:'MA',name:'Morocco',ar:'المغرب',flag:'🇲🇦'},
  {code:'MX',name:'Mexico',ar:'المكسيك',flag:'🇲🇽'},
  {code:'OM',name:'Oman',ar:'عمان',flag:'🇴🇲'},
  {code:'PK',name:'Pakistan',ar:'باكستان',flag:'🇵🇰'},
  {code:'PS',name:'Palestine',ar:'فلسطين',flag:'🇵🇸'},
  {code:'QA',name:'Qatar',ar:'قطر',flag:'🇶🇦'},
  {code:'RU',name:'Russia',ar:'روسيا',flag:'🇷🇺'},
  {code:'SA',name:'Saudi Arabia',ar:'السعودية',flag:'🇸🇦'},
  {code:'ES',name:'Spain',ar:'إسبانيا',flag:'🇪🇸'},
  {code:'SD',name:'Sudan',ar:'السودان',flag:'🇸🇩'},
  {code:'SY',name:'Syria',ar:'سوريا',flag:'🇸🇾'},
  {code:'TN',name:'Tunisia',ar:'تونس',flag:'🇹🇳'},
  {code:'TR',name:'Turkey',ar:'تركيا',flag:'🇹🇷'},
  {code:'AE',name:'UAE',ar:'الإمارات',flag:'🇦🇪'},
  {code:'GB',name:'United Kingdom',ar:'بريطانيا',flag:'🇬🇧'},
  {code:'US',name:'United States',ar:'أمريكا',flag:'🇺🇸'},
  {code:'YE',name:'Yemen',ar:'اليمن',flag:'🇾🇪'}
].sort((a,b)=>a.name.localeCompare(b.name));

function loadRadioCountries(){
  radioLoaded=true;
  const g=document.getElementById('radioCountries');
  const sorted=[...RADIO_COUNTRIES].sort((a,b)=>lang==='ar'?a.ar.localeCompare(b.ar,'ar'):a.name.localeCompare(b.name));
  g.innerHTML=sorted.map(c=>`<button class="country-btn" onclick="loadRadioByCountry('${c.code}',this)">${c.flag} ${lang==='ar'?c.ar:c.name}</button>`).join('');
  loadRadioByCountry('EG',null);
  // Highlight Egypt
  g.querySelectorAll('.country-btn').forEach(b=>{if(b.textContent.includes('Egypt')||b.textContent.includes('مصر'))b.classList.add('active');});
}
async function loadRadioByCountry(code,btn){
  currentRadioCountry=code;
  document.querySelectorAll('.country-btn').forEach(b=>b.classList.remove('active'));
  if(btn)btn.classList.add('active');
  const g=document.getElementById('radioGrid');
  g.innerHTML=`<div class="loading-box"><div class="spinner"></div><br>Loading...</div>`;
  try{
    const res=await fetch(`https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/${code}?limit=50&order=votes&reverse=true`);
    radioStations=await res.json();
    renderRadioStations(radioStations);
  }catch(e){g.innerHTML=`<p style="color:var(--red)">❌ ${e.message}</p>`;}
}
function renderRadioStations(stations){
  const g=document.getElementById('radioGrid');
  if(!stations.length){g.innerHTML=`<div class="conv-status">${T('No stations found','لا توجد محطات')}</div>`;return;}
  g.innerHTML=stations.filter(s=>s.url_resolved).slice(0,50).map(s=>{
    // Clean station name - remove country codes like "IN - ", "UK - ", etc.
    let cleanName=s.name.replace(/^[A-Z]{2,3}\s*[-–—]\s*/,'').replace(/^\([A-Z]{2}\)\s*/,'').trim();
    if(!cleanName)cleanName=s.name;
    cleanName=cleanName.substring(0,45);
    const safeName=cleanName.replace(/'/g,"\\'").replace(/"/g,'&quot;');
    const safeUrl=s.url_resolved.replace(/'/g,"\\'");
    return `<div class="radio-card" id="rc-${s.stationuuid}">
      <div class="radio-name">${cleanName}</div>
      <div class="radio-tags">${s.tags?.split(',').slice(0,3).join(', ')||s.language||''}</div>
      <div class="radio-ctrl">
        <button class="radio-play" onclick="playRadio('${safeUrl}','${safeName}','${s.stationuuid}')">▶</button>
        <span style="font-size:.7rem;color:var(--text3)">${s.codec||''} ${s.bitrate?s.bitrate+'kbps':''}</span>
      </div>
    </div>`;
  }).join('');
}
function playRadio(url,name,uuid){
  playGlobalRadio(url,name,'');
  document.querySelectorAll('.radio-card').forEach(function(c){c.classList.remove('playing');});
  var card=document.getElementById('rc-'+uuid);
  if(card)card.classList.add('playing');
}
function stopRadio(){ stopGlobalRadio(); }
function filterRadio(){
  const q=document.getElementById('radioSearch').value.toLowerCase();
  const filtered=radioStations.filter(s=>s.name.toLowerCase().includes(q)||s.tags?.toLowerCase().includes(q));
  renderRadioStations(filtered);
}

// ============================================================
// ===== GAMEMONETIZE GAMES =====
// ============================================================

let gmGames = [];
let gmPage = 1;
let gmLoading = false;
let gmCurrentCategory = '';
let gmSearchTerm = '';

const GM_CATEGORIES = [
  'All','Action','Adventure','Puzzle','Racing','Sports',
  'Shooting','Girls','Casual','IO','Multiplayer',
  'Hypercasual','Clicker','Strategy','Quiz','Educational'
];

async function fetchGMGames(reset) {
  if (gmLoading) return;
  if (reset) { gmGames = []; gmPage = 1; }
  gmLoading = true;

  const grid = document.getElementById('gamesGrid');
  const loadMoreBtn = document.getElementById('gmLoadMore');

  if (reset) {
    grid.style.display = 'block';
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem 1rem"><div class="spinner" style="margin:0 auto 1rem"></div><p style="color:var(--text3)">Loading games...</p></div>';
  }

  // Build direct GameMonetize URL — format=0 returns JSON, direct fetch works (CORS allowed)
  var url = 'https://gamemonetize.com/feed.php?format=0&num=50&page=' + gmPage;
  if (gmCurrentCategory) url += '&category=' + encodeURIComponent(gmCurrentCategory);
  if (gmSearchTerm)      url += '&name='     + encodeURIComponent(gmSearchTerm);

  var data = null;
  try {
    var r = await fetch(url);
    if (r.ok) data = await r.json();
  } catch(e2) { data = null; }

  if (Array.isArray(data) && data.length > 0) {
    gmGames = reset ? data : gmGames.concat(data);
    gmPage++;
    renderGMGrid();
    if (loadMoreBtn) loadMoreBtn.style.display = data.length >= 50 ? 'block' : 'none';
  } else {
    if (reset) grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text3);padding:2rem">⚠️ Could not load games. Please check your internet and refresh.</p>';
    if (loadMoreBtn) loadMoreBtn.style.display = 'none';
  }

  gmLoading = false;
}

function renderGMGrid() {
  const grid = document.getElementById('gamesGrid');
  grid.style.display = 'grid';
  grid.innerHTML = gmGames.map(function(game, i) {
    var thumb = game.thumb || '';
    var title = (game.title || 'Game').replace(/"/g, '&quot;');
    var cat   = game.category || '';
    var desc  = (game.description || '').replace(/"/g, '&quot;');
    return '<div class="game-card gm-card" onclick="startGMGame(' + i + ')" style="padding:0;overflow:hidden;cursor:pointer;border-radius:12px">'
      + '<div style="position:relative;aspect-ratio:4/3;overflow:hidden;background:#1a1a2e">'
      +   '<img src="' + thumb + '" alt="' + title + '" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.innerHTML=\'<div style=&quot;width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:2.5rem&quot;>🎮</div>\'">'
      +   (cat ? '<div style="position:absolute;top:6px;right:6px;background:rgba(0,0,0,.65);color:#fff;font-size:.6rem;padding:2px 7px;border-radius:10px;font-weight:600">' + cat + '</div>' : '')
      + '</div>'
      + '<div style="padding:.5rem .65rem .65rem">'
      +   '<div style="font-weight:700;font-size:.78rem;line-height:1.2;margin-bottom:.2rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + title + '</div>'
      +   '<div style="font-size:.67rem;color:var(--text3);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">' + (game.description || '') + '</div>'
      + '</div>'
      + '</div>';
  }).join('');
}

function startGMGame(idx) {
  var game = gmGames[idx];
  if (!game) return;

  var isMobile = window.innerWidth < 768;

  if (isMobile) {
    // Mobile: fullscreen overlay covering the entire screen
    var overlay = document.createElement('div');
    overlay.id = 'gmOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;flex-direction:column';
    overlay.innerHTML =
      '<div style="display:flex;align-items:center;gap:.6rem;padding:.4rem .6rem;background:#111;flex-shrink:0">'
    +   '<button onclick="closeGMOverlay()" style="background:#333;color:#fff;border:none;border-radius:8px;padding:.35rem .8rem;font-size:.85rem;cursor:pointer;font-weight:700">✕ Close</button>'
    +   '<span style="color:#fff;font-size:.78rem;font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">' + (game.title || '') + '</span>'
    + '</div>'
    + '<iframe src="' + game.url + '" style="flex:1;width:100%;border:none" scrolling="no" allowfullscreen mozallowfullscreen webkit-allowfullscreen allow="fullscreen *; autoplay"></iframe>';
    document.body.appendChild(overlay);
    // Lock scroll on body
    document.body.style.overflow = 'hidden';
    return;
  }

  // Desktop: existing behavior inside page
  var grid      = document.getElementById('gamesGrid');
  var area      = document.getElementById('gameArea');
  var loadMore  = document.getElementById('gmLoadMore');
  var cats      = document.getElementById('gmCatBar');
  var search    = document.getElementById('gmSearchBar');
  var hsPanel   = document.getElementById('mainHsPanel');

  grid.style.display = 'none';
  if (loadMore) loadMore.style.display = 'none';
  if (cats)     cats.style.display     = 'none';
  if (search)   search.style.display   = 'none';
  if (hsPanel)  hsPanel.style.display  = 'none';
  area.style.display = 'block';

  var w  = game.width  || '800';
  var h  = game.height || '600';
  var ar = w + '/' + h;

  area.innerHTML = ''
    + '<button class="back-btn" onclick="backToGMGames()" style="margin-bottom:1rem">← Back to Games</button>'
    + '<div style="text-align:center">'
    +   '<h3 style="margin-bottom:.6rem;font-size:1rem">' + (game.title || '') + '</h3>'
    +   '<div style="position:relative;width:100%;max-width:860px;margin:0 auto;aspect-ratio:' + ar + ';background:#000;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.3)">'
    +     '<iframe src="' + game.url + '" width="100%" height="100%" style="border:none;position:absolute;inset:0;width:100%;height:100%" scrolling="no" allowfullscreen mozallowfullscreen webkit-allowfullscreen allow="fullscreen *; autoplay"></iframe>'
    +   '</div>'
    +   (game.description ? '<p style="font-size:.75rem;color:var(--text3);margin-top:.7rem;max-width:700px;margin-left:auto;margin-right:auto">' + game.description + '</p>' : '')
    + '</div>';
}

function closeGMOverlay() {
  var overlay = document.getElementById('gmOverlay');
  if (overlay) overlay.remove();
  document.body.style.overflow = '';
}

function backToGMGames() {
  var grid     = document.getElementById('gamesGrid');
  var area     = document.getElementById('gameArea');
  var loadMore = document.getElementById('gmLoadMore');
  var cats     = document.getElementById('gmCatBar');
  var search   = document.getElementById('gmSearchBar');

  area.style.display  = 'none';
  grid.style.display  = 'grid';
  if (gmPage > 2 && gmGames.length >= 50 && loadMore) loadMore.style.display = 'block';
  if (cats)   cats.style.display   = '';
  if (search) search.style.display = '';
}

async function renderGames() {
  // Hide legacy high-scores panel (not relevant for GameMonetize)
  var hsPanel = document.getElementById('mainHsPanel');
  if (hsPanel) hsPanel.style.display = 'none';

  var area = document.getElementById('gameArea');
  area.style.display = 'none';

  var grid       = document.getElementById('gamesGrid');
  var gridParent = grid.parentElement;

  // ---- Search bar ----
  if (!document.getElementById('gmSearchBar')) {
    var searchBar = document.createElement('div');
    searchBar.id = 'gmSearchBar';
    searchBar.style.cssText = 'padding:.4rem 0 .2rem;display:flex;gap:.5rem;margin-bottom:.4rem';
    searchBar.innerHTML = '<input type="text" id="gmSearchInput" placeholder="🔍 Search games..." '
      + 'style="flex:1;padding:.48rem .85rem;border:1.5px solid var(--border);border-radius:9px;font-size:.82rem;background:var(--bg);color:var(--text);outline:none;font-family:var(--font)" '
      + 'oninput="gmSearch(this.value)">';
    gridParent.insertBefore(searchBar, grid);
  }

  // ---- Category bar ----
  if (!document.getElementById('gmCatBar')) {
    var catBar = document.createElement('div');
    catBar.id = 'gmCatBar';
    catBar.style.cssText = 'display:flex;gap:.35rem;flex-wrap:wrap;margin-bottom:.85rem';
    catBar.innerHTML = GM_CATEGORIES.map(function(cat) {
      var isAll = (cat === 'All');
      return '<button onclick="gmSetCategory(\'' + cat + '\')" data-cat="' + cat + '" class="gm-cat-btn" '
        + 'style="padding:.25rem .75rem;border-radius:20px;border:1.5px solid var(--border);'
        + 'background:' + (isAll ? 'var(--accent)' : 'var(--bg)') + ';'
        + 'color:'       + (isAll ? '#fff'         : 'var(--text)') + ';'
        + 'font-size:.72rem;cursor:pointer;font-weight:600;transition:.15s">' + cat + '</button>';
    }).join('');
    gridParent.insertBefore(catBar, grid);
  }

  // ---- Load-more button ----
  if (!document.getElementById('gmLoadMore')) {
    var btn = document.createElement('button');
    btn.id        = 'gmLoadMore';
    btn.className = 'btn-s';
    btn.style.cssText = 'display:none;margin:1.2rem auto 0;max-width:220px;width:100%';
    btn.textContent   = '⬇ Load More Games';
    btn.onclick = function() { fetchGMGames(false); };
    gridParent.appendChild(btn);
  }

  // Fetch only on first visit
  if (gmGames.length === 0) {
    await fetchGMGames(true);
  } else {
    var loadMore = document.getElementById('gmLoadMore');
    if (loadMore && gmGames.length >= 50) loadMore.style.display = 'block';
    renderGMGrid();
  }
}

var gmSearchTimeout;
function gmSearch(val) {
  gmSearchTerm = val.trim();
  clearTimeout(gmSearchTimeout);
  gmSearchTimeout = setTimeout(function() { fetchGMGames(true); }, 500);
}

function gmSetCategory(cat) {
  gmCurrentCategory = (cat === 'All') ? '' : cat;
  document.querySelectorAll('.gm-cat-btn').forEach(function(btn) {
    var active = (btn.dataset.cat === cat);
    btn.style.background = active ? 'var(--accent)' : 'var(--bg)';
    btn.style.color      = active ? '#fff'          : 'var(--text)';
  });
  fetchGMGames(true);
}

// ============================================================
// ===== WALLPAPERS (Picsum) =====
// ============================================================
let wallLoaded=false,wallPage=1,wallCat='',wallMode='desktop';
function initWallpapers(){
  wallLoaded=true;wallPage=1;
  document.getElementById('wallCats').innerHTML=
    `<button class="conv-cat-btn active" onclick="setWallMode('desktop',this)">🖥️ ${T('Desktop','سطح المكتب')}</button>
     <button class="conv-cat-btn" onclick="setWallMode('mobile',this)">📱 ${T('Mobile','موبايل')}</button>`;
  loadWallpapers();
}
function setWallMode(mode,btn){wallMode=mode;wallPage=1;document.querySelectorAll('#wallCats .conv-cat-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');loadWallpapers();}
function loadWallpapers(){
  const g=document.getElementById('wallGrid');
  const w=wallMode==='desktop'?1920:1080;
  const h=wallMode==='desktop'?1080:1920;
  const items=[];
  for(let i=0;i<12;i++){
    const seed=wallCat?wallCat.charCodeAt(0)*10+i+(wallPage-1)*12:(wallPage-1)*12+i+10;
    items.push({id:seed,url:`https://picsum.photos/seed/${wallCat||'wall'}${seed}/${w}/${h}`,thumb:`https://picsum.photos/seed/${wallCat||'wall'}${seed}/400/${wallMode==='desktop'?250:500}`});
  }
  g.innerHTML=items.map(wp=>`
    <div class="wall-card" style="aspect-ratio:${wallMode==='desktop'?'16/10':'9/16'}">
      <img src="${wp.thumb}" alt="wallpaper" loading="lazy" onerror="this.parentElement.style.display='none'">
      <div class="wall-overlay">${wallMode==='desktop'?'🖥️ 1920×1080':'📱 1080×1920'} #${wp.id}</div>
      <a href="${wp.url}" target="_blank" download class="wall-dl">⬇️ ${wallMode==='desktop'?'HD':'Mobile'}</a>
    </div>`).join('');
  document.getElementById('wallMore').style.display='block';
}
function loadMoreWallpapers(){wallPage++;const g=document.getElementById('wallGrid');
  const w=wallMode==='desktop'?1920:1080;const h=wallMode==='desktop'?1080:1920;
  for(let i=0;i<12;i++){const seed=wallCat?wallCat.charCodeAt(0)*10+i+(wallPage-1)*12:(wallPage-1)*12+i+10;
    g.innerHTML+=`<div class="wall-card" style="aspect-ratio:${wallMode==='desktop'?'16/10':'9/16'}"><img src="https://picsum.photos/seed/${wallCat||'wall'}${seed}/400/${wallMode==='desktop'?250:500}" alt="wallpaper" loading="lazy" onerror="this.parentElement.style.display='none'"><div class="wall-overlay">${wallMode==='desktop'?'🖥️':'📱'} #${seed}</div><a href="https://picsum.photos/seed/${wallCat||'wall'}${seed}/${w}/${h}" target="_blank" download class="wall-dl">⬇️</a></div>`;}
}

// ============================================================
// ===== QUIZ SYSTEM =====
// ============================================================
const QUIZ_DATA={
  en:[
    {cat:'Science',questions:[
      {q:'What is the chemical symbol for gold?',o:['Au','Ag','Fe','Cu'],a:0},
      {q:'How many planets are in our solar system?',o:['7','8','9','10'],a:1},
      {q:'What gas do plants absorb from the atmosphere?',o:['Oxygen','Nitrogen','Carbon Dioxide','Hydrogen'],a:2},
      {q:'What is the speed of light approximately?',o:['300,000 km/s','150,000 km/s','500,000 km/s','100,000 km/s'],a:0},
      {q:'What is the largest organ in the human body?',o:['Heart','Liver','Skin','Brain'],a:2}
    ]},
    {cat:'Technology',questions:[
      {q:'Who founded Apple?',o:['Bill Gates','Steve Jobs','Elon Musk','Jeff Bezos'],a:1},
      {q:'What does HTML stand for?',o:['HyperText Markup Language','High Tech Modern Language','Home Tool Markup Language','HyperText Modern Links'],a:0},
      {q:'Which language is most used in web development?',o:['Python','Java','JavaScript','C++'],a:2},
      {q:'What year was the iPhone first released?',o:['2005','2006','2007','2008'],a:2},
      {q:'What does CPU stand for?',o:['Central Process Unit','Central Processing Unit','Computer Personal Unit','Central Program Utility'],a:1}
    ]},
    {cat:'Geography',questions:[
      {q:'What is the largest country by area?',o:['China','USA','Russia','Canada'],a:2},
      {q:'Which river is the longest in the world?',o:['Amazon','Nile','Mississippi','Yangtze'],a:1},
      {q:'What is the capital of Australia?',o:['Sydney','Melbourne','Canberra','Perth'],a:2},
      {q:'Which desert is the largest?',o:['Gobi','Sahara','Antarctic','Arabian'],a:2},
      {q:'How many continents are there?',o:['5','6','7','8'],a:2}
    ]},
    {cat:'History',questions:[
      {q:'In what year did World War II end?',o:['1943','1944','1945','1946'],a:2},
      {q:'Who was the first president of the USA?',o:['Thomas Jefferson','Abraham Lincoln','George Washington','John Adams'],a:2},
      {q:'The Great Wall of China was built to protect against?',o:['Mongols','Romans','Persians','Japanese'],a:0},
      {q:'Which ancient civilization built the pyramids?',o:['Greek','Roman','Egyptian','Mesopotamian'],a:2},
      {q:'Who discovered America in 1492?',o:['Vasco da Gama','Marco Polo','Christopher Columbus','Ferdinand Magellan'],a:2}
    ]},
    {cat:'Sports',questions:[
      {q:'How many players are on a soccer team?',o:['9','10','11','12'],a:2},
      {q:'In which sport is a shuttlecock used?',o:['Tennis','Badminton','Table Tennis','Squash'],a:1},
      {q:'Which country hosted the 2022 FIFA World Cup?',o:['Russia','USA','Qatar','Brazil'],a:2},
      {q:'How long is a marathon in kilometers?',o:['40 km','42.195 km','45 km','38 km'],a:1},
      {q:'Which sport is known as the king of sports?',o:['Basketball','Tennis','Football/Soccer','Cricket'],a:2}
    ]}
  ],
  ar:[
    {cat:'علوم',questions:[
      {q:'ما هو الرمز الكيميائي للذهب؟',o:['Au','Ag','Fe','Cu'],a:0},
      {q:'كم عدد الكواكب في المجموعة الشمسية؟',o:['7','8','9','10'],a:1},
      {q:'ما الغاز الذي تمتصه النباتات؟',o:['الأكسجين','النيتروجين','ثاني أكسيد الكربون','الهيدروجين'],a:2},
      {q:'ما هي سرعة الضوء تقريباً؟',o:['300,000 كم/ث','150,000 كم/ث','500,000 كم/ث','100,000 كم/ث'],a:0},
      {q:'ما هو أكبر عضو في جسم الإنسان؟',o:['القلب','الكبد','الجلد','المخ'],a:2}
    ]},
    {cat:'تكنولوجيا',questions:[
      {q:'من أسس شركة أبل؟',o:['بيل جيتس','ستيف جوبز','إيلون ماسك','جيف بيزوس'],a:1},
      {q:'ما معنى HTML؟',o:['لغة ترميز النص التشعبي','لغة تقنية حديثة','لغة أدوات المنزل','روابط نص حديثة'],a:0},
      {q:'ما هي أكثر لغة برمجة في الويب؟',o:['بايثون','جافا','جافا سكريبت','سي ++'],a:2},
      {q:'متى تم إطلاق أول آيفون؟',o:['2005','2006','2007','2008'],a:2},
      {q:'ما معنى CPU؟',o:['وحدة العملية المركزية','وحدة المعالجة المركزية','وحدة الحاسوب','أداة البرنامج المركزي'],a:1}
    ]},
    {cat:'جغرافيا',questions:[
      {q:'ما هي أكبر دولة من حيث المساحة؟',o:['الصين','أمريكا','روسيا','كندا'],a:2},
      {q:'ما هو أطول نهر في العالم؟',o:['الأمازون','النيل','المسيسيبي','اليانغتسي'],a:1},
      {q:'ما هي عاصمة أستراليا؟',o:['سيدني','ملبورن','كانبرا','بيرث'],a:2},
      {q:'ما هي أكبر صحراء في العالم؟',o:['غوبي','الصحراء الكبرى','القطب الجنوبي','العربية'],a:2},
      {q:'كم عدد القارات؟',o:['5','6','7','8'],a:2}
    ]},
    {cat:'تاريخ',questions:[
      {q:'في أي سنة انتهت الحرب العالمية الثانية؟',o:['1943','1944','1945','1946'],a:2},
      {q:'من كان أول رئيس لأمريكا؟',o:['توماس جيفرسون','أبراهام لينكون','جورج واشنطن','جون آدمز'],a:2},
      {q:'سور الصين العظيم بُني للحماية من؟',o:['المغول','الرومان','الفرس','اليابانيين'],a:0},
      {q:'أي حضارة بنت الأهرامات؟',o:['اليونانية','الرومانية','المصرية','بلاد ما بين النهرين'],a:2},
      {q:'من اكتشف أمريكا في 1492؟',o:['فاسكو دا غاما','ماركو بولو','كريستوفر كولومبوس','فرديناند ماجلان'],a:2}
    ]},
    {cat:'رياضة',questions:[
      {q:'كم عدد لاعبي فريق كرة القدم؟',o:['9','10','11','12'],a:2},
      {q:'في أي رياضة تُستخدم الريشة؟',o:['التنس','الريشة الطائرة','تنس الطاولة','السكواش'],a:1},
      {q:'أين أُقيمت كأس العالم 2022؟',o:['روسيا','أمريكا','قطر','البرازيل'],a:2},
      {q:'كم طول الماراثون بالكيلومترات؟',o:['40 كم','42.195 كم','45 كم','38 كم'],a:1},
      {q:'ما هي الرياضة الأكثر شعبية في العالم؟',o:['كرة السلة','التنس','كرة القدم','الكريكيت'],a:2}
    ]}
  ]
};

let quizCat=0,quizIdx=0,quizScore=0,quizAnswered=false;
function initQuiz(){
  const cats=QUIZ_DATA[lang];
  document.getElementById('quizCats').innerHTML=cats.map((c,i)=>`<button class="conv-cat-btn${i===quizCat?' active':''}" onclick="startQuizCat(${i},this)">${c.cat}</button>`).join('');
  startQuizCat(quizCat);
}
function startQuizCat(idx,btn){
  quizCat=idx;quizIdx=0;quizScore=0;quizAnswered=false;
  if(btn){document.querySelectorAll('#quizCats .conv-cat-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');}
  renderQuizQuestion();
}
function renderQuizQuestion(){
  const cats=QUIZ_DATA[lang];const cat=cats[quizCat];
  if(quizIdx>=cat.questions.length){
    document.getElementById('quizArea').innerHTML=`
      <div style="text-align:center;padding:2rem">
        <div style="font-size:3rem;margin-bottom:.5rem">🎉</div>
        <div style="font-size:1.2rem;font-weight:800;margin-bottom:.3rem">${T('Quiz Complete!','انتهى الكويز!')}</div>
        <div style="font-size:1.5rem;font-weight:800;color:var(--accent)">${quizScore} / ${cat.questions.length}</div>
        <div style="font-size:.85rem;color:var(--text3);margin:.5rem 0">${quizScore===cat.questions.length?T('Perfect! 🌟','ممتاز! 🌟'):quizScore>=3?T('Good job! 👍','أحسنت! 👍'):T('Try again! 💪','حاول تاني! 💪')}</div>
        <button class="btn-p" style="max-width:200px;margin:0 auto" onclick="startQuizCat(${quizCat})">🔄 ${T('Play Again','العب تاني')}</button>
      </div>`;return;
  }
  const q=cat.questions[quizIdx];quizAnswered=false;
  document.getElementById('quizArea').innerHTML=`
    <div class="quiz-progress"><div class="quiz-progress-fill" style="width:${(quizIdx/cat.questions.length)*100}%"></div></div>
    <div style="font-size:.75rem;color:var(--text3);margin-bottom:.5rem">${T('Question','السؤال')} ${quizIdx+1} / ${cat.questions.length}</div>
    <div class="quiz-q">${q.q}</div>
    ${q.o.map((o,i)=>`<div class="quiz-opt" id="qopt${i}" onclick="answerQuiz(${i},${q.a})">${o}</div>`).join('')}`;
}
function answerQuiz(selected,correct){
  if(quizAnswered)return;quizAnswered=true;
  if(selected===correct)quizScore++;
  document.getElementById('qopt'+correct).classList.add('correct');
  if(selected!==correct)document.getElementById('qopt'+selected).classList.add('wrong');
  document.querySelectorAll('.quiz-opt').forEach(o=>o.classList.add('disabled'));
  setTimeout(()=>{quizIdx++;renderQuizQuestion();},1200);
}

// ============================================================
// ===== FANCY TEXT GENERATOR =====
// ============================================================
function ftMapChars(str,up,lo){
  return[...str].map(c=>{const i='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(c);if(i>=0)return up[i]||c;const j='abcdefghijklmnopqrstuvwxyz'.indexOf(c);if(j>=0)return lo[j]||c;return c;}).join('');
}
const FT_BOLD_U='𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙'.split('');
const FT_BOLD_L='𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳'.split('');
const FT_SCRP_U='𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵'.split('');
const FT_SCRP_L='𝒶𝒷𝒸𝒹𝑒𝒻𝑔𝒽𝒾𝒿𝓀𝓁𝓂𝓃𝑜𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏'.split('');
const FT_BSCP_U='𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩'.split('');
const FT_BSCP_L='𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃'.split('');
const FT_FRAK_U='𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ'.split('');
const FT_FRAK_L='𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷'.split('');
const FT_BFRK_U='𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅'.split('');
const FT_BFRK_L='𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟'.split('');
const FT_DBL_U='𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ'.split('');
const FT_DBL_L='𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫'.split('');
const FT_SBI_U='𝘈𝘉𝘊𝘋𝘌𝘍𝘎𝘏𝘐𝘑𝘒𝘓𝘔𝘕𝘖𝘗𝘘𝘙𝘚𝘛𝘜𝘝𝘞𝘟𝘠𝘡'.split('');
const FT_SBI_L='𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻'.split('');
const FT_MONO_U='𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉'.split('');
const FT_MONO_L='𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣'.split('');
const FT_FULL_U='ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ'.split('');
const FT_FULL_L='ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ'.split('');
const FT_SCAP_U='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const FT_SCAP_L='ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ'.split('');
const FT_FLIP_U='∀qƆpƎℲפHIſʞ˥WNOdbQɹS┴∩ΛMXʎZ'.split('');
const FT_FLIP_L='ɐqɔpǝɟƃɥıɾʞlɯnodbɹsʇnʌʍxʎz'.split('');
const FT_BUBL_U='ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ'.split('');
const FT_BUBL_L='ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ'.split('');
const FANCY_FONTS=[
  {name:'Bold',fn:t=>ftMapChars(t,FT_BOLD_U,FT_BOLD_L)},
  {name:'Italic Script (𝒜)',fn:t=>ftMapChars(t,FT_SCRP_U,FT_SCRP_L)},
  {name:'Bold Script (𝓐)',fn:t=>ftMapChars(t,FT_BSCP_U,FT_BSCP_L)},
  {name:'Fraktur (𝔄)',fn:t=>ftMapChars(t,FT_FRAK_U,FT_FRAK_L)},
  {name:'Bold Fraktur (𝕬)',fn:t=>ftMapChars(t,FT_BFRK_U,FT_BFRK_L)},
  {name:'Double-struck (𝔸)',fn:t=>ftMapChars(t,FT_DBL_U,FT_DBL_L)},
  {name:'Sans Italic (𝘈)',fn:t=>ftMapChars(t,FT_SBI_U,FT_SBI_L)},
  {name:'Monospace (𝙰)',fn:t=>ftMapChars(t,FT_MONO_U,FT_MONO_L)},
  {name:'Fullwidth (Ａ)',fn:t=>ftMapChars(t,FT_FULL_U,FT_FULL_L)},
  {name:'Small Caps (ᴀ)',fn:t=>ftMapChars(t,FT_SCAP_U,FT_SCAP_L)},
  {name:'Flipped (ɐ)',fn:t=>ftMapChars(t,FT_FLIP_U,FT_FLIP_L)},
  {name:'Bubble ⓐ',fn:t=>ftMapChars(t,FT_BUBL_U,FT_BUBL_L)},
  {name:'Square 🅰',fn:t=>[...t].map(c=>{const cp=c.codePointAt(0);if(cp>=65&&cp<=90)return String.fromCodePoint(cp+0x1F130-65);return c;}).join('')},
  {name:'Strikethrough',fn:t=>[...t].map(c=>c+'\u0336').join('')},
  {name:'Underline',fn:t=>[...t].map(c=>c+'\u0332').join('')},
  {name:'Sparkles ✨',fn:t=>'✨ '+t+' ✨'},
  {name:'Stars ★',fn:t=>'★彡 '+t+' 彡★'},
  {name:'Flowers ❀',fn:t=>'❀ '+t+' ❀'},
  {name:'Lightning ⚡',fn:t=>'⚡ '+t+' ⚡'},
  {name:'Fire 🔥',fn:t=>'🔥 '+t+' 🔥'},
  {name:'Hearts ♥',fn:t=>'♥ '+t+' ♥'},
  {name:'Arrows »»',fn:t=>'»»- '+t+' -««'},
  {name:'Wave 〰️',fn:t=>'〰️ '+t+' 〰️'},
];
const FT_TEMPLATES=[
  {label:'꧁꧂ Rare 1',fn:t=>'꧁'+t+'꧂'},
  {label:'༺༻ Rare 2',fn:t=>'༺'+t+'༻'},
  {label:'𓆩𓆪 Pharaoh 1',fn:t=>'𓆩'+t+'𓆪'},
  {label:'𓂀 Pharaoh 2',fn:t=>'𓂀 '+t+' 𓂀'},
  {label:'𓁹 Pharaoh 3',fn:t=>'𓁹'+t+'𓁹'},
  {label:'𖤐 Dark',fn:t=>'𖤐'+t+'𖤐'},
  {label:'𖦹 Style',fn:t=>'𖦹 '+t+' 𖦹'},
  {label:'⟡ Geometric',fn:t=>'⟡'+t+'⟡'},
  {label:'⸙ Ancient',fn:t=>'⸙ '+t+' ⸙'},
  {label:'ঔৣ Bengali',fn:t=>'ঔৣ'+t+'ঔৣ'},
  {label:'꙰ Slavic',fn:t=>'꙰ '+t+' ꙰'},
  {label:'♛ Royal 1',fn:t=>'♛ '+t+' ♛'},
  {label:'♔ Royal 2',fn:t=>'꧁♔'+t+'♔꧂'},
  {label:'⚜ Noble',fn:t=>'⚜ '+t+' ⚜'},
  {label:'✦ Shiny',fn:t=>'✦ '+t+' ✦'},
  {label:'❖ Diamond',fn:t=>'❖ '+t+' ❖'},
  {label:'❂ Solar',fn:t=>'❂ '+t+' ❂'},
  {label:'『』 Japanese',fn:t=>'『'+t+'』'},
  {label:'【】 Chinese',fn:t=>'【'+t+'】'},
  {label:'《》 Classic',fn:t=>'《'+t+'》'},
  {label:'彡 Flow',fn:t=>'彡 '+t+' 彡'},
  {label:'ツ Smile',fn:t=>'ツ '+t+' ツ'},
  {label:'✿ Floral',fn:t=>'✿ '+t+' ✿'},
  {label:'ღ Lovely',fn:t=>'ღ '+t+' ღ'},
  {label:'۞ Islamic',fn:t=>'۞ '+t+' ۞'},
  {label:'⚔ Warrior',fn:t=>'⚔ '+t+' ⚔'},
  {label:'꧁༺༻꧂ Combo 1',fn:t=>'꧁༺'+t+'༻꧂'},
  {label:'𓆩⟡𓆪 Combo 2',fn:t=>'𓆩⟡'+t+'⟡𓆪'},
  {label:'✦꧁꧂ Combo 3',fn:t=>'꧁✦ '+t+' ✦꧂'},
  {label:'♔✧ Royal Combo',fn:t=>'꧁♔✧'+t+'✧♔꧂'},
  {label:'𓂀༺༻ Pharaoh+',fn:t=>'༺ 𓂀 '+t+' 𓂀 ༻'},
  {label:'『✿』 Floral Box',fn:t=>'『✿'+t+'✿』'},
  {label:'𓆩✦𓆪 Shiny Rare',fn:t=>'𓆩✦'+t+'✦𓆪'},
  {label:'꧁𖤐꧂ Dark Rare',fn:t=>'꧁𖤐'+t+'𖤐꧂'},
];
const FT_SYMBOLS={
  'Rare Symbols':['꧁','꧂','༺','༻','𓆩','𓆪','𖤐','𖦹','𖣔','𖣘','𖤍','𖡼','⟡','⟢','⟣','⟠','⧫','⧪','⧬','⧭','⸙','⸸','꙰','ঔৣ','୨୧','𐙚','ৎ','ꗃ','ꙮ'],
  'Ultra Rare 𖥀':['𖣐','𖣠','𖣯','𖤓','𖤝','𖤣','𖤥','𖤩','𖤬','𖤭','𖤮','𖤯','𖤰','𖤱','𖤲','𖤳','𖤴','𖤵','𖤶','𖤷','𖤸','𖤹','𖤺','𖤻','𖤼','𖤽','𖤾','𖤿','𖥀','𖥁','𖥂','𖥃','𖥄','𖥅','𖥆','𖥇','𖥈','𖥉','𖥊','𖥋','𖥌','𖥍','𖥎','𖥏','𖥐','𖥑','𖥒','𖥓'],
  'Hieroglyphics 𓂀':['𓁹','𓂀','𓃭','𓅓','𓆣','𓆃','𓆑','𓇳','𓈖','𓉔','𓊃','𓊪','𓋴','𓌳','𓍯','𓎛','𓏏','𓐍','𓋹','𓊽','𓐠','𓍿','𓎼','𓇯','𓃀','𓄿','𓅱','𓆓','𓇌','𓃠','𓃰','𓄂','𓅭','𓆇','𓇋','𓈙','𓉐','𓊖','𓋔','𓌻','𓍑','𓎡','𓏲','𓐓','𓆩','𓆪'],
  'Royal & Stars ♛':['♛','♚','♔','👑','☬','⚜','⚔','✠','✟','✞','☩','⛨','⛧','⛥','⍟','⎈','✦','✧','✩','✪','✫','✬','✭','✮','✯','✰','❖','❂','✵','✶','✷','✸','✹','✺','✻','✼','✽','✾','❈','❉','❊'],
  'Brackets & Frames':['꧁','꧂','༺','༻','⟡','⟢','⟣','⟠','⧫','⧪','⧬','⧭','『','』','【','】','《','》','〖','〗','〘','〙','〚','〛','〈','〉','〔','〕','｢','｣','﴾','﴿'],
  'Arabic & Islamic':['﷽','ﷺ','ﷻ','ﷲ','۞','۝','۩','ٱ','⸙','❁','❀','✿','✧','✦','☪','☾','☽','﴾','﴿','۵','ء','آ','أ','إ'],
  'Japanese & Chinese':['ゞ','ゝ','ヽ','ヾ','ー','〆','〇','ツ','シ','ジ','の','さ','ま','め','ゆ','ら','わ','ん','彡','氵','灬','爫','朶','艹','忄','夂','刂','冂','匚','卄','々','ㄨ','๛','๏'],
  'Flowers & Hearts':['❀','✿','❁','❃','❋','❊','❉','❥','❣','♥','♡','ღ','❤','💕','❤️‍🔥','💞','💓','💗','💖','💝'],
  'Flipped Letters':['ɐ','q','ɔ','p','ǝ','ɟ','ƃ','ɥ','ı','ɾ','ʞ','l','ɯ','n','o','d','b','ɹ','s','ʇ','n','ʌ','ʍ','x','ʎ','z'],
  'Old Style':['Ⱥ','Ƀ','Ƈ','Đ','Ɇ','₣','Ǥ','Ħ','Ɨ','J','₭','Ł','₥','₦','Ø','₱','Q','Ɽ','Ş','₮','Ʉ','V','₩','X','Ɏ','Ż'],
  'Sharp Style':['Λ','ɓ','Ƈ','Đ','Ξ','Ŧ','Ġ','Ħ','Ϊ','Ĵ','Ҡ','Ł','Μ','Ň','Ø','Ƥ','Ω','Ř','Ş','Ŧ','Ц','V','Ш','Ҳ','Ϋ','Ž'],
  'Username Style':['Δ','β','¢','đ','ε','ƒ','g','ħ','ί','ј','ķ','ℓ','м','и','σ','ρ','զ','я','ѕ','т','υ','ν','ω','χ','у','z'],
  'Rare Letters':['ℬ','ℰ','ℱ','ℋ','ℐ','ℒ','ℳ','ℛ','ℭ','ℊ','ℓ','ℴ','℘','ℑ','ℜ','ℨ','ℌ','ℍ','℞','℗','℠','™'],
  'Small Caps':['ᴀ','ʙ','ᴄ','ᴅ','ᴇ','ꜰ','ɢ','ʜ','ɪ','ᴊ','ᴋ','ʟ','ᴍ','ɴ','ᴏ','ᴘ','ǫ','ʀ','s','ᴛ','ᴜ','ᴠ','ᴡ','x','ʏ','ᴢ'],
};
let ftActiveTab='styles';
function ftSwitchTab(t,el){
  ftActiveTab=t;
  document.querySelectorAll('.ft-tab').forEach(b=>b.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.ft-panel').forEach(p=>p.style.display='none');
  const p=document.getElementById('ftp-'+t);
  if(p)p.style.display='block';
  if(t==='styles')generateFancy();
  else if(t==='templates')renderFTTemplates();
  else if(t==='symbols')renderFTSymbols();
  else if(t==='emoji')loadEmojiLib();
}
function generateFancy(){
  const text=document.getElementById('fancyInp')?.value||'';
  const r=document.getElementById('fancyResults');
  if(!r)return;
  if(!text){r.innerHTML=`<div style="color:var(--text3);font-size:.85rem;padding:.5rem">${T('Type text above to see styles…','اكتب نصاً بالأعلى لترى الأنماط…')}</div>`;return;}
  r.innerHTML=FANCY_FONTS.map(f=>{
    const result=f.fn(text);
    const safe=result.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\n/g,'\\n');
    return `<div style="background:var(--bg);border:1.5px solid var(--border);border-radius:8px;padding:8px 12px;margin-bottom:.4rem;display:flex;justify-content:space-between;align-items:center;gap:.5rem">
      <div style="flex:1;min-width:0"><div style="font-size:.68rem;color:var(--text3);font-weight:700;margin-bottom:2px">${f.name}</div><div style="font-size:.9rem;word-break:break-all">${result}</div></div>
      <button onclick="navigator.clipboard.writeText('${safe}');this.textContent='✅';setTimeout(()=>this.textContent='📋',1000)" style="background:var(--accent-light);border:1px solid var(--accent-mid);color:var(--accent);border-radius:6px;padding:4px 8px;cursor:pointer;font-size:.75rem;font-weight:700;flex-shrink:0">📋</button>
    </div>`;
  }).join('');
}
function renderFTTemplates(){
  const text=document.getElementById('fancyInp')?.value||'yourtext';
  const r=document.getElementById('fancyTplResults');
  if(!r)return;
  r.innerHTML=FT_TEMPLATES.map(tmpl=>{
    const result=tmpl.fn(text);
    const safe=result.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\n/g,'\\n');
    return `<div style="background:var(--bg);border:1.5px solid var(--border);border-radius:8px;padding:8px 12px;margin-bottom:.4rem;display:flex;justify-content:space-between;align-items:center;gap:.5rem">
      <div style="flex:1;min-width:0"><div style="font-size:.68rem;color:var(--text3);font-weight:700;margin-bottom:2px">${tmpl.label}</div><div style="font-size:1rem;word-break:break-all;text-align:center">${result}</div></div>
      <button onclick="navigator.clipboard.writeText('${safe}');this.textContent='✅';setTimeout(()=>this.textContent='📋',1000)" style="background:var(--accent-light);border:1px solid var(--accent-mid);color:var(--accent);border-radius:6px;padding:4px 8px;cursor:pointer;font-size:.75rem;font-weight:700;flex-shrink:0">📋</button>
    </div>`;
  }).join('');
}
function renderFTSymbols(){
  const r=document.getElementById('fancySymResults');
  if(!r)return;
  r.innerHTML=Object.entries(FT_SYMBOLS).map(([cat,syms])=>`
    <div style="margin-bottom:1rem">
      <div style="font-size:.72rem;font-weight:700;color:var(--accent);margin-bottom:.4rem;border-right:3px solid var(--accent);padding-right:6px">${cat}</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px">
        ${syms.map(s=>`<button onclick="ftCopySymbol('${s.replace(/\\/g,'\\\\').replace(/'/g,"\\'")}',this)" title="${s}" style="background:var(--bg);border:1px solid var(--border);border-radius:6px;padding:5px 9px;cursor:pointer;font-size:1.05rem;color:var(--text);transition:all .15s;min-width:34px;text-align:center">${s}</button>`).join('')}
      </div>
    </div>`).join('');
}
function ftCopySymbol(sym,btn){
  const inp=document.getElementById('fancyInp');
  if(inp){
    const start=inp.selectionStart||inp.value.length;
    const end=inp.selectionEnd||inp.value.length;
    inp.value=inp.value.substring(0,start)+sym+inp.value.substring(end);
    inp.selectionStart=inp.selectionEnd=start+sym.length;
    inp.focus();
    generateFancy();
    renderFTTemplates();
  } else {
    navigator.clipboard.writeText(sym);
  }
  const prev=btn.style.background;
  btn.style.background='var(--accent-light)';
  btn.style.borderColor='var(--accent)';
  setTimeout(()=>{btn.style.background=prev;btn.style.borderColor='var(--border)';},500);
}
function loadEmojiLib(){
  const emojis='😀😃😄😁😆😅🤣😂🙂😉😊😇🥰😍🤩😘😗😚😋😛😜🤪😝🤑🤗🤭🤫🤔🤐🤨😐😑😶😏😒🙄😬🤥😌😔😪🤤😴😷🤒🤕🤢🤮🤧🥵🥶🥴😵🤯🤠🥳😎🤓🧐😕😟🙁☹️😮😯😲😳🥺😦😧😨😰😥😢😭😱😖😣😞😓😩😫🥱😤😡😠🤬💀☠️💩🤡👹👺👻👽👾🤖💋💯💢💥💫💦💨🕳️💭💤👍👎👊✊🤛🤜🤞✌️🤟🤘👌🤌🤏👈👉👆👇☝️✋🤚🖐️🖖👋🤙💪🦾🖕✍️🙏🦶🦵🦿💄💍💎🐶🐱🐭🐹🐰🦊🐻🐼🐻‍❄️🐨🐯🦁🐮🐷🐸🐵🙈🙉🙊🐒🐔🐧🐦🐤🐣🐥🦆🦅🦉🦇🐺🐗🐴🦄🐝🪲🐛🦋🐌🐞🐜🪳🦗🦂🐍🦎🦖🦕❤️🧡💛💚💙💜🖤🤍🤎💔❤️‍🔥💕💞💓💗💖💝⭐🌟✨⚡☀️🌈🌙☁️🔥🌊';
  const el=document.getElementById('emojiLib');
  if(!el)return;
  el.innerHTML=[...emojis].filter(c=>c.trim()).map(e=>`<span onclick="navigator.clipboard.writeText('${e}');this.style.transform='scale(1.3)';setTimeout(()=>this.style.transform='',200)" style="font-size:1.4rem;cursor:pointer;padding:3px;transition:transform .15s;border-radius:4px" title="Click to copy">${e}</span>`).join('');
}

// ============================================================
// ===== CARS SECTION =====
// ============================================================
function initCars(){
  const area=document.getElementById('carsArea');
  area.innerHTML=`
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:.8rem;margin-bottom:1.2rem">
      <div class="game-card" onclick="showVINDecoder()"><div class="game-icon">🔍</div><div class="game-name">${T('VIN Decoder','فك رمز VIN')}</div><div class="game-desc">${T('Decode any vehicle identification number','فك شفرة أي رقم هيكل مركبة')}</div></div>
      <div class="game-card" onclick="showCarSpecs()"><div class="game-icon">📋</div><div class="game-name">${T('Car Specifications','مواصفات السيارات')}</div><div class="game-desc">${T('Search car specs by brand','ابحث عن مواصفات السيارة بالماركة')}</div></div>
      <div class="game-card" onclick="showCarWallpapers()"><div class="game-icon">🖼️</div><div class="game-name">${T('Car Wallpapers','خلفيات سيارات')}</div><div class="game-desc">${T('HD & 4K car wallpapers','خلفيات سيارات عالية الدقة')}</div></div>
      <div class="game-card" onclick="showCarTips()"><div class="game-icon">🔧</div><div class="game-name">${T('Maintenance Tips','نصائح صيانة')}</div><div class="game-desc">${T('Keep your car in top shape','حافظ على عربيتك في أحسن حال')}</div></div>
    </div>
    <div id="carsInner"></div>`;
}
function showVINDecoder(){
  document.getElementById('carsInner').innerHTML=`
    <div class="tool-body">
      <h3 style="margin-bottom:.8rem">🔍 ${T('VIN Decoder','فك رمز VIN')}</h3>
      <p style="font-size:.8rem;color:var(--text3);margin-bottom:.8rem;line-height:1.7">${T('Enter a 17-character Vehicle Identification Number (VIN) to decode manufacturer, model year, engine type, and more. The VIN is usually found on the dashboard near the windshield or on the driver-side door jamb.','أدخل رقم هيكل المركبة (VIN) المكون من 17 حرف لفك شفرة الشركة المصنعة وسنة الموديل ونوع المحرك وأكتر. رقم VIN عادةً موجود على الدَشبورد قرب الزجاج الأمامي أو على إطار باب السائق.')}</p>
      <div class="fg"><label class="fl">VIN:</label><input class="fi" type="text" id="vinInp" maxlength="17" placeholder="e.g. 1HGCM82633A004352" style="text-transform:uppercase;font-family:monospace;font-size:.9rem;letter-spacing:1px"></div>
      <button class="btn-p" onclick="decodeVIN()">🔍 ${T('Decode VIN','فك الشفرة')}</button>
      <div id="vinR" style="margin-top:1rem"></div>
    </div>`;
}
function decodeVIN(){
  const vin=document.getElementById('vinInp').value.trim().toUpperCase();
  if(vin.length!==17){document.getElementById('vinR').innerHTML=`<p style="color:var(--red);font-size:.82rem">❌ ${T('VIN must be exactly 17 characters','رقم VIN لازم يكون 17 حرف بالظبط')}</p>`;return;}
  const r=document.getElementById('vinR');
  // VIN decoding logic
  const wmiDB={'1HG':'Honda (USA)','1G1':'Chevrolet (USA)','1FA':'Ford (USA)','1N4':'Nissan (USA)','2HG':'Honda (Canada)','3VW':'Volkswagen (Mexico)','JHM':'Honda (Japan)','JTD':'Toyota (Japan)','JN1':'Nissan (Japan)','KMH':'Hyundai (Korea)','KNA':'Kia (Korea)','SAL':'Land Rover (UK)','WAU':'Audi (Germany)','WBA':'BMW (Germany)','WDB':'Mercedes-Benz (Germany)','WVW':'Volkswagen (Germany)','YV1':'Volvo (Sweden)','ZAR':'Alfa Romeo (Italy)','ZFF':'Ferrari (Italy)'};
  const yearCodes={'A':'2010','B':'2011','C':'2012','D':'2013','E':'2014','F':'2015','G':'2016','H':'2017','J':'2018','K':'2019','L':'2020','M':'2021','N':'2022','P':'2023','R':'2024','S':'2025','T':'2026','V':'2027','W':'2028','X':'2029','Y':'2030'};
  const wmi=vin.substring(0,3);
  const year=yearCodes[vin[9]]||'Unknown';
  const manufacturer=wmiDB[wmi]||T('Unknown manufacturer (WMI: '+wmi+')','شركة مصنعة غير معروفة (WMI: '+wmi+')');
  const serial=vin.substring(11);
  r.innerHTML=`<div class="ua-info">
    <div class="ua-row"><span class="ua-label">VIN</span><span class="ua-value" style="font-family:monospace">${vin}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Manufacturer','الشركة المصنعة')}</span><span class="ua-value">${manufacturer}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Model Year','سنة الموديل')}</span><span class="ua-value">${year}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Country','بلد الصنع')}</span><span class="ua-value">${vin[0]==='1'||vin[0]==='4'||vin[0]==='5'?'🇺🇸 USA':vin[0]==='2'?'🇨🇦 Canada':vin[0]==='3'?'🇲🇽 Mexico':vin[0]==='J'?'🇯🇵 Japan':vin[0]==='K'?'🇰🇷 Korea':vin[0]==='W'?'🇩🇪 Germany':vin[0]==='S'?'🇬🇧 UK':vin[0]==='Z'?'🇮🇹 Italy':vin[0]==='Y'?'🇸🇪 Sweden':T('Other','أخرى')}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Vehicle Type','نوع المركبة')}</span><span class="ua-value">${vin[3]==='A'||vin[3]==='B'?T('Passenger Car','سيارة ركاب'):vin[3]==='C'||vin[3]==='D'?T('Truck','شاحنة'):T('Vehicle','مركبة')}</span></div>
    <div class="ua-row"><span class="ua-label">${T('Serial Number','الرقم التسلسلي')}</span><span class="ua-value">${serial}</span></div>
  </div>`;
}
function showCarSpecs(){
  const brands=['Toyota','Honda','BMW','Mercedes','Ford','Chevrolet','Nissan','Hyundai','Kia','Volkswagen','Audi','Porsche','Tesla','Lexus','Mazda'];
  document.getElementById('carsInner').innerHTML=`<div class="tool-body"><h3 style="margin-bottom:.8rem">📋 ${T('Car Specifications','مواصفات السيارات')}</h3>
    <div style="display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:1rem">${brands.map(b=>`<button class="conv-cat-btn" onclick="this.style.background='var(--accent)';this.style.color='#fff'">${b}</button>`).join('')}</div>
    <div class="info-note">💡 ${T('Car specifications database is powered by community data. Select a brand above to explore models and their detailed specifications.','قاعدة بيانات مواصفات السيارات مدعومة ببيانات المجتمع. اختر ماركة من فوق لاستكشاف الموديلات ومواصفاتها التفصيلية.')}</div></div>`;
}
function showCarWallpapers(){
  const cars=['Ferrari','Lamborghini','BMW','Mercedes','Porsche','Tesla','Mustang','Corvette'];
  document.getElementById('carsInner').innerHTML=`<div class="wall-grid">${cars.map((c,i)=>`<div class="wall-card"><img src="https://picsum.photos/seed/car${i}/400/250" alt="${c}" loading="lazy"><div class="wall-overlay">${c}</div><a href="https://picsum.photos/seed/car${i}/1920/1080" target="_blank" class="wall-dl">⬇️ HD</a></div>`).join('')}</div>`;
}
function showCarTips(){
  const tips=lang==='en'?[
    {t:'Oil Change',d:'Change engine oil every 5,000-7,500 km depending on your car.'},
    {t:'Tire Pressure',d:'Check tire pressure monthly. Proper inflation improves fuel economy.'},
    {t:'Brake Inspection',d:'Have brakes inspected every 20,000 km for safety.'},
    {t:'Battery Check',d:'Test battery annually, especially before summer and winter.'},
    {t:'Air Filter',d:'Replace air filter every 15,000-20,000 km for optimal engine performance.'},
    {t:'Coolant',d:'Check coolant levels regularly to prevent engine overheating.'}
  ]:[
    {t:'تغيير الزيت',d:'غيّر زيت المحرك كل 5,000-7,500 كم حسب عربيتك.'},
    {t:'ضغط الإطارات',d:'افحص ضغط الكاوتش شهرياً. الضغط الصح بيحسن استهلاك البنزين.'},
    {t:'فحص الفرامل',d:'افحص الفرامل كل 20,000 كم للأمان.'},
    {t:'فحص البطارية',d:'افحص البطارية سنوياً خصوصاً قبل الصيف والشتا.'},
    {t:'فلتر الهواء',d:'غيّر فلتر الهواء كل 15,000-20,000 كم لأداء محرك أفضل.'},
    {t:'سائل التبريد',d:'افحص مستوى سائل التبريد بانتظام لمنع سخونة المحرك.'}
  ];
  document.getElementById('carsInner').innerHTML=`<div class="tool-body"><h3 style="margin-bottom:.8rem">🔧 ${T('Maintenance Tips','نصائح صيانة')}</h3>${tips.map(t=>`<div style="background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:.8rem;margin-bottom:.5rem"><div style="font-weight:700;font-size:.88rem;margin-bottom:.2rem">🔹 ${t.t}</div><div style="font-size:.8rem;color:var(--text2);line-height:1.6">${t.d}</div></div>`).join('')}</div>`;
}

// ============================================================
// ===== CV BUILDER =====
// ============================================================
function initCVBuilder(){
  const area=document.getElementById('cvArea');
  area.innerHTML=`
    <div class="tool-body">
      <div class="fg"><label class="fl">📸 ${T('Full Name','الاسم الكامل')}</label><input class="fi" type="text" id="cvName" placeholder="${T('John Doe','محمد أحمد')}"></div>
      <div class="fg"><label class="fl">${T('Job Title','المسمى الوظيفي')}</label><input class="fi" type="text" id="cvTitle" placeholder="${T('Software Engineer','مهندس برمجيات')}"></div>
      <div class="two-col">
        <div class="fg"><label class="fl">📧 ${T('Email','البريد')}</label><input class="fi" type="email" id="cvEmail" placeholder="email@example.com"></div>
        <div class="fg"><label class="fl">📞 ${T('Phone','الهاتف')}</label><input class="fi" type="tel" id="cvPhone" placeholder="+20..."></div>
      </div>
      <div class="fg"><label class="fl">📍 ${T('Location','الموقع')}</label><input class="fi" type="text" id="cvLocation" placeholder="${T('Cairo, Egypt','القاهرة، مصر')}"></div>
      <div class="fg"><label class="fl">📝 ${T('Professional Summary','الملخص المهني')}</label><textarea class="fta" id="cvSummary" rows="3" placeholder="${T('Brief summary of your experience...','ملخص قصير عن خبرتك...')}"></textarea></div>
      <div class="fg"><label class="fl">💼 ${T('Experience','الخبرة')} <small style="color:var(--text3)">(${T('one per line','واحدة في كل سطر')})</small></label><textarea class="fta" id="cvExp" rows="4" placeholder="${T('Company - Role - 2020-2024\nDescription of responsibilities','الشركة - المنصب - 2020-2024\nوصف المسؤوليات')}"></textarea></div>
      <div class="fg"><label class="fl">🎓 ${T('Education','التعليم')}</label><textarea class="fta" id="cvEdu" rows="2" placeholder="${T('University - Degree - Year','الجامعة - الشهادة - السنة')}"></textarea></div>
      <div class="fg"><label class="fl">🛠️ ${T('Skills','المهارات')} <small style="color:var(--text3)">(${T('comma separated','مفصولة بفاصلة')})</small></label><input class="fi" type="text" id="cvSkills" placeholder="${T('JavaScript, React, Python, Design','جافا سكريبت، ريأكت، بايثون، تصميم')}"></div>
      <div class="fg"><label class="fl">🌐 ${T('Languages','اللغات')}</label><input class="fi" type="text" id="cvLangs" placeholder="${T('Arabic (Native), English (Fluent)','العربية (لغة أم)، الإنجليزية (طلاقة)')}"></div>
      <button class="btn-p" onclick="generateCV()">📄 ${T('Generate & Download CV','إنشاء وتنزيل السيرة الذاتية')}</button>
      <div class="info-note" style="margin-top:.8rem">💡 ${T('Your CV will be generated in a modern ATS-friendly format and opened in a new tab for PDF download via Print.','سيرتك الذاتية هتتولد بتنسيق حديث متوافق مع ATS وهتفتح في تاب جديد للتنزيل كـ PDF عبر الطباعة.')}</div>
    </div>`;
}
function generateCV(){
  const name=document.getElementById('cvName').value||T('Your Name','اسمك');
  const title=document.getElementById('cvTitle').value||T('Job Title','المسمى الوظيفي');
  const email=document.getElementById('cvEmail').value||'';
  const phone=document.getElementById('cvPhone').value||'';
  const loc=document.getElementById('cvLocation').value||'';
  const summary=document.getElementById('cvSummary').value||'';
  const exp=document.getElementById('cvExp').value||'';
  const edu=document.getElementById('cvEdu').value||'';
  const skills=(document.getElementById('cvSkills').value||'').split(',').map(s=>s.trim()).filter(s=>s);
  const langs=document.getElementById('cvLangs').value||'';
  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>CV - ${name}</title>
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,'Segoe UI',sans-serif;color:#222;line-height:1.6;font-size:13px;background:#fff}
  .cv{max-width:800px;margin:0 auto;padding:40px 50px}.header{border-bottom:3px solid #4f46e5;padding-bottom:16px;margin-bottom:20px}
  h1{font-size:26px;color:#1a1a2e;letter-spacing:-0.5px}h2{font-size:14px;color:#4f46e5;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e5e5e5;padding-bottom:4px;margin:16px 0 8px}
  .subtitle{color:#666;font-size:14px;margin:4px 0 8px}.contact{font-size:12px;color:#555}.section{margin-bottom:12px}
  .skills{display:flex;flex-wrap:wrap;gap:6px}.skill{background:#ede9fe;color:#4f46e5;padding:3px 10px;border-radius:4px;font-size:11px;font-weight:600}
  p{margin-bottom:6px}@media print{body{margin:0}@page{margin:15mm}}</style></head>
  <body><div class="cv">
  <div class="header"><h1>${name}</h1><div class="subtitle">${title}</div>
  <div class="contact">${[email,phone,loc].filter(x=>x).join(' · ')}</div></div>
  ${summary?`<div class="section"><h2>${T('Professional Summary','الملخص المهني')}</h2><p>${summary}</p></div>`:''}
  ${exp?`<div class="section"><h2>${T('Experience','الخبرة')}</h2>${exp.split('\n').map(l=>`<p>${l}</p>`).join('')}</div>`:''}
  ${edu?`<div class="section"><h2>${T('Education','التعليم')}</h2>${edu.split('\n').map(l=>`<p>${l}</p>`).join('')}</div>`:''}
  ${skills.length?`<div class="section"><h2>${T('Skills','المهارات')}</h2><div class="skills">${skills.map(s=>`<span class="skill">${s}</span>`).join('')}</div></div>`:''}
  ${langs?`<div class="section"><h2>${T('Languages','اللغات')}</h2><p>${langs}</p></div>`:''}
  </div><script>window.onload=function(){window.print()}<\/script></body></html>`;
  const win=window.open('','_blank');win.document.write(html);win.document.close();
}

function initBooks(){
  // Load English books by default
  if(!document.querySelector('#gutGrid .book-card')) loadGutendex();
  // Arabic books loaded via API
}


function loadBooks(cat,btn){
  if(btn){document.querySelectorAll('#booksCats .conv-cat-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');}
  const area=document.getElementById('booksArea');
  const books=lang==='en'?[
    {t:'Pride and Prejudice',a:'Jane Austen',c:'Fiction',url:'https://www.gutenberg.org/files/1342/1342-h/1342-h.htm'},
    {t:'Sherlock Holmes',a:'Arthur Conan Doyle',c:'Fiction',url:'https://www.gutenberg.org/files/1661/1661-h/1661-h.htm'},
    {t:'The Art of War',a:'Sun Tzu',c:'Philosophy',url:'https://www.gutenberg.org/files/17405/17405-h/17405-h.htm'},
    {t:'The Republic',a:'Plato',c:'Philosophy',url:'https://www.gutenberg.org/files/1497/1497-h/1497-h.htm'},
    {t:'Frankenstein',a:'Mary Shelley',c:'Fiction',url:'https://www.gutenberg.org/files/84/84-h/84-h.htm'},
    {t:'A Tale of Two Cities',a:'Charles Dickens',c:'Fiction',url:'https://www.gutenberg.org/files/98/98-h/98-h.htm'},
    {t:'Alice in Wonderland',a:'Lewis Carroll',c:'Fiction',url:'https://www.gutenberg.org/files/11/11-h/11-h.htm'},
    {t:'Moby Dick',a:'Herman Melville',c:'Fiction',url:'https://www.gutenberg.org/files/2701/2701-h/2701-h.htm'},
    {t:'The Prince',a:'Machiavelli',c:'Philosophy',url:'https://www.gutenberg.org/files/1232/1232-h/1232-h.htm'},
    {t:'War and Peace',a:'Leo Tolstoy',c:'Fiction',url:'https://www.gutenberg.org/files/2600/2600-h/2600-h.htm'},
    {t:'The Odyssey',a:'Homer',c:'History',url:'https://www.gutenberg.org/files/1727/1727-h/1727-h.htm'},
    {t:'Grimm Fairy Tales',a:'Brothers Grimm',c:'Fiction',url:'https://www.gutenberg.org/files/2591/2591-h/2591-h.htm'}
  ]:[
    {t:'ألف ليلة وليلة',a:'مجهول',c:'روايات',src:'hindawi',url:'https://www.hindawi.org/books/75929460/',pdf:'https://www.hindawi.org/books/75929460/download/pdf/'},
    {t:'مقدمة ابن خلدون',a:'ابن خلدون',c:'تاريخ',src:'hindawi',url:'https://www.hindawi.org/books/28434822/',pdf:'https://www.hindawi.org/books/28434822/download/pdf/'},
    {t:'رسالة الغفران',a:'أبو العلاء المعري',c:'فلسفة',src:'hindawi',url:'https://www.hindawi.org/books/83488508/',pdf:'https://www.hindawi.org/books/83488508/download/pdf/'},
    {t:'طه حسين - الأيام',a:'طه حسين',c:'روايات',src:'hindawi',url:'https://www.hindawi.org/books/47493288/',pdf:'https://www.hindawi.org/books/47493288/download/pdf/'},
    {t:'العبرات',a:'مصطفى لطفي المنفلوطي',c:'روايات',src:'hindawi',url:'https://www.hindawi.org/books/31199498/',pdf:'https://www.hindawi.org/books/31199498/download/pdf/'},
    {t:'النظرات',a:'المنفلوطي',c:'فلسفة',src:'hindawi',url:'https://www.hindawi.org/books/41495950/',pdf:'https://www.hindawi.org/books/41495950/download/pdf/'},
    {t:'حديث عيسى بن هشام',a:'محمد المويلحي',c:'روايات',src:'hindawi',url:'https://www.hindawi.org/books/76560498/',pdf:'https://www.hindawi.org/books/76560498/download/pdf/'},
    {t:'تاريخ الخلفاء',a:'السيوطي',c:'تاريخ',src:'hindawi',url:'https://www.hindawi.org/books/49735498/',pdf:'https://www.hindawi.org/books/49735498/download/pdf/'},
    {t:'ديوان المتنبي',a:'المتنبي',c:'أدب',src:'hindawi',url:'https://www.hindawi.org/books/54372040/',pdf:'https://www.hindawi.org/books/54372040/download/pdf/'},
    {t:'رباعيات الخيام',a:'عمر الخيام (ترجمة)',c:'فلسفة',src:'hindawi',url:'https://www.hindawi.org/books/27560422/',pdf:'https://www.hindawi.org/books/27560422/download/pdf/'},
    {t:'في ظلال القرآن',a:'سيد قطب',c:'دين',src:'archive',url:'https://archive.org/details/FiZilal',pdf:'https://archive.org/download/FiZilal/FiZilal.pdf'},
    {t:'إحياء علوم الدين',a:'الإمام الغزالي',c:'دين',src:'archive',url:'https://archive.org/details/IhsaUlumulDinArabic',pdf:'https://archive.org/download/IhsaUlumulDinArabic/IhsaUlumulDinArabic.pdf'}
  ];
  const filtered=(cat==='All'||cat==='الكل')?books:books.filter(b=>b.c===cat);
  area.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:.8rem">${filtered.map(b=>`
    <div style="background:var(--card);border:1.5px solid var(--border);border-radius:var(--r);padding:1.1rem;box-shadow:var(--shadow)">
      <div style="font-size:1.5rem;margin-bottom:.4rem">📖</div>
      <div style="font-size:.88rem;font-weight:700;margin-bottom:.2rem">${b.t}</div>
      <div style="font-size:.74rem;color:var(--text3);margin-bottom:.1rem">${b.a}</div>
      <span class="tag" style="margin:.3rem 0;display:inline-block">${b.c}</span>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:.4rem;margin-top:.5rem">
        <button onclick="readBook('${b.url}','${b.t.replace(/'/g,"\\'")}','${(b.src||'').replace(/'/g,"\\'")}','${(b.pdf||'').replace(/'/g,"\\'")}')" style="background:var(--accent);color:#fff;border:none;padding:7px 6px;border-radius:6px;text-align:center;font-size:.75rem;font-weight:700;cursor:pointer;font-family:var(--font)">📖 ${T('Read','اقرأ')}</button>
        ${b.pdf?`<a href="${b.pdf}" target="_blank" style="background:var(--green);color:#fff;border:none;padding:7px 6px;border-radius:6px;text-align:center;font-size:.75rem;font-weight:700;cursor:pointer;font-family:var(--font);text-decoration:none;display:flex;align-items:center;justify-content:center">⬇️ PDF</a>`:`<span style="background:var(--bg);color:var(--text3);border:1px solid var(--border);padding:7px 6px;border-radius:6px;text-align:center;font-size:.72rem;font-family:var(--font);display:flex;align-items:center;justify-content:center">${T('No PDF','بدون PDF')}</span>`}
      </div>
    </div>`).join('')}</div>`;
}
function readBook(url,title,src,pdf){
  // هنداوي بيحجب iframes — نفتح في تاب جديد
  if(src==='hindawi'){
    window.open(url,'_blank');
    return;
  }
  // archive.org — نحاول iframe أو نفتح خارجي
  const area=document.getElementById('booksArea');
  area.innerHTML=`<button class="back-btn" onclick="initBooks()" style="margin-bottom:.8rem">← ${T('Back to Books','رجوع للكتب')}</button>
    <div style="font-size:.95rem;font-weight:800;margin-bottom:.5rem">📖 ${title}</div>
    <div style="display:flex;gap:.5rem;margin-bottom:.6rem;flex-wrap:wrap">
      <a href="${url}" target="_blank" style="background:var(--accent);color:#fff;padding:7px 14px;border-radius:8px;font-size:.78rem;font-weight:700;text-decoration:none">🌐 ${T('Open in new tab','فتح في تاب جديد')}</a>
      ${pdf?`<a href="${pdf}" target="_blank" style="background:var(--green);color:#fff;padding:7px 14px;border-radius:8px;font-size:.78rem;font-weight:700;text-decoration:none">⬇️ ${T('Download PDF','تنزيل PDF')}</a>`:''}
    </div>
    <iframe src="${url}" style="width:100%;height:65vh;border:1.5px solid var(--border);border-radius:10px;background:#fff" sandbox="allow-same-origin allow-scripts allow-forms"></iframe>`;
}

// ===== FOOTER LINKS =====
const ftLinks=document.querySelector('.ft-links');
if(ftLinks){
  ftLinks.innerHTML=`
    <a class="ft-link" href="/">${T('Tools','الأدوات')}</a>
    <a class="ft-link" href="/about">${T('About','من نحن')}</a>
    <a class="ft-link" href="/contact">${T('Contact','تواصل')}</a>
    <a class="ft-link" href="/donate">❤️ ${T('Donate','تبرع')}</a>
    <a class="ft-link" href="/privacy">${T('Privacy Policy','سياسة الخصوصية')}</a>
    <a class="ft-link" href="/terms">${T('Terms of Service','شروط الخدمة')}</a>`;
}
// ============================================================
// ===== TOGGLE TOOLS SECTION =====
// ============================================================
var toolsOpen = false;
function toggleTools(){
  toolsOpen = !toolsOpen;
  var tb = document.getElementById('toolsBody');
  var ta = document.getElementById('toolsArrow');
  if(tb) tb.style.display = toolsOpen ? 'block' : 'none';
  if(ta) ta.textContent = toolsOpen ? '▲' : '▼';
}

// ============================================================
// ===== SECTIONS SHOWCASE =====
// ============================================================
function renderHomeSections(){
  var sec = document.getElementById('homeSections');
  if(!sec) return;
  var secs = [
    {id:'tools',      icon:'🛠️', color:'#4f46e5', en:'All Tools',       ar:'جميع الأدوات',    de:'30+ free tools',      da:'30+ أداة مجانية'},
    {id:'converter',  icon:'🔄', color:'#7c3aed', en:'Converter',       ar:'محول الملفات',    de:'200+ formats',        da:'200+ صيغة'},
    {id:'radio',      icon:'📻', color:'#ec4899', en:'Global Radio',    ar:'راديو عالمي',     de:'30+ countries',       da:'30+ دولة'},
    {id:'photos',     icon:'🖼️', color:'#0891b2', en:'Photo Library',   ar:'مكتبة الصور',    de:'Pixabay HD',          da:'صور عالية الدقة'},
    {id:'books',      icon:'📚', color:'#2563eb', en:'Digital Library', ar:'المكتبة الرقمية', de:'Millions of books',   da:'ملايين الكتب'},
    {id:'cvbuilder',  icon:'💼', color:'#059669', en:'CV Builder',      ar:'منشئ السيرة',    de:'ATS-friendly',        da:'متوافق مع ATS'},
    {id:'games',      icon:'🎮', color:'#f59e0b', en:'Mini Games',      ar:'ألعاب',           de:'12 browser games',    da:'12 لعبة'},
    {id:'islam',      icon:'🕌', color:'#065f46', en:'Islamic Corner',  ar:'الركن الإسلامي', de:'Prayer & Quran',      da:'صلاة وقرآن'}
  ];
  var wrap = document.createElement('div');
  var lbl = document.createElement('div');
  lbl.style.cssText = 'text-align:center;margin-bottom:.8rem';
  lbl.innerHTML = '<span style="font-size:.75rem;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:1.5px">' + T('Explore Sections','استكشف الأقسام') + '</span>';
  var grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:.7rem';
  secs.forEach(function(s){
    var soon = (s.de === 'Coming Soon');
    var card = document.createElement('div');
    card.className = 'section-card';
    if(soon) card.style.opacity = '0.6';
    card.innerHTML = '<div style="font-size:2.2rem;margin-bottom:.4rem">' + s.icon + '</div>'
      + '<div style="font-size:.84rem;font-weight:700;color:var(--text);margin-bottom:.25rem">' + (lang==='ar'?s.ar:s.en) + '</div>'
      + '<div style="font-size:.72rem;color:' + s.color + ';font-weight:600">' + (lang==='ar'?s.da:s.de) + '</div>';
    if(!soon){
      if(s.id === 'tools'){
        card.onclick = function(){ location.hash='tools'; };
      } else {
        (function(sid){ card.onclick = function(){ location.hash = sid; }; })(s.id);
      }
      (function(sc){
        card.onmouseover = function(){ this.style.borderColor=sc; this.style.boxShadow='0 6px 20px '+sc+'33'; };
        card.onmouseout  = function(){ this.style.borderColor=''; this.style.boxShadow=''; };
      })(s.color);
    }
    grid.appendChild(card);
  });
  wrap.appendChild(lbl);
  wrap.appendChild(grid);
  sec.innerHTML = '';
  sec.appendChild(wrap);
}

// ============================================================
// ===== PIXABAY PHOTOS =====
// ============================================================
var PIXABAY_KEY = '55243884-4fdb989e52c2a46cb8564f68a'; // Replace with your Pixabay API key from pixabay.com/api/docs/
var phxPage=1, phxQ='', phxCat='', phxType='photo', phxBusy=false;

function initPhotos(){ phxPage=1;phxQ='';phxCat='';phxType='photo';document.getElementById('phxGrid').innerHTML='';loadPixabay(); }
function switchPhxTab(type,btn){
  phxType=type; phxPage=1;
  document.querySelectorAll('[id^="phxtab-"]').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  document.getElementById('phxGrid').innerHTML='';
  loadPixabay();
}
function setPhxCat(cat,btn){
  phxCat=cat; phxPage=1;
  document.querySelectorAll('#phxCats .conv-cat-btn').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  document.getElementById('phxGrid').innerHTML='';
  loadPixabay();
}
function searchPixabay(){ phxQ=document.getElementById('phxSearch').value.trim(); phxPage=1; document.getElementById('phxGrid').innerHTML=''; loadPixabay(); }
function loadMorePhx(){ phxPage++; loadPixabay(); }

function loadPixabay(){
  if(phxBusy) return; phxBusy=true;
  var grid=document.getElementById('phxGrid');
  var more=document.getElementById('phxMoreBtn');
  if(phxPage===1) grid.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text3)"><div class="spinner" style="width:32px;height:32px;margin:0 auto .5rem"></div></div>';
  var q=encodeURIComponent(phxQ||phxCat||'nature');
  var catP=(!phxQ&&phxCat)?('&category='+phxCat):'';
  var base=phxType==='video'?'https://pixabay.com/api/videos/':'https://pixabay.com/api/';
  var url=base+'?key='+PIXABAY_KEY+'&q='+q+'&per_page=20&page='+phxPage+'&safesearch=true'+catP;
  fetch(url).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status+' - Check Pixabay API key at pixabay.com/api/docs/'); return r.json(); })
  .then(function(data){
    if(phxPage===1) grid.innerHTML='';
    if(!data.hits||!data.hits.length){
      grid.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text3)">'+T('No results found.','لا توجد نتائج.')+'</div>';
      phxBusy=false; return;
    }
    if(phxType==='video'){
      data.hits.forEach(function(v){
        var thumb=v.videos.medium.thumbnail||v.videos.small.thumbnail;
        var div=document.createElement('div'); div.className='video-thumb';
        div.innerHTML='<img src="'+thumb+'" alt="video" loading="lazy">'
          +'<div class="video-play-icon">▶️</div>'
          +'<div class="video-overlay"><a href="'+v.pageURL+'" target="_blank" rel="noopener" class="photo-dl-btn">⬇️ Download</a></div>';
        div.onclick=function(){window.open(v.pageURL,'_blank');};
        grid.appendChild(div);
      });
    } else {
      data.hits.forEach(function(p){
        var tags=p.tags.split(',').slice(0,3).join(', ');
        var div=document.createElement('div'); div.className='photo-item';
        div.innerHTML='<img src="'+p.webformatURL+'" alt="photo" loading="lazy">'
          +'<div class="photo-overlay">'
          +'<span class="photo-tags">'+tags+'</span>'
          +'<a href="'+p.largeImageURL+'" target="_blank" rel="noopener" class="photo-dl-btn" onclick="event.stopPropagation()">⬇️ HD</a>'
          +'</div>';
        grid.appendChild(div);
      });
    }
    if(more) more.style.display=(data.totalHits>phxPage*20)?'block':'none';
    phxBusy=false;
  }).catch(function(e){
    // Fallback to Picsum Photos (no API key needed)
    console.log('Pixabay error, using Picsum fallback:', e.message);
    loadPicsumFallback(grid, more);
    phxBusy=false;
  });
}

function loadPicsumFallback(grid, more){
  // Use Picsum Photos as fallback - free, no API key
  if(phxPage===1) grid.innerHTML='';
  var seeds=['nature','city','tech','travel','animals','food','sports','business','architecture','people'];
  var baseNum = (phxPage-1)*20;
  for(var i=0;i<20;i++){
    var seed=baseNum+i+1;
    var w=800, h=600;
    var imgUrl='https://picsum.photos/seed/'+seed+'/'+w+'/'+h;
    var thumbUrl='https://picsum.photos/seed/'+seed+'/400/300';
    var div=document.createElement('div'); div.className='photo-item';
    (function(imgU, thumbU, s){
      div.innerHTML='<img src="'+thumbU+'" alt="photo '+s+'" loading="lazy">'
        +'<div class="photo-overlay">'
        +'<span class="photo-tags">Free Photo #'+s+'</span>'
        +'<a href="'+imgU+'" target="_blank" rel="noopener" class="photo-dl-btn" onclick="event.stopPropagation()">⬇️ HD</a>'
        +'</div>';
    })(imgUrl, thumbUrl, seed);
    grid.appendChild(div);
  }
  if(more) more.style.display='block';
  // Put note after the grid, not inside it
  var existingNote=document.getElementById('phx-fallback-note');
  if(!existingNote){
    var note=document.createElement('p');
    note.id='phx-fallback-note';
    note.style.cssText='text-align:center;font-size:.72rem;color:var(--text3);margin-top:1rem';
    note.innerHTML='📷 Photos by <a href="https://picsum.photos" target="_blank" style="color:var(--accent)">Picsum</a>';
    grid.parentNode.insertBefore(note, grid.nextSibling);
  }
}

// ============================================================
// ===== GUTENDEX — ENGLISH BOOKS =====
// ============================================================
var gutPage=1, gutQ='', gutTopic='';
function searchGutendex(){ gutQ=document.getElementById('gutSearch').value.trim(); gutTopic=''; gutPage=1; document.getElementById('gutGrid').innerHTML=''; loadGutendex(); }
function loadGutCat(topic,btn){
  gutTopic=topic; gutQ=''; gutPage=1;
  document.querySelectorAll('#gutCats .conv-cat-btn').forEach(function(b){b.classList.remove('active');}); btn.classList.add('active');
  document.getElementById('gutGrid').innerHTML=''; loadGutendex();
}
function loadMoreGut(){ gutPage++; loadGutendex(); }
function loadGutendex(){
  var grid=document.getElementById('gutGrid');
  var more=document.getElementById('gutMoreBtn');
  if(gutPage===1) grid.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:2rem"><div class="spinner" style="width:32px;height:32px;margin:0 auto"></div></div>';
  var url=gutQ?('https://gutendex.com/books/?search='+encodeURIComponent(gutQ)+'&page='+gutPage)
              :gutTopic?('https://gutendex.com/books/?topic='+encodeURIComponent(gutTopic)+'&page='+gutPage)
              :('https://gutendex.com/books/?page='+gutPage);
  fetch(url).then(function(r){return r.json();}).then(function(data){
    if(gutPage===1) grid.innerHTML='';
    if(!data.results||!data.results.length){grid.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text3)">No books found.</div>';return;}
    data.results.forEach(function(book){
      var cover=book.formats['image/jpeg']||null;
      var htmlUrl=book.formats['text/html']||book.formats['text/html; charset=utf-8']||null;
      var epubUrl=book.formats['application/epub+zip']||null;
      var pdfUrl=book.formats['application/pdf']||null;
      var author=book.authors.length?book.authors[0].name:'Unknown';
      var dlUrl=htmlUrl||epubUrl||pdfUrl||('https://www.gutenberg.org/ebooks/'+book.id);
      var card=document.createElement('div'); card.className='book-card';
      var cw=document.createElement('div'); cw.className='book-cover-wrap';
      if(cover){var img=document.createElement('img');img.src=cover;img.alt=book.title;img.onerror=function(){this.parentElement.textContent='📖';};cw.appendChild(img);}
      else cw.textContent='📖';
      var info=document.createElement('div'); info.className='book-info';
      info.innerHTML='<div class="book-title">'+book.title.substring(0,55)+'</div>'
        +'<div class="book-author">'+author.substring(0,30)+'</div>'
        +(book.download_count?'<div style="font-size:.65rem;color:var(--accent);font-weight:600">'+book.download_count.toLocaleString()+' downloads</div>':'');
      var acts=document.createElement('div'); acts.className='book-actions';
      acts.innerHTML='<a href="'+dlUrl+'" target="_blank" rel="noopener" class="book-btn read">📖 Read</a>'
        +(epubUrl?'<a href="'+epubUrl+'" target="_blank" rel="noopener" class="book-btn dl">EPUB</a>':'')
        +(pdfUrl?'<a href="'+pdfUrl+'" target="_blank" rel="noopener" class="book-btn dl">PDF</a>':'');
      info.appendChild(acts);
      card.appendChild(cw); card.appendChild(info);
      grid.appendChild(card);
    });
    if(more) more.style.display=data.next?'block':'none';
  }).catch(function(e){if(gutPage===1) grid.innerHTML='<div style="color:var(--red);text-align:center;padding:1rem">❌ '+e.message+'</div>';});
}

// ============================================================
// ===== ARABIC BOOKS — HINDAWI =====
// ============================================================
// ===== Arabic Books via Internet Archive API =====
var arBooks=[], arPage=1, arLoading=false, arTotalFound=0;
var AR_ROWS=20;

function loadArBooks(reset){
  var grid=document.getElementById('arGrid');
  if(!grid) return;
  if(reset){ arBooks=[]; arPage=1; grid.innerHTML=''; arTotalFound=0; }
  if(arLoading) return;
  arLoading=true;

  var q=(document.getElementById('arSearch')||{value:''}).value.trim();
  var query='language:ara AND mediatype:texts';
  if(q) query='('+q+') AND language:ara AND mediatype:texts';

  var start=(arPage-1)*AR_ROWS;
  var url='https://archive.org/advancedsearch.php'
    +'?q='+encodeURIComponent(query)
    +'&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=subject'
    +'&sort[]=downloads+desc'
    +'&rows='+AR_ROWS+'&start='+start+'&output=json';

  grid.insertAdjacentHTML('beforeend','<div id="arLoading" style="grid-column:1/-1;text-align:center;padding:1.5rem;color:var(--text3)">⏳ جاري تحميل الكتب من Internet Archive...</div>');

  fetch(url)
    .then(function(r){ return r.json(); })
    .then(function(data){
      var el=document.getElementById('arLoading');
      if(el) el.remove();
      var docs=(data.response&&data.response.docs)||[];
      arTotalFound=(data.response&&data.response.numFound)||0;
      docs.forEach(function(doc){
        var id=doc.identifier||''; if(!id) return;
        var title=doc.title||'بدون عنوان';
        var author=Array.isArray(doc.creator)?doc.creator.join(', '):(doc.creator||'مجهول');
        arBooks.push({
          id:id, t:title, a:author,
          cover:'https://archive.org/services/img/'+id,
          read:'https://archive.org/details/'+id,
          pdf:'https://archive.org/download/'+id+'/'+id+'.pdf'
        });
      });
      renderArGrid();
      arLoading=false;
      var moreBtn=document.getElementById('arMoreBtn');
      if(moreBtn){
        var loaded=arPage*AR_ROWS;
        var hasMore=loaded<arTotalFound;
        moreBtn.style.display=hasMore?'block':'none';
        if(hasMore) moreBtn.textContent='📚 تحميل المزيد ('+(arTotalFound-loaded)+' كتاب)';
      }
    })
    .catch(function(e){
      var el=document.getElementById('arLoading');
      if(el) el.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:1rem;color:var(--red)">⚠️ تعذر تحميل الكتب — تحقق من الإنترنت.</div>';
      arLoading=false;
    });
}

function renderArGrid(){
  var grid=document.getElementById('arGrid');
  if(!grid) return;
  var start=grid.querySelectorAll('.book-card').length;
  arBooks.slice(start).forEach(function(book){
    var card=document.createElement('div'); card.className='book-card';
    var cw=document.createElement('div'); cw.className='book-cover-wrap';
    var img=document.createElement('img');
    img.src=book.cover; img.alt=book.t; img.loading='lazy';
    img.onerror=function(){this.parentElement.innerHTML='<div style="font-size:2.5rem;display:flex;align-items:center;justify-content:center;height:100%;background:var(--accent-light)">📖</div>';};
    cw.appendChild(img);
    var info=document.createElement('div'); info.className='book-info'; info.style.cssText='direction:rtl;text-align:right';
    info.innerHTML='<div class="book-title" title="'+book.t+'">'+book.t+'</div>'
      +'<div class="book-author">'+book.a+'</div>'
      +'<span class="tag" style="display:inline-block;margin:.2rem 0;font-size:.68rem">🗄️ Archive.org</span>';
    var acts=document.createElement('div'); acts.className='book-actions'; acts.style.direction='ltr';
    acts.innerHTML='<a href="'+book.read+'" target="_blank" rel="noopener" class="book-btn read">📖 اقرأ</a>'
      +'<a href="'+book.pdf+'" target="_blank" rel="noopener" class="book-btn dl">⬇️ PDF</a>';
    info.appendChild(acts);
    card.appendChild(cw); card.appendChild(info);
    grid.appendChild(card);
  });
}
function filterArCat(cat,btn){
  document.querySelectorAll('#arCats .conv-cat-btn').forEach(function(b){b.classList.remove('active');});
  if(btn) btn.classList.add('active');
  var searchEl=document.getElementById('arSearch');
  if(searchEl) searchEl.value=(cat==='الكل'?'':cat);
  loadArBooks(true);
}
function filterArBooks(){
  clearTimeout(window._arSearchTimer);
  window._arSearchTimer=setTimeout(function(){ loadArBooks(true); }, 500);
}
function renderArBooks(){ renderArGrid(); }
function switchLibTab(tab,btn){
  document.querySelectorAll('[id^="libtab"]').forEach(function(b){b.classList.remove('active');}); btn.classList.add('active');
  document.getElementById('lib-en').style.display=tab==='en'?'':'none';
  document.getElementById('lib-ar').style.display=tab==='ar'?'':'none';
  if(tab==='ar' && !arBooks.length) loadArBooks(true);
  if(tab==='en' && !document.querySelector('#gutGrid .book-card')) loadGutendex();
}

function initIslam(){
  var btn=document.getElementById('isltab-prayer');
  switchIslamTab('prayer', btn);
}
function switchIslamTab(tab,btn){
  islamTab=tab;
  document.querySelectorAll('[id^="isltab-"]').forEach(function(b){b.classList.remove('active');});
  if(btn) btn.classList.add('active');
  var area=document.getElementById('islamContent');
  if(tab==='prayer') renderIslamPrayer(area);
  else if(tab==='hijri') renderIslamHijri(area);
  else if(tab==='adhkar') renderIslamAdhkar(area);
  else if(tab==='tasbih') renderIslamTasbih(area);
  else if(tab==='quran') renderIslamQuran(area);
}

var PR={
  mideast:[['Mecca','Saudi Arabia'],['Medina','Saudi Arabia'],['Riyadh','Saudi Arabia'],['Jeddah','Saudi Arabia'],['Cairo','Egypt'],['Alexandria','Egypt'],['Giza','Egypt'],['Dubai','UAE'],['Abu Dhabi','UAE'],['Doha','Qatar'],['Kuwait City','Kuwait'],['Manama','Bahrain'],['Muscat','Oman'],['Amman','Jordan'],['Baghdad','Iraq'],['Basra','Iraq'],['Beirut','Lebanon'],['Damascus','Syria'],['Sanaa','Yemen'],['Jerusalem','Palestine'],['Gaza','Palestine'],['Istanbul','Turkey'],['Ankara','Turkey'],['Izmir','Turkey'],['Tehran','Iran'],['Mashhad','Iran']],
  europe:[['London','UK'],['Birmingham','UK'],['Manchester','UK'],['Bradford','UK'],['Paris','France'],['Marseille','France'],['Lyon','France'],['Berlin','Germany'],['Hamburg','Germany'],['Munich','Germany'],['Frankfurt','Germany'],['Amsterdam','Netherlands'],['Rotterdam','Netherlands'],['Brussels','Belgium'],['Stockholm','Sweden'],['Oslo','Norway'],['Copenhagen','Denmark'],['Helsinki','Finland'],['Madrid','Spain'],['Barcelona','Spain'],['Rome','Italy'],['Milan','Italy'],['Vienna','Austria'],['Zurich','Switzerland'],['Warsaw','Poland'],['Budapest','Hungary'],['Bucharest','Romania'],['Athens','Greece'],['Moscow','Russia'],['Kazan','Russia']],
  africa:[['Casablanca','Morocco'],['Rabat','Morocco'],['Marrakech','Morocco'],['Algiers','Algeria'],['Oran','Algeria'],['Tunis','Tunisia'],['Tripoli','Libya'],['Khartoum','Sudan'],['Lagos','Nigeria'],['Kano','Nigeria'],['Abuja','Nigeria'],['Nairobi','Kenya'],['Addis Ababa','Ethiopia'],['Dakar','Senegal'],['Accra','Ghana'],['Mogadishu','Somalia'],['Djibouti City','Djibouti'],['Johannesburg','South Africa'],['Cape Town','South Africa'],['Dar es Salaam','Tanzania'],['Kampala','Uganda'],['Antananarivo','Madagascar']],
  asia:[['Islamabad','Pakistan'],['Karachi','Pakistan'],['Lahore','Pakistan'],['Peshawar','Pakistan'],['Dhaka','Bangladesh'],['Chittagong','Bangladesh'],['Kuala Lumpur','Malaysia'],['Penang','Malaysia'],['Jakarta','Indonesia'],['Surabaya','Indonesia'],['Bandung','Indonesia'],['Singapore','Singapore'],['Bangkok','Thailand'],['Manila','Philippines'],['Colombo','Sri Lanka'],['Kabul','Afghanistan'],['Tashkent','Uzbekistan'],['Almaty','Kazakhstan'],['New Delhi','India'],['Mumbai','India'],['Hyderabad','India'],['Kolkata','India']],
  americas:[['New York','US'],['Los Angeles','US'],['Chicago','US'],['Houston','US'],['Detroit','US'],['Dearborn','US'],['Jersey City','US'],['Toronto','Canada'],['Montreal','Canada'],['Vancouver','Canada'],['Calgary','Canada'],['Mexico City','Mexico'],['Buenos Aires','Argentina'],['Sao Paulo','Brazil'],['Lima','Peru'],['Bogota','Colombia'],['Santiago','Chile'],['Caracas','Venezuela']],
  china:[['Urumqi','China'],['Kashgar','China'],['Turpan','China'],['Hotan','China'],['Lanzhou','China'],['Xian','China'],['Beijing','China'],['Shanghai','China'],['Guangzhou','China'],['Yinchuan','China'],['Linxia','China'],['Chengdu','China']]
};

function renderIslamPrayer(area){
  var html='<div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:.6rem" id="prRegBtns">'
    +'<button class="conv-cat-btn active" onclick="showPrayerRegion(\'mideast\',this)">🌙 Middle East</button>'
    +'<button class="conv-cat-btn" onclick="showPrayerRegion(\'europe\',this)">🇪🇺 Europe</button>'
    +'<button class="conv-cat-btn" onclick="showPrayerRegion(\'africa\',this)">🌍 Africa</button>'
    +'<button class="conv-cat-btn" onclick="showPrayerRegion(\'asia\',this)">🌏 Asia</button>'
    +'<button class="conv-cat-btn" onclick="showPrayerRegion(\'americas\',this)">🌎 Americas</button>'
    +'<button class="conv-cat-btn" onclick="showPrayerRegion(\'china\',this)">🇨🇳 China</button>'
    +'</div>'
    +'<div id="prCitiesGrid" style="display:flex;flex-wrap:wrap;gap:.3rem;margin-bottom:.8rem"></div>'
    +'<div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.7rem">'
    +'<div style="flex:1;min-width:130px"><label class="fl">' + T('City:','المدينة:') + '</label><input class="fi" id="isl_city" type="text" placeholder="Cairo"></div>'
    +'<div style="flex:1;min-width:130px"><label class="fl">' + T('Country:','الدولة:') + '</label><input class="fi" id="isl_country" type="text" placeholder="Egypt"></div>'

    +'</div>'
    +'<div style="display:flex;gap:.4rem;margin-bottom:.8rem;flex-wrap:wrap">'
    +'<button class="btn-p" style="width:auto;padding:9px 16px;margin:0" onclick="fetchIslamPrayer()">🕌 ' + T('Get Prayer Times','جلب المواقيت') + '</button>'
    +'<button class="btn-s" style="width:auto;padding:9px 16px;margin:0" onclick="autoDetectCity()">📍 ' + T('Auto-Detect','كشف تلقائي') + '</button>'
    +'</div>'
    +'<div id="isl_prayer_result"></div>';
  area.innerHTML = html;
  setTimeout(function(){
    var btn=document.querySelector('#prRegBtns .conv-cat-btn');
    if(btn) showPrayerRegion('mideast',btn);
    autoDetectCity();
  },50);
}

function showPrayerRegion(region,btn){
  document.querySelectorAll('#prRegBtns .conv-cat-btn').forEach(function(b){b.classList.remove('active');});
  if(btn) btn.classList.add('active');
  var cities=PR[region]||[];
  var grid=document.getElementById('prCitiesGrid');
  if(!grid) return;
  grid.innerHTML='';
  cities.forEach(function(cc){
    var b=document.createElement('button'); b.className='prayer-city-btn'; b.textContent=cc[0];
    (function(city,country){ b.onclick=function(){ var c=document.getElementById('isl_city');var co=document.getElementById('isl_country');if(c)c.value=city;if(co)co.value=country;fetchIslamPrayer(); }; })(cc[0],cc[1]);
    grid.appendChild(b);
  });
}

function autoDetectCity(){
  fetch('https://ipapi.co/json/').then(function(r){return r.json();}).then(function(d){
    if(d.city){var c=document.getElementById('isl_city');var co=document.getElementById('isl_country');if(c)c.value=d.city;if(co)co.value=d.country_name||'';fetchIslamPrayer();}
  }).catch(function(){});
}

function fetchIslamPrayer(){
  var city=((document.getElementById('isl_city')||{}).value||'').trim();
  var country=((document.getElementById('isl_country')||{}).value||'').trim();
  var method=((document.getElementById('isl_method')||{}).value)||'5';
  var r=document.getElementById('isl_prayer_result');
  if(!city||!r) return;
  r.innerHTML='<div class="loading-box"><div class="spinner"></div></div>';
  fetch('https://api.aladhan.com/v1/timingsByCity?city='+encodeURIComponent(city)+'&country='+encodeURIComponent(country)+'&method='+method)
  .then(function(res){return res.json();})
  .then(function(data){
    if(data.code!==200) throw new Error('City not found');
    var t=data.data.timings, d=data.data.date;
    var prayers=[{n:'Fajr',na:'الفجر',t:t.Fajr,i:'🌙'},{n:'Sunrise',na:'الشروق',t:t.Sunrise,i:'🌅'},{n:'Dhuhr',na:'الظهر',t:t.Dhuhr,i:'☀️'},{n:'Asr',na:'العصر',t:t.Asr,i:'🌤️'},{n:'Maghrib',na:'المغرب',t:t.Maghrib,i:'🌇'},{n:'Isha',na:'العشاء',t:t.Isha,i:'🌙'}];
    var now=new Date(); var nowMin=now.getHours()*60+now.getMinutes(); var nextP=null;
    prayers.forEach(function(p){var pts=p.t.split(':').map(Number);if(!nextP&&pts[0]*60+pts[1]>nowMin)nextP=p.n;});
    var html='<div class="prayer-card"><div style="text-align:center;padding:.5rem 0 .8rem;border-bottom:1px solid var(--border);margin-bottom:.5rem"><div style="font-weight:800;font-size:1rem;color:var(--accent)">'+city+(country?', '+country:'')+'</div><div style="font-size:.75rem;color:var(--text3);margin-top:.2rem">'+d.readable+' &mdash; '+d.hijri.day+' '+d.hijri.month.en+' '+d.hijri.year+' AH</div></div>';
    prayers.forEach(function(p){
      var isNext=(p.n===nextP);
      html+='<div class="prayer-row" style="'+(isNext?'background:var(--accent-light);border-radius:8px;padding:.4rem .7rem;margin:.15rem 0':'')+'"><span class="prayer-name">'+p.i+' '+(lang==='ar'?p.na:p.n)+(isNext?' <span style="font-size:.65rem;background:var(--accent);color:#fff;padding:1px 6px;border-radius:10px">Next</span>':'')+'</span><span class="prayer-time">'+p.t+'</span></div>';
    });
    r.innerHTML=html+'</div>';
  }).catch(function(e){ r.innerHTML='<p style="color:var(--red);font-size:.82rem">&#10060; '+T('City not found. Try the English name.','المدينة غير موجودة. جرب الاسم بالإنجليزي.')+'</p>'; });
}

function renderIslamHijri(area){
  area.innerHTML='<div class="fg"><label class="fl">'+T('Gregorian Date:','التاريخ الميلادي:')+'</label><input class="fi" type="date" id="isl_hijri_inp" value="'+new Date().toISOString().split('T')[0]+'"></div><button class="btn-p" onclick="convertIslamHijri()">&#128197; '+T('Convert','تحويل')+'</button><div id="isl_hijri_r" style="margin-top:1rem"></div>';
  convertIslamHijri();
}
function convertIslamHijri(){
  var date=((document.getElementById('isl_hijri_inp')||{}).value)||'';
  if(!date) return;
  var r=document.getElementById('isl_hijri_r');
  var parts=date.split('-');
  r.innerHTML='<div class="loading-box"><div class="spinner"></div></div>';
  fetch('https://api.aladhan.com/v1/gToH/'+parts[2]+'-'+parts[1]+'-'+parts[0])
  .then(function(res){return res.json();})
  .then(function(json){
    if(json.code!==200) throw new Error('Error');
    var h=json.data.hijri, g=json.data.gregorian;
    r.innerHTML='<div class="ua-info"><div class="ua-row"><span class="ua-label">'+T('Gregorian','ميلادي')+'</span><span class="ua-value">'+g.date+' ('+g.weekday.en+')</span></div><div class="ua-row"><span class="ua-label">'+T('Hijri','هجري')+'</span><span class="ua-value">'+h.date+'</span></div><div class="ua-row"><span class="ua-label">Month</span><span class="ua-value">'+h.month.en+' / '+h.month.ar+'</span></div><div class="ua-row"><span class="ua-label">Year</span><span class="ua-value">'+h.year+' AH</span></div><div class="ua-row"><span class="ua-label">Day</span><span class="ua-value">'+h.weekday.en+' / '+h.weekday.ar+'</span></div></div>';
  }).catch(function(){ document.getElementById('isl_hijri_r').innerHTML='<p style="color:var(--red)">Error</p>'; });
}

var ADHKAR=[
  {c:'صباح',t:'أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',m:'Morning Dhikr',n:1},
  {c:'مساء',t:'أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له.',m:'Evening Dhikr',n:1},
  {c:'تسبيح',t:'سبحان الله وبحمده، سبحان الله العظيم.',m:'Glory be to Allah and His praise.',n:100},
  {c:'استغفار',t:'أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه.',m:'I seek forgiveness from Allah.',n:3},
  {c:'صلاة',t:'اللهم صل وسلم على نبينا محمد.',m:'O Allah, send prayers upon our Prophet Muhammad.',n:10},
  {c:'تهليل',t:'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير.',m:'None has the right to be worshipped but Allah alone.',n:100},
  {c:'صباح',t:'اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور.',m:'Morning supplication.',n:1},
  {c:'مساء',t:'أعوذ بكلمات الله التامات من شر ما خلق.',m:'I seek refuge in the perfect words of Allah.',n:3},
];
function renderIslamAdhkar(area){
  area.innerHTML='<div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:.8rem" id="adhkarBtns">'
    +'<button class="conv-cat-btn active" onclick="filterAdhkar(\'الكل\',this)">الكل</button>'
    +'<button class="conv-cat-btn" onclick="filterAdhkar(\'صباح\',this)">صباح</button>'
    +'<button class="conv-cat-btn" onclick="filterAdhkar(\'مساء\',this)">مساء</button>'
    +'<button class="conv-cat-btn" onclick="filterAdhkar(\'تسبيح\',this)">تسبيح</button>'
    +'<button class="conv-cat-btn" onclick="filterAdhkar(\'استغفار\',this)">استغفار</button>'
    +'</div><div id="adhkar_list"></div>';
  renderAdhkarList('الكل');
}
function filterAdhkar(cat,btn){
  document.querySelectorAll('#adhkarBtns .conv-cat-btn').forEach(function(b){b.classList.remove('active');}); btn.classList.add('active');
  renderAdhkarList(cat);
}
function renderAdhkarList(cat){
  var list=cat==='الكل'?ADHKAR:ADHKAR.filter(function(a){return a.c===cat;});
  var html='';
  list.forEach(function(a){
    html+='<div class="adhkar-card"><div style="font-size:.7rem;font-weight:700;color:var(--accent);text-align:center;margin-bottom:.5rem">&#128397; '+a.c+(a.n>1?' &times; '+a.n:'')+'</div><div class="adhkar-text">'+a.t+'</div><div class="adhkar-meaning">'+a.m+'</div></div>';
  });
  document.getElementById('adhkar_list').innerHTML=html;
}

function renderIslamTasbih(area){
  tasbihCount=0; tasbihSession=0;
  area.innerHTML='<div style="text-align:center"><p style="font-size:.85rem;color:var(--text3);margin-bottom:.5rem">'+T('Click to count your dhikr','اضغط لعد أذكارك')+'</p>'
    +'<div class="tasbih-circle" onclick="tasbihTap()"><div class="tasbih-num" id="tsNum">0</div><div style="font-size:.78rem;color:rgba(255,255,255,.8);margin-top:.3rem">&#128397; Tasbih</div></div>'
    +'<div style="display:flex;gap:.5rem;justify-content:center;margin-top:.5rem"><span class="game-stat">Target: <b id="tsTarget">33</b></span><span class="game-stat">Session: <b id="tsSession">0</b></span></div>'
    +'<div style="display:flex;gap:.4rem;justify-content:center;margin-top:.6rem">'
    +'<button class="conv-cat-btn" onclick="setTasbihTarget(33)">33</button>'
    +'<button class="conv-cat-btn" onclick="setTasbihTarget(100)">100</button>'
    +'<button class="conv-cat-btn" onclick="setTasbihTarget(1000)">1000</button>'
    +'</div>'
    +'<button class="btn-s" style="max-width:160px;margin:.6rem auto 0" onclick="tasbihReset()">&#128260; Reset</button></div>';
}
function tasbihTap(){
  tasbihCount++; tasbihSession++;
  var n=document.getElementById('tsNum'); var s=document.getElementById('tsSession');
  if(n) n.textContent=tasbihCount;
  if(s) s.textContent=tasbihSession;
  if(tasbihCount===tasbihTarget){
    var c=document.querySelector('.tasbih-circle');
    if(c){c.style.background='linear-gradient(135deg,var(--green),#059669)';setTimeout(function(){if(c)c.style.background='';},800);}
    if(navigator.vibrate) navigator.vibrate(100);
  }
}
function setTasbihTarget(n){tasbihTarget=n;var t=document.getElementById('tsTarget');if(t)t.textContent=n;}
function tasbihReset(){tasbihCount=0;tasbihSession=0;var n=document.getElementById('tsNum');if(n)n.textContent=0;var s=document.getElementById('tsSession');if(s)s.textContent=0;}

var QURAN_STATIONS=[
  {name:'&#127946; Cairo Quran Radio — إذاعة القرآن الكريم',country:'Egypt 🇪🇬',url:'https://stream.radiojar.com/quran'},
  {name:'&#128248; Abdel Basset Abdel Samad — عبد الباسط عبد الصمد',country:'Egypt 🇪🇬 — Classic',url:'https://media.sd.ma/assabile/hq/AbdulBasit_AbdulSamad.mp3'},
  {name:'Makkah Live — مكة المكرمة',country:'Saudi Arabia 🇸🇦',url:'https://Quraan.mqstream.net/Quran.mp3'},
  {name:'Al-Azhar Radio — الأزهر الشريف',country:'Egypt 🇪🇬',url:'https://live.alazharradio.gov.eg:8000/live.mp3'},
  {name:'Madinah Radio — المدينة المنورة',country:'Saudi Arabia 🇸🇦',url:'https://stream.radiojar.com/0tpy1h0kxtzuv'},
  {name:'Qatar Quran Radio — قطر',country:'Qatar 🇶🇦',url:'https://n05.radiojar.com/8s5u5txa2tvuv'},
  {name:'Islam Channel UK',country:'United Kingdom 🇬🇧',url:'https://uk3.internet-radio.com:8332/live'},
];
function renderIslamQuran(area){
  var html='<div class="radio-grid" id="qrGrid">';
  QURAN_STATIONS.forEach(function(s,i){
    html+='<div class="radio-card" id="qrc'+i+'">'
      +'<div class="radio-name">&#128214; '+s.name+'</div>'
      +'<div class="radio-tags">'+s.country+'</div>'
      +'<div class="radio-ctrl"><button class="radio-play" onclick="playQR(\''+s.url.replace(/'/g,'%27')+'\',\''+s.name+'\','+i+')">&#9654;</button></div>'
      +'</div>';
  });
  html+='</div><div id="qr_np" style="display:none;background:var(--green-light);border:1.5px solid #6ee7b7;border-radius:12px;padding:1rem;margin-top:1rem;text-align:center">'
    +'<div style="font-size:.74rem;color:var(--green);font-weight:700">&#128266; Now Playing</div>'
    +'<div id="qr_np_name" style="font-size:.95rem;font-weight:800;margin:.3rem 0"></div>'
    +'<button class="radio-play" onclick="stopQR()" style="margin:0 auto;background:var(--red)">&#9209;</button>'
    +'</div><audio id="quranAudio"></audio>';
  area.innerHTML=html;
}
function playQR(url,name,idx){
  playGlobalRadio(url,name,'Quran Radio');
  document.querySelectorAll('[id^="qrc"]').forEach(function(c){c.classList.remove('playing');});
  var card=document.getElementById('qrc'+idx); if(card) card.classList.add('playing');
}
function stopQR(){
  var a=document.getElementById('quranAudio'); if(a){a.pause();a.src='';}
  document.querySelectorAll('[id^="qrc"]').forEach(function(c){c.classList.remove('playing');});
  var np=document.getElementById('qr_np'); if(np) np.style.display='none';
}

// ============================================================
// INIT — runs when page loads
// ============================================================
function startApp(){
  renderTools();
  initViewToggle();
  renderHomeSections();
}
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',startApp);
} else {
  startApp();
}


// ============================================================
// ===== TOOLS PAGE =====
// ============================================================
var tpCat='all', tpShowFavs=false, tpView='large';

function initToolsPage(){
  tpCat='all'; tpShowFavs=false;
  // Reset category tabs
  document.querySelectorAll('#toolsPageCats .cat-tab').forEach(function(b){b.classList.remove('active');});
  var firstCat=document.querySelector('#toolsPageCats .cat-tab');
  if(firstCat) firstCat.classList.add('active');
  renderToolsPage();
}

function renderToolsPage(){
  var q=((document.getElementById('toolsPageSearch')||{}).value||'').toLowerCase().trim();
  var list=TOOLS;
  if(tpShowFavs){
    list=TOOLS.filter(function(t){return favorites.includes(t.id);});
  } else {
    if(tpCat!=='all') list=list.filter(function(t){return t.cat===tpCat;});
    if(q) list=list.filter(function(t){return t.name[lang].toLowerCase().includes(q)||t.desc[lang].toLowerCase().includes(q);});
  }
  var cnt=document.getElementById('tp-toolCount');
  if(cnt) cnt.textContent=T(list.length+' tools',list.length+' أداة');
  var grid=document.getElementById('toolsPageGrid');
  if(!grid) return;
  // Apply view
  grid.classList.remove('view-small','view-list');
  if(tpView==='small') grid.classList.add('view-small');
  if(tpView==='list') grid.classList.add('view-list');
  grid.innerHTML='';
  if(!list.length){
    grid.innerHTML='<div style="grid-column:1/-1;text-align:center;color:var(--text3);padding:3rem">'+T('No tools found.','لا توجد أدوات.')+'</div>';
    return;
  }
  list.forEach(function(t){
    var isFav=favorites.includes(t.id);
    var card=document.createElement('div'); card.className='tool-card';
    var favId=t.id;
    var favBtnEl=document.createElement('button'); favBtnEl.className='fav-btn'+(isFav?' active':'');
    favBtnEl.innerHTML=isFav?'❤️':'🤍';
    favBtnEl.onclick=function(e){e.stopPropagation();toggleFav(favId,e);renderToolsPage();};
    var iconEl=document.createElement('div'); iconEl.className='t-icon-w'; iconEl.style.background=t.color; iconEl.textContent=t.icon;
    var nameEl=document.createElement('div'); nameEl.className='t-name'; nameEl.textContent=t.name[lang];
    var descEl=document.createElement('div'); descEl.className='t-desc'; descEl.textContent=t.desc[lang];
    var openEl=document.createElement('a'); openEl.className='t-open'; openEl.textContent=lang==='en'?'Open →':'افتح ←';
    var _s=TOOL_SLUGS[favId];
    openEl.href=_s?'/tools/'+_s:'#tool-'+favId;
    if(!_s){openEl.onclick=function(e){e.preventDefault();location.hash='tool-'+favId;};}
    card.appendChild(favBtnEl); card.appendChild(iconEl); card.appendChild(nameEl); card.appendChild(descEl); card.appendChild(openEl);
    grid.appendChild(card);
  });
}

function toolsPageFilter(cat,btn){
  tpCat=cat; tpShowFavs=false;
  document.querySelectorAll('#toolsPageCats .cat-tab').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  var favBtn=document.getElementById('tp-favBtn');
  if(favBtn){favBtn.style.background='';favBtn.style.color='';}
  renderToolsPage();
}
function toolsPageSearch_(){ renderToolsPage(); }
function setTPView(v,btn){
  tpView=v;
  document.querySelectorAll('[id^="tp-vt-"]').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  renderToolsPage();
}
function showTPFavorites(){
  tpShowFavs=!tpShowFavs;
  var btn=document.getElementById('tp-favBtn');
  if(btn){btn.style.background=tpShowFavs?'var(--accent)':'';btn.style.color=tpShowFavs?'#fff':'';}
  renderToolsPage();
}


// ===== openTool: hero quick-chip shortcut — goes directly to tool =====
function openTool(id){
  openToolPage(id);
}

// ===== TOOL PAGE =====
function openToolPage(id){
  const t=TOOLS.find(x=>x.id===id);if(!t)return;
  const tags=(t.tags?.[lang]||[]).map(tg=>`<span class="tag">${tg}</span>`).join('');
  const wMsg=lang==='en'?`<div style="background:var(--green-light);border:1px solid #6ee7b7;border-radius:9px;padding:9px 12px;font-size:.78rem;color:#065f46;margin-bottom:.8rem;text-align:center;font-weight:600">👋 Welcome! We're happy to have you here. Enjoy your experience!</div>`:`<div style="background:var(--green-light);border:1px solid #6ee7b7;border-radius:9px;padding:9px 12px;font-size:.78rem;color:#065f46;margin-bottom:.8rem;text-align:center;font-weight:600;direction:rtl">👋 أهلاً بيك! مبسوطين بوجودك معانا ونتمنى لك تجربة ممتعة!</div>`;
  document.getElementById('toolPageInner').innerHTML=`
    <button class="back-btn" onclick="location.hash='tools'">← ${T('Back to Tools','العودة للأدوات')}</button>
    ${wMsg}
    <div class="ad-strip" style="margin-bottom:1rem"><strong>📢 Ad</strong> — ${T('Advertisement space','مساحة إعلانية')}</div>
    <div class="tp-header">
      <div class="tp-icon">${t.icon}</div>
      <div class="tp-name">${t.name[lang]}</div>
      <div class="tp-desc">${t.desc[lang]}</div>
      <div class="tp-tags">${tags}</div>
    </div>
    <div class="tool-body" id="tbInner">${buildUI(id)}</div>
    <div class="ad-strip" style="margin-top:1rem"><strong>📢 Ad</strong> — ${T('Advertisement space','مساحة إعلانية')}</div>`;
  showPage('tool');
  if(id==='worldclock')startClock();
  if(id==='pdf2txt'&&!window.pdf2txtInit){window.pdf2txtInit=true;}
  if(id==='passgen')genPass();
  if(id==='colorpicker')initSwatches();
  if(id==='qrcode')updateQRF();
  if(id==='invoice')initInvoice();
  if(id==='useragent')detectUA();
  if(id==='fancytext'){ftActiveTab='styles';setTimeout(generateFancy,50);setTimeout(renderFTSymbols,60);}
  if(id==='tafqeet'){setTimeout(doTafqeet,50);}
}

// ===== BUILD UI =====
function buildUI(id){
  switch(id){

  case 'pdf2txt': return `
    <div class="drop-zone" id="pdfDZ" onclick="document.getElementById('pdfInp').click()"
      ondragover="e=event;e.preventDefault();this.classList.add('drag-over')"
      ondragleave="this.classList.remove('drag-over')"
      ondrop="e=event;e.preventDefault();this.classList.remove('drag-over');document.getElementById('pdfInp').files=e.dataTransfer.files;handlePDF({files:e.dataTransfer.files})">
      <input type="file" id="pdfInp" accept=".pdf" onchange="handlePDF(this)">
      <span class="dz-icon">📄</span>
      <div class="dz-title">${T('Drag & Drop your PDF here','اسحب وأفلت ملف PDF هنا')}</div>
      <div class="dz-sub">${T('or click to browse files','أو اضغط لتصفح الملفات')}</div>
      <button class="dz-btn" onclick="event.stopPropagation();document.getElementById('pdfInp').click()">📂 ${T('Select PDF File','اختيار ملف PDF')}</button>
    </div>
    <div class="file-bar" id="pdfBar">
      <div><div class="file-bar-name" id="pdfBName"></div><div class="file-bar-size" id="pdfBSize"></div></div>
      <span style="font-size:.8rem;color:var(--green);font-weight:700">✅ ${T('Ready','جاهز')}</span>
    </div>
    <div class="prog-wrap" id="pdfProg"><div class="prog-lbl" id="pdfProgLbl">${T('Processing...','جاري المعالجة...')}</div><div class="prog-track"><div class="prog-fill" id="pdfProgFill"></div></div></div>
    <div id="pdfNote" style="display:none" class="info-note">💡 ${T('Extracts all text from your PDF as .txt file with full Arabic & English support. Works 100% offline and private.','يستخرج كل النص من PDF كملف .txt مع دعم كامل للعربي والإنجليزي. يعمل بدون إنترنت وبخصوصية 100%.')}</div>
    <button class="btn-p" id="pdfBtn" style="display:none" onclick="doPDF2TXT()">⚡ ${T('Extract Text (TXT)','استخراج النص (TXT)')}</button>
    <div id="pdfDone" style="display:none" class="success-note">✅ ${T('Conversion complete! Your download should start automatically.','اكتمل التحويل! سيبدأ التنزيل تلقائياً.')}</div>`;

  case 'word2pdf': return `
    <div class="drop-zone" id="wDZ" onclick="document.getElementById('wInp').click()"
      ondragover="e=event;e.preventDefault();this.classList.add('drag-over')"
      ondragleave="this.classList.remove('drag-over')"
      ondrop="e=event;e.preventDefault();this.classList.remove('drag-over');document.getElementById('wInp').files=e.dataTransfer.files;handleWord({files:e.dataTransfer.files})">
      <input type="file" id="wInp" accept=".docx,.doc" onchange="handleWord(this)">
      <span class="dz-icon">📝</span>
      <div class="dz-title">${T('Drag & Drop your Word file here','اسحب وأفلت ملف Word هنا')}</div>
      <div class="dz-sub">.doc / .docx</div>
      <button class="dz-btn" onclick="event.stopPropagation();document.getElementById('wInp').click()">📂 ${T('Select Word File','اختيار ملف Word')}</button>
    </div>
    <div class="file-bar" id="wBar">
      <div><div class="file-bar-name" id="wBName"></div><div class="file-bar-size" id="wBSize"></div></div>
      <span style="font-size:.8rem;color:var(--green);font-weight:700">✅ ${T('Ready','جاهز')}</span>
    </div>
    <div class="prog-wrap" id="wProg"><div class="prog-lbl">${T('Reading file...','جاري قراءة الملف...')}</div><div class="prog-track"><div class="prog-fill" id="wProgFill"></div></div></div>
    <div id="wPreviewWrap" style="display:none;margin-top:1rem">
      <div style="font-size:.8rem;font-weight:700;color:var(--text2);margin-bottom:.5rem">👁️ ${T('Preview','معاينة')}</div>
      <div id="wPreview" style="background:var(--bg);border:1.5px solid var(--border);border-radius:9px;padding:1rem;max-height:320px;overflow-y:auto;font-size:.83rem;line-height:1.75;color:var(--text2)"></div>
      <div class="info-note">💡 ${T('Click "Open Print Dialog" then choose "Save as PDF" to download as PDF.','اضغط "فتح نافذة الطباعة" ثم اختر "حفظ كـ PDF" لتنزيل الملف.')}</div>
    </div>
    <button class="btn-p" id="wBtn" style="display:none" onclick="doWord2PDF()">👁️ ${T('Open Print Dialog','فتح نافذة الطباعة')}</button>`;

  case 'imgconvert': return `
    <div class="drop-zone" onclick="document.getElementById('imgCI').click()">
      <input type="file" id="imgCI" accept="image/*" onchange="loadIC(this)">
      <span class="dz-icon">🖼️</span><div class="dz-title">${T('Upload Image','ارفع صورة')}</div><div class="dz-sub">JPG, PNG, WebP, BMP, GIF</div>
      <button class="dz-btn" onclick="event.stopPropagation();document.getElementById('imgCI').click()">📂 ${T('Select Image','اختيار صورة')}</button>
    </div>
    <img id="imgCPrev" class="img-prev" alt="">
    <div class="fg" style="margin-top:.9rem"><label class="fl">${T('Convert to:','تحويل إلى:')}</label>
      <select class="fsel" id="imgCFmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option><option value="image/bmp">BMP</option></select>
    </div>
    <button class="btn-p" onclick="convertImg()">⚡ ${T('Convert & Download','تحويل وتنزيل')}</button>`;

  case 'imgcompress': return `
    <div class="drop-zone" onclick="document.getElementById('imgCmpI').click()">
      <input type="file" id="imgCmpI" accept="image/jpeg,image/png,image/webp" onchange="loadComp(this)">
      <span class="dz-icon">📦</span><div class="dz-title">${T('Upload Image','ارفع صورة')}</div>
      <button class="dz-btn" onclick="event.stopPropagation();document.getElementById('imgCmpI').click()">📂 ${T('Select Image','اختيار صورة')}</button>
    </div>
    <img id="imgCmpPrev" class="img-prev" alt="">
    <div class="fg" style="margin-top:.9rem"><label class="fl">${T('Quality:','الجودة:')} <span id="qV">75</span>%</label>
      <input class="frange" type="range" min="10" max="100" value="75" id="qS" oninput="document.getElementById('qV').textContent=this.value">
    </div>
    <div id="cmpStat" style="display:none">
      <div class="stat-r"><span>${T('Original','الأصلي')}</span><span class="sv" id="origSz">—</span></div>
      <div class="stat-r"><span>${T('Compressed','المضغوط')}</span><span class="sv" id="cmpSz">—</span></div>
      <div class="stat-r"><span>${T('Saved','وُفِّر')}</span><span class="sv" id="savPct">—</span></div>
    </div>
    <button class="btn-p" onclick="compressImg()">⚡ ${T('Compress & Download','ضغط وتنزيل')}</button>`;

  case 'svg2png': return `
    <div class="drop-zone" onclick="document.getElementById('svgI').click()">
      <input type="file" id="svgI" accept=".svg,image/svg+xml" onchange="loadSVG(this)">
      <span class="dz-icon">📐</span><div class="dz-title">${T('Upload SVG','ارفع SVG')}</div>
      <button class="dz-btn" onclick="event.stopPropagation();document.getElementById('svgI').click()">📂 ${T('Select SVG','اختيار SVG')}</button>
    </div>
    <div class="fg" style="margin-top:.9rem"><label class="fl">${T('Output Width (px):','عرض الإخراج:')}</label>
      <input class="fi" type="number" value="512" id="svgW" min="32" max="4096">
    </div>
    <button class="btn-p" onclick="doSVG()">⚡ ${T('Convert to PNG','تحويل إلى PNG')}</button>
    <canvas id="svgCv" style="display:none"></canvas>`;

  case 'colorpicker': return `
    <div class="fg"><label class="fl">${T('Pick a color:','اختر لوناً:')}</label>
      <input class="fcolor" type="color" id="cpI" value="#4f46e5" oninput="updateCP()">
    </div>
    <div class="swatches" id="cpSw"></div>
    <div class="stat-r" style="margin-top:.7rem"><span>HEX</span><span class="sv" id="cpH">#4F46E5</span></div>
    <div class="stat-r"><span>RGB</span><span class="sv" id="cpR">79, 70, 229</span></div>
    <div class="stat-r"><span>HSL</span><span class="sv" id="cpHS">243°, 75%, 59%</span></div>
    <div class="stat-r"><span>CMYK</span><span class="sv" id="cpCM">66%, 69%, 0%, 10%</span></div>
    <button class="cp-btn" onclick="cpCopy()">📋 ${T('Copy HEX','نسخ HEX')}</button>
    <div class="ok-m" id="cpOk">${T('✅ Copied!','✅ تم!')}</div>`;

  case 'imgcolor': return `
    <div class="drop-zone" onclick="document.getElementById('icI').click()">
      <input type="file" id="icI" accept="image/*" onchange="analyzeColors(this)">
      <span class="dz-icon">🎨</span><div class="dz-title">${T('Upload any image','ارفع أي صورة')}</div>
      <button class="dz-btn" onclick="event.stopPropagation();document.getElementById('icI').click()">📂 ${T('Select Image','اختيار صورة')}</button>
    </div>
    <canvas id="icCv" style="display:none"></canvas>
    <div id="icPal" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:1rem"></div>`;

  case 'jsonformat': return `
    <div class="fg"><label class="fl">${T('Paste JSON:','الصق JSON:')}</label>
      <textarea class="fta" id="jInp" rows="7" style="font-family:monospace;font-size:.78rem" placeholder='{"name":"ToolBox","v":1}'></textarea>
    </div>
    <div class="two-col">
      <button class="btn-p" onclick="doJSON('f')">✨ ${T('Beautify','تجميل')}</button>
      <button class="btn-s" onclick="doJSON('m')">📦 ${T('Minify','ضغط')}</button>
    </div>
    <div class="rbox" id="jRes" style="font-family:monospace;font-size:.78rem;white-space:pre"></div>
    <button class="cp-btn" id="jCpBtn" style="display:none" onclick="cpR('jRes','jOk')">📋 ${T('Copy','نسخ')}</button>
    <div class="ok-m" id="jOk">${T('✅ Copied!','✅ تم!')}</div>`;

  case 'base64': return `
    <div class="fg"><label class="fl">${T('Text or Base64:','نص أو Base64:')}</label>
      <textarea class="fta" id="b64I" rows="4" placeholder="${T('Enter text to encode or Base64 to decode...','أدخل نصاً...')}"></textarea>
    </div>
    <div class="two-col">
      <button class="btn-p" onclick="doB64('e')">${T('Encode →','تشفير →')}</button>
      <button class="btn-s" onclick="doB64('d')">${T('← Decode','← فك التشفير')}</button>
    </div>
    <div class="rbox" id="b64R"></div>
    <button class="cp-btn" id="b64Cp" style="display:none" onclick="cpR('b64R','b64Ok')">📋 ${T('Copy','نسخ')}</button>
    <div class="ok-m" id="b64Ok">${T('✅ Copied!','✅ تم!')}</div>`;

  case 'htmlbeautify': return `
    <div class="fg"><label class="fl">${T('Paste HTML or CSS:','الصق HTML أو CSS:')}</label>
      <textarea class="fta" id="hInp" rows="7" style="font-family:monospace;font-size:.78rem" placeholder="<div><p>your code here</p></div>"></textarea>
    </div>
    <button class="btn-p" onclick="doHTML()">✨ ${T('Beautify Code','تجميل الكود')}</button>
    <div class="rbox" id="hRes" style="font-family:monospace;font-size:.76rem;white-space:pre"></div>
    <button class="cp-btn" id="hCp" style="display:none" onclick="cpR('hRes','hOk')">📋 ${T('Copy','نسخ')}</button>
    <div class="ok-m" id="hOk">${T('✅ Copied!','✅ تم!')}</div>`;

  case 'ytthumbnail': return `
    <div class="fg"><label class="fl">${T('YouTube Video URL:','رابط الفيديو:')}</label>
      <input class="fi" type="url" id="ytU" placeholder="https://www.youtube.com/watch?v=...">
    </div>
    <button class="btn-p" onclick="fetchYT()">🔍 ${T('Get Thumbnails','جلب الصور المصغرة')}</button>
    <div id="ytR" style="margin-top:1rem"></div>`;

  case 'passgen': return `
    <div class="fg"><label class="fl">${T('Length:','الطول:')} <span id="pLV">16</span></label>
      <input class="frange" type="range" min="6" max="64" value="16" id="pL" oninput="document.getElementById('pLV').textContent=this.value;genPass()">
    </div>
    <div class="fg">
      <label class="chk"><input type="checkbox" id="pU" checked onchange="genPass()"> ${T('Uppercase (A-Z)','أحرف كبيرة')}</label>
      <label class="chk"><input type="checkbox" id="pLo" checked onchange="genPass()"> ${T('Lowercase (a-z)','أحرف صغيرة')}</label>
      <label class="chk"><input type="checkbox" id="pN" checked onchange="genPass()"> ${T('Numbers (0-9)','أرقام')}</label>
      <label class="chk"><input type="checkbox" id="pS" onchange="genPass()"> ${T('Symbols (!@#$%)','رموز')}</label>
    </div>
    <div class="rbox show" id="pRes" style="font-family:monospace;font-size:1rem;font-weight:700;letter-spacing:.5px;text-align:center;min-height:44px"></div>
    <div class="str-t"><div class="str-f" id="pSF"></div></div>
    <div class="str-l" id="pSL"></div>
    <button class="cp-btn" onclick="cpR('pRes','pOk')">📋 ${T('Copy Password','نسخ')}</button>
    <div class="ok-m" id="pOk">${T('✅ Copied!','✅ تم!')}</div>
    <button class="btn-p" onclick="genPass()" style="margin-top:.7rem">🔀 ${T('Generate New','توليد جديد')}</button>`;

  case 'passcheck': return `
    <div class="fg"><label class="fl">${T('Enter password:','أدخل كلمة المرور:')}</label>
      <input class="fi" type="text" id="ckI" placeholder="${T('Type your password...','اكتب...')}" oninput="checkPas()">
    </div>
    <div class="str-t"><div class="str-f" id="ckF"></div></div>
    <div class="str-l" id="ckL">${T('Type a password to check','اكتب كلمة مرور للفحص')}</div>
    <div id="ckCrit" style="margin-top:.9rem"></div>`;

  case 'qrcode': return `
    <div class="fg"><label class="fl">${T('QR Type:','نوع QR:')}</label>
      <select class="fsel" id="qrT" onchange="updateQRF()">
        <option value="url">🌐 URL</option>
        <option value="phone">📞 ${T('Phone','هاتف')}</option>
        <option value="text">📝 ${T('Text','نص')}</option>
        <option value="vcard">👤 vCard</option>
      </select>
    </div>
    <div id="qrFlds"></div>
    <div class="fg"><label class="fl">${T('Size (px):','الحجم:')} <span id="qrSzV">200</span></label>
      <input class="frange" type="range" min="100" max="400" value="200" id="qrSz" oninput="document.getElementById('qrSzV').textContent=this.value">
    </div>
    <button class="btn-p" onclick="makeQR()">⚡ ${T('Generate QR Code','توليد QR Code')}</button>
    <div id="qrOut" style="display:flex;justify-content:center;margin-top:1rem"></div>
    <button class="cp-btn" id="qrDl" style="display:none" onclick="dlQR('qrOut')">⬇️ ${T('Download PNG','تنزيل PNG')}</button>`;

  case 'wifiqr': return `
    <div class="fg"><label class="fl">${T('Security:','الأمان:')}</label>
      <div class="wifi-row">
        <button class="wifi-btn active" onclick="setWifi('WPA',this)">WPA2/WPA3</button>
        <button class="wifi-btn" onclick="setWifi('WEP',this)">WEP</button>
        <button class="wifi-btn" onclick="setWifi('nopass',this)">${T('Open','مفتوح')}</button>
      </div>
    </div>
    <div class="fg"><label class="fl">SSID</label><input class="fi" id="wSSID" placeholder="${T('Network Name','اسم الشبكة')}"></div>
    <div class="fg" id="wPG"><label class="fl">${T('Password','كلمة المرور')}</label><input class="fi" id="wPass" placeholder="${T('WiFi Password','كلمة مرور الواي فاي')}"></div>
    <button class="btn-p" onclick="makeWifi()">⚡ ${T('Generate WiFi QR','توليد QR الواي فاي')}</button>
    <div id="wOut" style="display:flex;justify-content:center;margin-top:1rem"></div>
    <button class="cp-btn" id="wDl" style="display:none" onclick="dlQR('wOut')">⬇️ ${T('Download','تنزيل')}</button>`;

  case 'bmi': return `
    <div class="two-col" style="margin-bottom:.9rem">
      <button class="btn-p" id="mBtn" onclick="setBMI('m',this)">${T('Metric kg/cm','متري')}</button>
      <button class="btn-s" id="iBtn" onclick="setBMI('i',this)">${T('Imperial','إمبريالي')}</button>
    </div>
    <div class="fg"><label class="fl" id="bHL">${T('Height (cm):','الطول (سم):')}</label><input class="fi" type="number" id="bH" placeholder="175" oninput="calcBMI()"></div>
    <div class="fg"><label class="fl" id="bWL">${T('Weight (kg):','الوزن (كيلو):')}</label><input class="fi" type="number" id="bW" placeholder="70" oninput="calcBMI()"></div>
    <div id="bmiR" style="display:none">
      <div class="stat-r"><span>BMI</span><span class="sv" id="bmiV">—</span></div>
      <div class="stat-r"><span>${T('Category','الفئة')}</span><span class="sv" id="bmiC">—</span></div>
      <div class="stat-r"><span>${T('Ideal Weight','الوزن المثالي')}</span><span class="sv" id="bmiI">—</span></div>
    </div>`;

  case 'worldclock': return `<div class="clk-grid" id="clkG"></div>`;

  case 'wordcount': return `
    <div class="fg"><label class="fl">${T('Paste your text:','الصق نصك:')}</label>
      <textarea class="fta" id="wcT" rows="8" placeholder="${T('Start typing...','ابدأ الكتابة...')}" oninput="countW()"></textarea>
    </div>
    <div class="stat-r"><span>${T('Words','كلمات')}</span><span class="sv" id="wcW">0</span></div>
    <div class="stat-r"><span>${T('Characters (with spaces)','أحرف (مع مسافات)')}</span><span class="sv" id="wcC">0</span></div>
    <div class="stat-r"><span>${T('Characters (no spaces)','أحرف (بدون مسافات)')}</span><span class="sv" id="wcCN">0</span></div>
    <div class="stat-r"><span>${T('Sentences','جمل')}</span><span class="sv" id="wcS">0</span></div>
    <div class="stat-r"><span>${T('Reading Time','وقت القراءة')}</span><span class="sv" id="wcTm">0s</span></div>`;

  case 'invoice': return `
    <!-- Logo Upload -->
    <div class="fg">
      <label class="fl">🖼️ ${T('Company Logo (PNG):','شعار الشركة (PNG):')}</label>
      <div class="drop-zone" style="padding:1.2rem" onclick="document.getElementById('logoI').click()">
        <input type="file" id="logoI" accept="image/png,image/jpeg,image/webp" onchange="loadLogo(this)">
        <div style="font-size:.82rem;font-weight:600">${T('Click to upload logo','اضغط لرفع الشعار')}</div>
        <div style="font-size:.72rem;color:var(--text3)">PNG / JPG</div>
      </div>
      <img id="logoPreview" class="inv-logo-preview" alt="logo">
      <div style="margin-top:.5rem">
        <div style="font-size:.75rem;font-weight:700;color:var(--text2);margin-bottom:.35rem">${T('Logo Position:','موضع الشعار:')}</div>
        <div class="logo-pos-row">
          <button class="logo-pos-btn active" onclick="setLogoPos('left',this)">⬅️ ${T('Left','يسار')}</button>
          <button class="logo-pos-btn" onclick="setLogoPos('center',this)">⬆️ ${T('Center','وسط')}</button>
          <button class="logo-pos-btn" onclick="setLogoPos('right',this)">➡️ ${T('Right','يمين')}</button>
        </div>
      </div>
    </div>
    <!-- Invoice Info -->
    <div class="two-col">
      <div class="fg"><label class="fl">${T('Invoice Number:','رقم الفاتورة:')}</label><input class="fi" id="invNum" value="INV-001"></div>
      <div class="fg"><label class="fl">${T('Date:','التاريخ:')}</label><input class="fi" type="date" id="invDate"></div>
    </div>
    <div class="two-col">
      <div class="fg"><label class="fl">${T('From (Your Company):','من (شركتك):')}</label><textarea class="fta" id="invFrom" rows="3" placeholder="${T('Company Name\nAddress\nEmail','اسم الشركة\nالعنوان\nالبريد')}"></textarea></div>
      <div class="fg"><label class="fl">${T('To (Client):','إلى (العميل):')}</label><textarea class="fta" id="invTo" rows="3" placeholder="${T('Client Name\nAddress\nEmail','اسم العميل\nالعنوان\nالبريد')}"></textarea></div>
    </div>
    <!-- Items Table -->
    <div style="font-size:.8rem;font-weight:700;color:var(--text2);margin-bottom:.4rem">📋 ${T('Items (up to 20):','الأصناف (حتى 20):')}</div>
    <div style="overflow-x:auto">
      <table class="inv-table" id="invTable">
        <thead><tr>
          <th style="width:35%">${T('Description','الوصف')}</th>
          <th style="width:12%">${T('Qty','الكمية')}</th>
          <th style="width:18%">${T('Unit Price','سعر الوحدة')}</th>
          <th style="width:13%">${T('Disc %','خصم %')}</th>
          <th style="width:18%">${T('Total','الإجمالي')}</th>
          <th style="width:4%"></th>
        </tr></thead>
        <tbody id="invBody"></tbody>
      </table>
    </div>
    <button class="add-row-btn" onclick="addInvRow()">+ ${T('Add Item','إضافة صنف')}</button>
    <!-- Tax & Totals -->
    <div class="two-col" style="margin-top:.9rem">
      <div class="fg"><label class="fl">${T('Tax / VAT (%):','الضريبة / القيمة المضافة (%):')}</label><input class="fi" type="number" id="invTax" value="15" min="0" max="100" oninput="calcInv()"></div>
      <div class="fg"><label class="fl">${T('Currency:','العملة:')}</label>
        <select class="fsel" id="invCurr" onchange="calcInv()">
          <option value="$">USD ($)</option><option value="€">EUR (€)</option>
          <option value="£">GBP (£)</option><option value="ج.م">EGP (ج.م)</option>
          <option value="ر.س">SAR (ر.س)</option><option value="د.إ">AED (د.إ)</option>
        </select>
      </div>
    </div>
    <div class="inv-totals">
      <div class="inv-total-row"><span>${T('Subtotal','المجموع الفرعي')}</span><span id="invSub">0.00</span></div>
      <div class="inv-total-row"><span>${T('Discount','الخصم')}</span><span id="invDisc">0.00</span></div>
      <div class="inv-total-row"><span id="invTaxLbl">${T('Tax (15%)','الضريبة (15%)')}</span><span id="invTaxAmt">0.00</span></div>
      <div class="inv-total-row grand"><span>${T('TOTAL','الإجمالي الكلي')}</span><span id="invTotal">0.00</span></div>
    </div>
    <div class="fg" style="margin-top:.9rem"><label class="fl">${T('Notes / Payment Terms:','ملاحظات / شروط الدفع:')}</label><textarea class="fta" id="invNotes" rows="2" placeholder="${T('Payment due within 30 days...','الدفع خلال 30 يوماً...')}"></textarea></div>
    <button class="btn-p" onclick="downloadInvoice()" style="margin-top:.5rem">⬇️ ${T('Download Invoice as PDF','تنزيل الفاتورة كـ PDF')}</button>`;

  default:
  // ===== NEW TOOL UIs =====
  if(id==='ytinfo') return `
    <div class="fg"><label class="fl">${T('YouTube Video URL:','رابط الفيديو:')}</label>
      <input class="fi" type="url" id="ytInfoU" placeholder="https://www.youtube.com/watch?v=...">
    </div>
    <button class="btn-p" onclick="fetchYTInfo()">🔍 ${T('Get Video Info','جلب معلومات الفيديو')}</button>
    <div id="ytInfoR" style="margin-top:1rem"></div>`;

  if(id==='ytmp3') return `
    <div class="fg"><label class="fl">${T('YouTube Video URL:','رابط الفيديو:')}</label>
      <input class="fi" type="url" id="ytMp3U" placeholder="https://www.youtube.com/watch?v=...">
    </div>
    <button class="btn-p" onclick="getYTMp3Links()">🎵 ${T('Get Download Links','جلب روابط التنزيل')}</button>
    <div id="ytMp3R" style="margin-top:1rem"></div>`;

  if(id==='yttrending') return `
    <div class="fg"><label class="fl">${T('Video Topic/Keyword:','موضوع الفيديو:')}</label>
      <input class="fi" type="text" id="ytTagInp" placeholder="${T('e.g. cooking tutorial','مثال: طبخ تعليمي')}">
    </div>
    <button class="btn-p" onclick="generateYTTags()">🏷️ ${T('Generate Tags','توليد التاجات')}</button>
    <div class="rbox" id="ytTagR"></div>
    <button class="cp-btn" id="ytTagCp" style="display:none" onclick="cpR('ytTagR','ytTagOk')">📋 ${T('Copy All','نسخ الكل')}</button>
    <div class="ok-m" id="ytTagOk">${T('✅ Copied!','✅ تم!')}</div>`;

  if(id==='prayertimes') return `
    <p style="font-size:.82rem;color:var(--text2);line-height:1.7;margin-bottom:1rem">${T('Get accurate prayer times for any city in the world. Select your country and city below, choose your preferred calculation method, and get Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha times instantly. This tool supports all major Islamic calculation methods used across the globe including the Egyptian General Authority, Umm Al-Qura, ISNA, Muslim World League, and many more. Prayer times are calculated based on your selected location and are updated daily.','احصل على مواقيت الصلاة الدقيقة لأي مدينة في العالم. اختار دولتك ومدينتك تحت واختار طريقة الحساب المفضلة واحصل على أوقات الفجر والشروق والظهر والعصر والمغرب والعشاء فوراً. الأداة دي بتدعم كل طرق الحساب الإسلامية الرئيسية المستخدمة حول العالم. مواقيت الصلاة بتتحسب بناءً على موقعك المختار وبتتحدث يومياً.')}</p>
    <div class="two-col">
      <div class="fg"><label class="fl">${T('City:','المدينة:')}</label>
        <input class="fi" type="text" id="prayerCity" placeholder="${T('Cairo','القاهرة')}" value="${T('Cairo','Cairo')}">
      </div>
      <div class="fg"><label class="fl">${T('Country:','الدولة:')}</label>
        <input class="fi" type="text" id="prayerCountry" placeholder="${T('Egypt','Egypt')}" value="${T('Egypt','Egypt')}">
      </div>
    </div>
    <div class="fg"><label class="fl">${T('Calculation Method:','طريقة الحساب:')}</label>
      <select class="fsel" id="prayerMethod">
        <option value="5">Egyptian General Authority</option>
        <option value="4">Umm Al-Qura (Makkah)</option>
        <option value="2">ISNA (North America)</option>
        <option value="3">MWL (Muslim World League)</option>
        <option value="1">Univ. of Islamic Sciences, Karachi</option>
        <option value="8">Gulf Region</option>
        <option value="9">Kuwait</option>
        <option value="10">Qatar</option>
        <option value="13">Turkey (Diyanet)</option>
        <option value="12">France (UOIF)</option>
        <option value="7">Univ. of Tehran</option>
        <option value="14">Russia</option>
        <option value="11">Singapore</option>
      </select>
    </div>
    <button class="btn-p" onclick="fetchPrayer()">🕌 ${T('Get Prayer Times','جلب مواقيت الصلاة')}</button>
    <div style="margin-top:.8rem"><label class="fl">${T('Quick Cities:','مدن سريعة:')}</label>
      <div style="display:flex;flex-wrap:wrap;gap:.3rem">${[
        ['Mecca','Saudi Arabia'],['Medina','Saudi Arabia'],['Cairo','Egypt'],['Alexandria','Egypt'],
        ['Dubai','UAE'],['Riyadh','Saudi Arabia'],['Istanbul','Turkey'],['Jakarta','Indonesia'],
        ['Kuala Lumpur','Malaysia'],['London','UK'],['New York','US'],['Paris','France'],
        ['Berlin','Germany'],['Toronto','Canada'],['Baghdad','Iraq'],['Amman','Jordan'],
        ['Beirut','Lebanon'],['Casablanca','Morocco'],['Tunis','Tunisia'],['Algiers','Algeria'],
        ['Khartoum','Sudan'],['Islamabad','Pakistan'],['Dhaka','Bangladesh'],['Lagos','Nigeria'],
        ['Muscat','Oman'],['Kuwait City','Kuwait'],['Doha','Qatar'],['Manama','Bahrain'],
        ['Damascus','Syria'],['Sanaa','Yemen']
      ].map(([c,co])=>`<button onclick="document.getElementById('prayerCity').value='${c}';document.getElementById('prayerCountry').value='${co}';fetchPrayer()" style="background:#fff;border:1px solid var(--border);border-radius:6px;padding:3px 8px;font-size:.68rem;font-weight:600;cursor:pointer;font-family:var(--font);transition:all .15s" onmouseover="this.style.background='var(--accent)';this.style.color='#fff'" onmouseout="this.style.background='#fff';this.style.color='var(--text)'">${c}</button>`).join('')}
      </div>
    </div>
    <div id="prayerR" style="margin-top:1rem"></div>`;

  if(id==='hijridate') return `
    <div class="fg"><label class="fl">${T('Gregorian Date:','التاريخ الميلادي:')}</label>
      <input class="fi" type="date" id="hijriInp" value="${new Date().toISOString().split('T')[0]}">
    </div>
    <button class="btn-p" onclick="convertHijri()">📅 ${T('Convert to Hijri','تحويل للهجري')}</button>
    <div id="hijriR" style="margin-top:1rem"></div>`;

  if(id==='useragent') return `
    <button class="btn-p" onclick="detectUA()">🔍 ${T('Detect My Device','اكشف جهازي')}</button>
    <div id="uaR" style="margin-top:1rem"></div>`;

  if(id==='uagenerate') return `
    <div class="fg"><label class="fl">${T('Browser:','المتصفح:')}</label>
      <select class="fsel" id="uaBrowser"><option value="chrome">Chrome</option><option value="firefox">Firefox</option><option value="safari">Safari</option><option value="edge">Edge</option><option value="opera">Opera</option></select>
    </div>
    <div class="fg"><label class="fl">${T('OS:','النظام:')}</label>
      <select class="fsel" id="uaOS"><option value="windows">Windows</option><option value="mac">macOS</option><option value="linux">Linux</option><option value="android">Android</option><option value="ios">iOS</option></select>
    </div>
    <div class="fg"><label class="fl">${T('Count:','العدد:')}</label>
      <input class="fi" type="number" id="uaCount" value="5" min="1" max="20">
    </div>
    <button class="btn-p" onclick="generateUA()">🎲 ${T('Generate','توليد')}</button>
    <div class="rbox" id="uaGenR" style="font-family:monospace;font-size:.72rem;white-space:pre-wrap"></div>
    <button class="cp-btn" id="uaGenCp" style="display:none" onclick="cpR('uaGenR','uaGenOk')">📋 ${T('Copy All','نسخ الكل')}</button>
    <div class="ok-m" id="uaGenOk">${T('✅ Copied!','✅ تم!')}</div>`;

  if(id==='weather') return `
    <div class="fg"><label class="fl">${T('City Name:','اسم المدينة:')}</label>
      <input class="fi" type="text" id="weatherCity" placeholder="${T('Cairo','القاهرة')}" value="Cairo">
    </div>
    <button class="btn-p" onclick="fetchWeatherTool()">🌤️ ${T('Get Weather','جلب الطقس')}</button>
    <div id="weatherR" style="margin-top:1rem"></div>`;

  if(id==='quotes') return `
    <button class="btn-p" onclick="fetchQuote()">💬 ${T('Get Random Quote','جلب اقتباس عشوائي')}</button>
    <div id="quoteR" style="margin-top:1rem"></div>`;

  if(id==='currency') return `
    <div class="fg"><label class="fl">${T('Amount:','المبلغ:')}</label>
      <input class="fi" type="number" id="currAmt" value="100" min="0" step="0.01">
    </div>
    <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:.5rem;align-items:end">
      <div class="fg"><label class="fl">${T('From:','من:')}</label>
        <select class="fsel" id="currFrom"><option value="EGP" selected>EGP</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option><option value="SAR">SAR</option><option value="AED">AED</option><option value="KWD">KWD</option><option value="QAR">QAR</option><option value="BHD">BHD</option><option value="OMR">OMR</option><option value="JOD">JOD</option><option value="TRY">TRY</option><option value="JPY">JPY</option><option value="CNY">CNY</option><option value="INR">INR</option><option value="CAD">CAD</option><option value="AUD">AUD</option></select>
      </div>
      <button onclick="var f=document.getElementById('currFrom'),t=document.getElementById('currTo'),tmp=f.value;f.value=t.value;t.value=tmp;" style="background:var(--accent);color:#fff;border:none;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:1rem;margin-bottom:.9rem" title="${T('Swap','تبديل')}">⇆</button>
      <div class="fg"><label class="fl">${T('To:','إلى:')}</label>
        <select class="fsel" id="currTo"><option value="USD" selected>USD</option><option value="EGP">EGP</option><option value="EUR">EUR</option><option value="GBP">GBP</option><option value="SAR">SAR</option><option value="AED">AED</option><option value="KWD">KWD</option><option value="QAR">QAR</option><option value="BHD">BHD</option><option value="OMR">OMR</option><option value="JOD">JOD</option><option value="TRY">TRY</option><option value="JPY">JPY</option><option value="CNY">CNY</option><option value="INR">INR</option><option value="CAD">CAD</option><option value="AUD">AUD</option></select>
      </div>
    </div>
    <button class="btn-p" onclick="convertCurrency()">💱 ${T('Convert','تحويل')}</button>
    <div id="currR" style="margin-top:1rem"></div>`;

  if(id==='spaceimg') return `
    <button class="btn-p" onclick="fetchNASA()">🚀 ${T("Get Today's Space Image","جلب صورة الفضاء اليوم")}</button>
    <div id="nasaR" style="margin-top:1rem"></div>`;

  if(id==='robohash') return `
    <div class="fg"><label class="fl">${T('Text/Name:','نص/اسم:')}</label>
      <input class="fi" type="text" id="roboInp" placeholder="${T('Enter any text','أدخل أي نص')}" value="ToolBoxPro">
    </div>
    <div class="fg"><label class="fl">${T('Style:','النمط:')}</label>
      <select class="fsel" id="roboSet"><option value="set1">🤖 Robots</option><option value="set2">👾 Monsters</option><option value="set3">🤖 Heads</option><option value="set4">🐱 Cats</option><option value="set5">👤 Humans</option></select>
    </div>
    <button class="btn-p" onclick="genRobo()">🤖 ${T('Generate Avatar','توليد الصورة')}</button>
    <div id="roboR" style="text-align:center;margin-top:1rem"></div>`;

  if(id==='randomimg') return `
    <div class="fg"><label class="fl">${T('Category (optional):','الفئة (اختياري):')}</label>
      <select class="fsel" id="unsplashCat"><option value="">Random</option><option value="nature">🌿 Nature</option><option value="technology">💻 Technology</option><option value="architecture">🏛️ Architecture</option><option value="travel">✈️ Travel</option><option value="animals">🐾 Animals</option><option value="food">🍕 Food</option><option value="people">👥 People</option></select>
    </div>
    <button class="btn-p" onclick="fetchRandomImg()">📷 ${T('Get Random Image','جلب صورة عشوائية')}</button>
    <div id="unsplashR" style="margin-top:1rem;text-align:center"></div>`;

  if(id==='jsonplaceholder') return `
    <div class="fg"><label class="fl">${T('Data Type:','نوع البيانات:')}</label>
      <select class="fsel" id="jpType"><option value="users">👥 Users</option><option value="posts">📝 Posts</option><option value="comments">💬 Comments</option><option value="todos">✅ Todos</option><option value="albums">📸 Albums</option><option value="photos">🖼️ Photos</option></select>
    </div>
    <div class="fg"><label class="fl">${T('Limit:','الحد:')}</label>
      <input class="fi" type="number" id="jpLimit" value="5" min="1" max="100">
    </div>
    <button class="btn-p" onclick="fetchJP()">📋 ${T('Fetch Data','جلب البيانات')}</button>
    <div class="rbox" id="jpR" style="font-family:monospace;font-size:.72rem;white-space:pre-wrap;max-height:400px;overflow-y:auto"></div>
    <button class="cp-btn" id="jpCp" style="display:none" onclick="cpR('jpR','jpOk')">📋 ${T('Copy JSON','نسخ JSON')}</button>
    <div class="ok-m" id="jpOk">${T('✅ Copied!','✅ تم!')}</div>`;

  if(id==='ipinfo') return `
    <button class="btn-p" onclick="fetchIPInfo()">🌐 ${T('Get My IP Info','جلب معلومات IP')}</button>
    <div id="ipR" style="margin-top:1rem"></div>`;

  if(id==='fancytext') return `
    <div class="fg"><label class="fl">${T('Enter your text:','أدخل نصك:')}</label>
      <input class="fi" type="text" id="fancyInp" placeholder="yourtext" oninput="generateFancy();renderFTTemplates()">
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:.9rem;margin-bottom:.7rem">
      <button class="ft-tab active" onclick="ftSwitchTab('styles',this)" style="padding:6px 14px;border-radius:20px;border:1px solid var(--border);background:var(--accent-light);color:var(--accent);cursor:pointer;font-size:.8rem;font-weight:700">✨ Text Styles</button>
      <button class="ft-tab" onclick="ftSwitchTab('templates',this)" style="padding:6px 14px;border-radius:20px;border:1px solid var(--border);background:var(--bg);color:var(--text);cursor:pointer;font-size:.8rem;font-weight:700">🗂️ Templates</button>
      <button class="ft-tab" onclick="ftSwitchTab('symbols',this)" style="padding:6px 14px;border-radius:20px;border:1px solid var(--border);background:var(--bg);color:var(--text);cursor:pointer;font-size:.8rem;font-weight:700">🔮 Rare Symbols</button>
      <button class="ft-tab" onclick="ftSwitchTab('emoji',this)" style="padding:6px 14px;border-radius:20px;border:1px solid var(--border);background:var(--bg);color:var(--text);cursor:pointer;font-size:.8rem;font-weight:700">😀 Emoji</button>
    </div>
    <div id="ftp-styles" class="ft-panel"><div id="fancyResults"></div></div>
    <div id="ftp-templates" class="ft-panel" style="display:none"><div id="fancyTplResults"></div></div>
    <div id="ftp-symbols" class="ft-panel" style="display:none"><div id="fancySymResults"></div></div>
    <div id="ftp-emoji" class="ft-panel" style="display:none">
      <div id="emojiLib" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:.5rem;max-height:260px;overflow-y:auto;background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:8px"></div>
    </div>`;

  if(id==='tafqeet') return `
    <div class="info-note" style="direction:rtl;text-align:left">💡 Type any number and it will instantly convert to words in 10 different languages </div>
    <div class="fg" style="margin-top:.8rem"><label class="fl">${T('Enter a number:','أدخل الرقم:')}</label>
      <input class="fi" type="number" id="tafqeetInp" placeholder="${T('write number >>>','اكتب الرقم >>>')}" min="0" max="999999999999" oninput="doTafqeet()" style="font-size:1.1rem;font-weight:700">
    </div>
    <div id="tafqeetResults" style="margin-top:1rem"></div>`;

  return '<p>Coming soon...</p>';
  }
}


// ===== PDF TO TXT (Arabic & English support) =====
var pdfFileData=null;
const fmtB=function(b){return b<1024?b+' B':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(1)+' MB';};

function handlePDF(inp){
  var f=inp.files?inp.files[0]:inp;
  if(!f)return;
  pdfFileData=f;
  var bar=document.getElementById('pdfBar');
  if(bar) bar.classList.add('show');
  var bn=document.getElementById('pdfBName');
  if(bn) bn.textContent=f.name;
  var bs=document.getElementById('pdfBSize');
  if(bs) bs.textContent=fmtB(f.size);
  var note=document.getElementById('pdfNote');
  if(note) note.style.display='block';
  var btn=document.getElementById('pdfBtn');
  if(btn) btn.style.display='block';
}

async function doPDF2TXT(){
  var prog=document.getElementById('pdfProg');
  var fill=document.getElementById('pdfProgFill');
  var lbl=document.getElementById('pdfProgLbl');
  if(prog) prog.style.display='block';
  var btn=document.getElementById('pdfBtn');
  if(btn) btn.style.display='none';
  var pct=0;
  var iv=setInterval(function(){pct=Math.min(pct+4,85);if(fill)fill.style.width=pct+'%';},200);

  try{
    var ab=await pdfFileData.arrayBuffer();
    var pdfLib=typeof pdfjsLib!=='undefined'?pdfjsLib:null;
    if(!pdfLib) throw new Error('PDF.js not loaded');
    var pdf=await pdfLib.getDocument({data:ab}).promise;
    var numPages=pdf.numPages;
    if(lbl) lbl.textContent=T('Reading '+numPages+' pages...','قراءة '+numPages+' صفحة...');
    var fullText='';

    for(var p=1;p<=numPages;p++){
      var page=await pdf.getPage(p);
      var tc=await page.getTextContent();

      // Group text items by Y coordinate (line detection)
      var lineMap={};
      tc.items.forEach(function(item){
        if(!item.str||!item.str.trim()) return;
        var y=Math.round(item.transform[5]/2)*2; // group by 2px
        if(!lineMap[y]) lineMap[y]=[];
        lineMap[y].push({x:item.transform[4],text:item.str});
      });

      // Sort lines top to bottom (Y descending in PDF coords)
      var ys=Object.keys(lineMap).map(Number).sort(function(a,b){return b-a;});
      ys.forEach(function(y){
        var items=lineMap[y].sort(function(a,b){return a.x-b.x;});
        var line=items.map(function(i){return i.text;}).join(' ').replace(/\s+/g,' ').trim();
        if(line) fullText+=line+'\n';
      });
      fullText+='\n';
      if(fill) fill.style.width=Math.round((p/numPages)*80)+'%';
    }

    clearInterval(iv);
    if(fill) fill.style.width='100%';

    if(!fullText.trim()){
      throw new Error(T('No text found. PDF may be image-based (scanned).','لم يُعثر على نص. قد يكون PDF مبنياً على صور.'));
    }

    var bom='\uFEFF'; // UTF-8 BOM for Arabic support in Windows
    var blob=new Blob([bom+fullText],{type:'text/plain;charset=utf-8'});
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=(pdfFileData.name||'document').replace(/\.pdf$/i,'')+'.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);

    if(prog) prog.style.display='none';
    var done=document.getElementById('pdfDone');
    if(done) done.style.display='block';

  }catch(e){
    clearInterval(iv);
    if(prog) prog.style.display='none';
    if(btn) btn.style.display='block';
    alert(T('Error: '+e.message,'خطأ: '+e.message));
  }
}


// ===== GLOBAL RADIO BAR =====
var rbStation=null;
var rbFavs=JSON.parse(localStorage.getItem('tbp_rfavs')||'[]');
var rbDrawerOpen=false;
var rbAudioNode=null;

// Safety: upgrade any HTTP audio src to HTTPS to prevent mixed content
function sanitizeStreamUrl(url) {
  if (url && url.startsWith('http://')) {
    return url.replace('http://', 'https://');
  }
  return url;
}
function rbGetAudio(){
  if(!rbAudioNode){
    rbAudioNode=document.createElement('audio');
    rbAudioNode.crossOrigin='anonymous';
    document.body.appendChild(rbAudioNode);
  }
  return rbAudioNode;
}

function playGlobalRadio(url,name,country){
  // Pause any other radio players
  ['radioAudio','quranAudio'].forEach(function(id){
    var el=document.getElementById(id);
    if(el&&el!==rbAudioNode){el.pause();el.src='';}
  });
  rbStation={url:url,name:name,country:country||''};
  var a=rbGetAudio();
  a.src=sanitizeStreamUrl(url);
  a.volume=parseFloat((document.getElementById('rbVol')||{value:0.8}).value);
  a.play().catch(function(){});
  document.getElementById('rbName').textContent=name;
  document.getElementById('rbLive').textContent='Live'+(country?' • '+country:'');
  document.getElementById('radioBar').classList.add('visible');
  document.getElementById('radioBar').classList.remove('paused');
  document.body.classList.add('radio-playing');
  // Reset play button
  var ppBtn=document.getElementById('rbPlayPauseBtn');
  if(ppBtn){ppBtn.textContent='⏸';ppBtn.title='Pause';}
  rbUpdateHeart();
  var np=document.getElementById('radioNowPlaying');
  var npn=document.getElementById('radioNPName');
  if(np)np.style.display='block';
  if(npn)npn.textContent=name;
  // Persist station so other pages can restore it
  try{localStorage.setItem('tbp_rb_state',JSON.stringify({url:url,name:name,country:country||'',vol:a.volume,playing:true}));}catch(e){}
}

function stopGlobalRadio(){
  var a=rbGetAudio();
  a.pause(); a.src='';
  document.getElementById('radioBar').classList.remove('visible');
  document.getElementById('radioBar').classList.remove('paused');
  document.body.classList.remove('radio-playing');
  rbStation=null;
  document.querySelectorAll('.radio-card,[id^="qrc"]').forEach(function(c){c.classList.remove('playing');});
  var np=document.getElementById('radioNowPlaying');
  if(np)np.style.display='none';
  try{localStorage.removeItem('tbp_rb_state');}catch(e){}
}

// CLOSE bar without stopping (hides player, keeps audio paused)
function rbCloseBar(){
  var a=rbGetAudio();
  // Pause audio when closing
  if(a&&!a.paused){a.pause();}
  document.getElementById('radioBar').classList.remove('visible');
  document.getElementById('radioBar').classList.add('paused');
  document.body.classList.remove('radio-playing');
  // Save paused state so other pages know it's closed
  if(rbStation){try{var s=JSON.parse(localStorage.getItem('tbp_rb_state')||'{}');s.playing=false;localStorage.setItem('tbp_rb_state',JSON.stringify(s));}catch(e){}}
}

// TOGGLE PAUSE — bar stays visible
function rbTogglePause(){
  var a=rbGetAudio();
  var bar=document.getElementById('radioBar');
  var btn=document.getElementById('rbPlayPauseBtn');
  if(!a)return;
  if(a.paused){
    // Resume play
    if(rbStation&&rbStation.url&&!a.src){a.src=sanitizeStreamUrl(rbStation.url);}
    a.play().catch(function(){});
    bar.classList.remove('paused');
    btn.textContent='⏸';
    btn.title='Pause';
    try{var s=JSON.parse(localStorage.getItem('tbp_rb_state')||'{}');s.playing=true;localStorage.setItem('tbp_rb_state',JSON.stringify(s));}catch(e){}
  } else {
    // Pause — bar stays
    a.pause();
    bar.classList.add('paused');
    btn.textContent='▶';
    btn.title='Play';
    try{var s=JSON.parse(localStorage.getItem('tbp_rb_state')||'{}');s.playing=false;localStorage.setItem('tbp_rb_state',JSON.stringify(s));}catch(e){}
  }
}

function rbSetVol(v){ var a=rbGetAudio(); if(a){a.volume=parseFloat(v);try{var s=JSON.parse(localStorage.getItem('tbp_rb_state')||'{}');s.vol=parseFloat(v);localStorage.setItem('tbp_rb_state',JSON.stringify(s));}catch(e){}} }
function rbVol(d){
  var s=document.getElementById('rbVol');
  var nv=Math.max(0,Math.min(1,parseFloat(s.value)+d));
  s.value=nv; rbSetVol(nv);
}

function toggleRadioFav(){
  if(!rbStation)return;
  var key=rbStation.url;
  var i=rbFavs.findIndex(function(f){return f.url===key;});
  if(i>=0)rbFavs.splice(i,1);
  else rbFavs.push({url:rbStation.url,name:rbStation.name,country:rbStation.country});
  localStorage.setItem('tbp_rfavs',JSON.stringify(rbFavs));
  rbUpdateHeart();
  if(rbDrawerOpen)rbRenderFavs();
}

function rbUpdateHeart(){
  var btn=document.getElementById('rbFavHeart');
  if(!btn||!rbStation)return;
  var isFav=rbFavs.some(function(f){return f.url===rbStation.url;});
  btn.textContent=isFav?'❤️ Remove':'🤍 Add to Favourite';
}

function toggleRBFavDrawer(){
  rbDrawerOpen=!rbDrawerOpen;
  var d=document.getElementById('rbFavDrawer');
  d.classList.toggle('open',rbDrawerOpen);
  if(rbDrawerOpen)rbRenderFavs();
}

function rbRenderFavs(){
  var list=document.getElementById('rbFavList');
  if(!list)return;
  if(!rbFavs.length){
    list.innerHTML='<div class="rb-fav-empty">No favorites yet.<br><small>Click 🤍 while a station plays to save it.</small></div>';
    return;
  }
  list.innerHTML='';
  rbFavs.forEach(function(fav,i){
    var div=document.createElement('div');
    div.className='rb-fav-item';
    div.innerHTML='<span>📻</span>'
      +'<div style="flex:1;min-width:0"><div class="rb-fav-name">'+fav.name+'</div><div class="rb-fav-country">'+fav.country+'</div></div>'
      +'<button class="rb-fav-del" onclick="rbDelFav('+i+',event)">✕</button>';
    (function(f){div.onclick=function(e){if(e.target.className==='rb-fav-del')return;playGlobalRadio(f.url,f.name,f.country);};})(fav);
    list.appendChild(div);
  });
}

function rbDelFav(i,e){
  e.stopPropagation();
  rbFavs.splice(i,1);
  localStorage.setItem('tbp_rfavs',JSON.stringify(rbFavs));
  rbRenderFavs(); rbUpdateHeart();
}

document.addEventListener('click',function(e){
  var d=document.getElementById('rbFavDrawer');
  var bar=document.getElementById('radioBar');
  if(rbDrawerOpen&&d&&bar&&!d.contains(e.target)&&!bar.contains(e.target)){
    rbDrawerOpen=false; d.classList.remove('open');
  }
});

// ===== PASSWORD GENERATOR =====
function genPass(){
  var len=parseInt((document.getElementById('pL')||{value:16}).value)||16;
  var u=document.getElementById('pU'),lo=document.getElementById('pLo'),n=document.getElementById('pN'),s=document.getElementById('pS');
  var pool='';
  if(u&&u.checked) pool+='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if(lo&&lo.checked) pool+='abcdefghijklmnopqrstuvwxyz';
  if(n&&n.checked) pool+='0123456789';
  if(s&&s.checked) pool+='!@#$%^&*()_+-=[]{}|;:,.<>?';
  if(!pool) pool='abcdefghijklmnopqrstuvwxyz';
  var arr=new Uint32Array(len);
  crypto.getRandomValues(arr);
  var pass=Array.from(arr).map(function(v){return pool[v%pool.length];}).join('');
  var r=document.getElementById('pRes');
  if(r) r.textContent=pass;
  // Strength
  var score=0;
  if(/[A-Z]/.test(pass))score++;
  if(/[a-z]/.test(pass))score++;
  if(/[0-9]/.test(pass))score++;
  if(/[^A-Za-z0-9]/.test(pass))score++;
  if(len>=12)score++;
  if(len>=20)score++;
  var labels=[T('Very Weak','ضعيف جداً'),T('Weak','ضعيف'),T('Fair','مقبول'),T('Good','جيد'),T('Strong','قوي'),T('Very Strong','قوي جداً')];
  var colors=['#ef4444','#f97316','#eab308','#22c55e','#16a34a','#15803d'];
  var sf=document.getElementById('pSF'),sl=document.getElementById('pSL');
  if(sf){sf.style.width=(score/6*100)+'%';sf.style.background=colors[score-1]||colors[0];}
  if(sl){sl.textContent=labels[score-1]||labels[0];sl.style.color=colors[score-1]||colors[0];}
}

// ===== PASSWORD STRENGTH CHECKER =====
function checkPas(){
  var v=(document.getElementById('ckI')||{value:''}).value;
  var score=0;
  var criteria=[
    {test:/[A-Z]/,label:T('Uppercase letter','حرف كبير')},
    {test:/[a-z]/,label:T('Lowercase letter','حرف صغير')},
    {test:/[0-9]/,label:T('Number','رقم')},
    {test:/[^A-Za-z0-9]/,label:T('Symbol','رمز')},
    {test:/.{8,}/,label:T('8+ characters','8+ أحرف')},
    {test:/.{16,}/,label:T('16+ characters (great!)','16+ أحرف (ممتاز!)')}
  ];
  var html='';
  criteria.forEach(function(c){
    var ok=c.test.test(v);
    if(ok) score++;
    html+='<div style="display:flex;align-items:center;gap:.4rem;font-size:.78rem;margin-bottom:.2rem;color:'+(ok?'var(--green)':'var(--text3)')+'"><span>'+(ok?'✅':'⬜')+'</span><span>'+c.label+'</span></div>';
  });
  var labels=[T('Very Weak','ضعيف جداً'),T('Weak','ضعيف'),T('Fair','مقبول'),T('Good','جيد'),T('Strong','قوي'),T('Very Strong','قوي جداً')];
  var colors=['#ef4444','#f97316','#eab308','#22c55e','#16a34a','#15803d'];
  var sf=document.getElementById('ckF'),sl=document.getElementById('ckL'),cr=document.getElementById('ckCrit');
  if(sf){sf.style.width=(score/6*100)+'%';sf.style.background=colors[score-1]||'#ef4444';}
  if(sl){sl.textContent=v?(labels[score-1]||labels[0]):T('Type a password to check','اكتب كلمة مرور للفحص');sl.style.color=colors[score-1]||'var(--text3)';}
  if(cr) cr.innerHTML=html;
}

// ===== BMI CALCULATOR =====
var _bmiMode='m';
function setBMI(mode,btn){
  _bmiMode=mode;
  document.querySelectorAll('#tbInner .btn-p,#tbInner .btn-s').forEach(function(b){b.className='btn-s';});
  btn.className='btn-p';
  var hl=document.getElementById('bHL'),wl=document.getElementById('bWL');
  if(mode==='m'){if(hl)hl.textContent=T('Height (cm):','الطول (سم):');if(wl)wl.textContent=T('Weight (kg):','الوزن (كيلو):');}
  else{if(hl)hl.textContent=T('Height (in):','الطول (بوصة):');if(wl)wl.textContent=T('Weight (lbs):','الوزن (رطل):');}
  var bh=document.getElementById('bH'),bw=document.getElementById('bW');
  if(bh)bh.value='';if(bw)bw.value='';
  var br=document.getElementById('bmiR');if(br)br.style.display='none';
}
function calcBMI(){
  var h=parseFloat((document.getElementById('bH')||{value:0}).value);
  var w=parseFloat((document.getElementById('bW')||{value:0}).value);
  if(!h||!w)return;
  var bmi,idealMin,idealMax;
  if(_bmiMode==='i'){h=h*2.54;w=w*0.453592;}
  bmi=w/((h/100)*(h/100));
  idealMin=(18.5*(h/100)*(h/100)).toFixed(1);
  idealMax=(24.9*(h/100)*(h/100)).toFixed(1);
  var cat,color;
  if(bmi<18.5){cat=T('Underweight','نقص الوزن');color='#3b82f6';}
  else if(bmi<25){cat=T('Normal weight','وزن طبيعي');color='#22c55e';}
  else if(bmi<30){cat=T('Overweight','زيادة وزن');color='#f97316';}
  else{cat=T('Obese','سمنة');color='#ef4444';}
  var r=document.getElementById('bmiR');
  if(r){r.style.display='block';}
  var bv=document.getElementById('bmiV'),bc=document.getElementById('bmiC'),bi=document.getElementById('bmiI');
  if(bv){bv.textContent=bmi.toFixed(1);bv.style.color=color;}
  if(bc){bc.textContent=cat;bc.style.color=color;}
  if(bi)bi.textContent=idealMin+' – '+idealMax+' kg';
}

// ===== WORLD CLOCK =====
var _clockIv=null;
function startClock(){
  var cities=[
    {city:'Cairo',tz:'Africa/Cairo',flag:'🇪🇬'},{city:'Mecca',tz:'Asia/Riyadh',flag:'🇸🇦'},
    {city:'Dubai',tz:'Asia/Dubai',flag:'🇦🇪'},{city:'London',tz:'Europe/London',flag:'🇬🇧'},
    {city:'New York',tz:'America/New_York',flag:'🇺🇸'},{city:'Tokyo',tz:'Asia/Tokyo',flag:'🇯🇵'},
    {city:'Paris',tz:'Europe/Paris',flag:'🇫🇷'},{city:'Istanbul',tz:'Europe/Istanbul',flag:'🇹🇷'},
    {city:'Karachi',tz:'Asia/Karachi',flag:'🇵🇰'},{city:'Jakarta',tz:'Asia/Jakarta',flag:'🇮🇩'},
    {city:'Kuala Lumpur',tz:'Asia/Kuala_Lumpur',flag:'🇲🇾'},{city:'Moscow',tz:'Europe/Moscow',flag:'🇷🇺'}
  ];
  var g=document.getElementById('clkG');
  if(!g)return;
  var update=function(){
    g.innerHTML=cities.map(function(c){
      try{
        var t=new Date().toLocaleTimeString('en-GB',{timeZone:c.tz,hour:'2-digit',minute:'2-digit',second:'2-digit'});
        var d=new Date().toLocaleDateString('en-GB',{timeZone:c.tz,weekday:'short',day:'numeric',month:'short'});
        return '<div class="clk-item"><div class="clk-city">'+c.flag+' '+c.city+'</div><div class="clk-time">'+t+'</div><div class="clk-date">'+d+'</div></div>';
      }catch(e){return '';}
    }).join('');
  };
  update();
  _clockIv=setInterval(update,1000);
}

// ===== COLOR PICKER =====
function initSwatches(){
  var swatches=['#ef4444','#f97316','#eab308','#22c55e','#14b8a6','#3b82f6','#6366f1','#8b5cf6','#ec4899','#ffffff','#000000','#6b7280','#1e40af','#065f46','#7c2d12','#1e3a5f','#4a044e','#422006','#0c4a6e','#166534','#134e4a','#1e1b4b','#831843','#500724'];
  var sw=document.getElementById('cpSw');
  if(!sw)return;
  sw.innerHTML=swatches.map(function(c){
    return '<div class="sw" style="background:'+c+'" onclick="document.getElementById(\'cpI\').value=\''+c+'\';updateCP()" title="'+c+'"></div>';
  }).join('');
  updateCP();
}
function updateCP(){
  var hex=(document.getElementById('cpI')||{value:'#4f46e5'}).value;
  var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  var rn=document.getElementById('cpR'),hn=document.getElementById('cpH'),hs=document.getElementById('cpHS'),cm=document.getElementById('cpCM');
  if(rn)rn.textContent=r+', '+g+', '+b;
  if(hn)hn.textContent=hex.toUpperCase();
  // HSL
  var r1=r/255,g1=g/255,b1=b/255;
  var max=Math.max(r1,g1,b1),min=Math.min(r1,g1,b1);
  var h2,s,l=(max+min)/2;
  if(max===min){h2=s=0;}
  else{var d=max-min;s=l>0.5?d/(2-max-min):d/(max+min);switch(max){case r1:h2=(g1-b1)/d+(g1<b1?6:0);break;case g1:h2=(b1-r1)/d+2;break;default:h2=(r1-g1)/d+4;}h2/=6;}
  if(hs)hs.textContent=Math.round(h2*360)+'°, '+Math.round(s*100)+'%, '+Math.round(l*100)+'%';
  // CMYK
  var k=1-max,c2=max?((1-r1-k)/(1-k)*100).toFixed(0):0,m=(max?((1-g1-k)/(1-k)*100):0).toFixed?((max?((1-g1-k)/(1-k)*100):0)).toFixed(0):0,y2=(max?((1-b1-k)/(1-k)*100):0);
  if(cm)cm.textContent=c2+'%, '+Math.round(max?((1-g1-k)/(1-k)*100):0)+'%, '+Math.round(y2)+'%, '+Math.round(k*100)+'%';
}
function cpCopy(){
  var h=document.getElementById('cpH');
  if(h)navigator.clipboard.writeText(h.textContent).then(function(){showOk('cpOk');});
}

// ===== IMAGE COMPRESSOR =====
var _compFile=null,_compImg=null;
function loadComp(inp){
  var f=inp.files[0];if(!f)return;_compFile=f;
  var prev=document.getElementById('imgCmpPrev');
  var url=URL.createObjectURL(f);
  if(prev){prev.src=url;prev.classList.add('show');}
  var stat=document.getElementById('cmpStat');
  if(stat)stat.style.display='block';
  var os=document.getElementById('origSz');
  if(os)os.textContent=fmtB(f.size);
}
function compressImg(){
  if(!_compFile)return;
  var q=parseInt((document.getElementById('qS')||{value:75}).value)/100;
  var img=new Image();
  img.onload=function(){
    var cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;
    var ctx=cv.getContext('2d');ctx.drawImage(img,0,0);
    cv.toBlob(function(blob){
      var cs=document.getElementById('cmpSz'),sp=document.getElementById('savPct');
      if(cs)cs.textContent=fmtB(blob.size);
      var saved=Math.round((1-blob.size/_compFile.size)*100);
      if(sp)sp.textContent=(saved>0?'-':'')+saved+'%';
      var a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download='compressed_'+_compFile.name;
      a.click();
    },_compFile.type||'image/jpeg',q);
  };
  img.src=URL.createObjectURL(_compFile);
}

// ===== IMAGE CONVERTER =====
var _convFile=null;
function loadIC(inp){
  var f=inp.files[0];if(!f)return;_convFile=f;
  var prev=document.getElementById('imgCPrev');
  if(prev){prev.src=URL.createObjectURL(f);prev.classList.add('show');}
}
function convertImg(){
  if(!_convFile)return;
  var fmt=(document.getElementById('imgCFmt')||{value:'image/jpeg'}).value;
  var ext={' image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/bmp':'bmp'}[fmt]||'jpg';
  var img=new Image();
  img.onload=function(){
    var cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;
    cv.getContext('2d').drawImage(img,0,0);
    cv.toBlob(function(blob){
      var a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download=_convFile.name.replace(/\.[^.]+$/,'.'+ext);
      a.click();
    },fmt);
  };
  img.src=URL.createObjectURL(_convFile);
}

// ===== SVG TO PNG =====
var _svgData=null;
function loadSVG(inp){
  var f=inp.files[0];if(!f)return;
  var r=new FileReader();
  r.onload=function(e){_svgData=e.target.result;};
  r.readAsText(f);
}
function doSVG(){
  if(!_svgData){alert(T('Please select an SVG file first.','اختر ملف SVG أولاً.'));return;}
  var w=parseInt((document.getElementById('svgW')||{value:512}).value)||512;
  var blob=new Blob([_svgData],{type:'image/svg+xml'});
  var url=URL.createObjectURL(blob);
  var img=new Image();
  img.onload=function(){
    var ratio=img.height/img.width;
    var cv=document.getElementById('svgCv')||document.createElement('canvas');
    cv.width=w;cv.height=Math.round(w*ratio);
    cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
    cv.toBlob(function(b){
      var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='converted.png';a.click();
      URL.revokeObjectURL(url);
    },'image/png');
  };
  img.onerror=function(){alert(T('Could not convert SVG. Check the file.','تعذر تحويل SVG. تحقق من الملف.'));};
  img.src=url;
}

// ===== IMAGE COLOR ANALYZER =====
function analyzeColors(inp){
  var f=inp.files[0];if(!f)return;
  var img=new Image();
  img.onload=function(){
    var cv=document.getElementById('icCv');
    cv.width=img.width;cv.height=img.height;
    var ctx=cv.getContext('2d');ctx.drawImage(img,0,0);
    var d=ctx.getImageData(0,0,cv.width,cv.height).data;
    var colorMap={};
    for(var i=0;i<d.length;i+=16){
      var r=Math.round(d[i]/32)*32,g=Math.round(d[i+1]/32)*32,b=Math.round(d[i+2]/32)*32;
      var k='#'+[r,g,b].map(function(x){return Math.min(255,x).toString(16).padStart(2,'0');}).join('');
      colorMap[k]=(colorMap[k]||0)+1;
    }
    var sorted=Object.entries(colorMap).sort(function(a,b){return b[1]-a[1];}).slice(0,10);
    var pal=document.getElementById('icPal');
    pal.innerHTML=sorted.map(function(c){
      return '<div onclick="navigator.clipboard.writeText(\''+c[0]+'\');this.title=\'Copied!\'" title="Click to copy '+c[0]+'" style="width:48px;height:48px;background:'+c[0]+';border-radius:8px;cursor:pointer;border:2px solid var(--border);box-shadow:var(--shadow);position:relative;transition:transform .15s" onmouseover="this.style.transform=\'scale(1.1)\'" onmouseout="this.style.transform=\'\'"><div style="position:absolute;bottom:-18px;left:50%;transform:translateX(-50%);font-size:.58rem;font-weight:700;color:var(--text);white-space:nowrap">'+c[0]+'</div></div>';
    }).join('');
  };
  img.src=URL.createObjectURL(f.files?f.files[0]:f);
}

// ===== BASE64 =====
function doB64(mode){
  var v=(document.getElementById('b64I')||{value:''}).value;
  var r=document.getElementById('b64R'),cp=document.getElementById('b64Cp');
  if(!v)return;
  try{
    var result=mode==='e'?btoa(unescape(encodeURIComponent(v))):decodeURIComponent(escape(atob(v)));
    if(r){r.textContent=result;r.classList.add('show');}
    if(cp)cp.style.display='inline-flex';
  }catch(e){if(r){r.textContent='❌ '+T('Error: ','خطأ: ')+e.message;r.classList.add('show');}}
}

// ===== JSON FORMATTER =====
function doJSON(mode){
  var v=(document.getElementById('jInp')||{value:''}).value;
  var r=document.getElementById('jRes'),cp=document.getElementById('jCpBtn');
  if(!v)return;
  try{
    var parsed=JSON.parse(v);
    var result=mode==='f'?JSON.stringify(parsed,null,2):JSON.stringify(parsed);
    if(r){r.textContent=result;r.classList.add('show');}
    if(cp)cp.style.display='inline-flex';
  }catch(e){if(r){r.textContent='❌ '+T('Invalid JSON: ','JSON غير صالح: ')+e.message;r.classList.add('show');}}
}

// ===== HTML/CSS BEAUTIFIER =====
function doHTML(){
  var v=(document.getElementById('hInp')||{value:''}).value;
  var r=document.getElementById('hRes'),cp=document.getElementById('hCp');
  if(!v)return;
  var indent=0,result='';
  v.replace(/></g,'>\n<').split('\n').forEach(function(line){
    line=line.trim();
    if(!line)return;
    if(line.match(/^<\/[^>]+>/)&&indent>0)indent--;
    result+='  '.repeat(indent)+line+'\n';
    if(line.match(/^<[^\/!][^>]*[^\/]>$/)&&!line.match(/^<(br|hr|img|input|meta|link)/i))indent++;
  });
  if(r){r.textContent=result.trim();r.classList.add('show');}
  if(cp)cp.style.display='inline-flex';
}

// ===== YOUTUBE THUMBNAIL =====
function fetchYT(){
  var url=(document.getElementById('ytU')||{value:''}).value.trim();
  var m=url.match(/(?:v=|youtu\.be\/)([\w-]{11})/);
  if(!m){alert(T('Invalid YouTube URL','رابط يوتيوب غير صالح'));return;}
  var vid=m[1];
  document.getElementById('ytR').innerHTML=[
    {q:'maxresdefault',l:'HD 1280×720'},{q:'hqdefault',l:'HQ 480×360'},
    {q:'mqdefault',l:'MQ 320×180'},{q:'default',l:'SD 120×90'}
  ].map(function(t){
    var imgUrl='https://img.youtube.com/vi/'+vid+'/'+t.q+'.jpg';
    return '<div style="margin-bottom:.8rem"><div style="font-size:.74rem;font-weight:700;color:var(--text3);margin-bottom:.3rem">'+t.l+'</div>'
      +'<img src="'+imgUrl+'" style="width:100%;border-radius:8px;border:1px solid var(--border)">'
      +'<a href="'+imgUrl+'" target="_blank" download style="display:inline-flex;align-items:center;gap:.3rem;margin-top:.3rem;background:var(--accent-light);color:var(--accent);border:1px solid var(--accent-mid);padding:4px 12px;border-radius:6px;font-size:.74rem;font-weight:700;text-decoration:none">⬇️ Download</a>'
      +'</div>';
  }).join('');
}

// ============================================================
// ===== 🤖 GEMMA AI ASSISTANT (Cloudflare Workers AI) =====
// ============================================================
(function(){
  // Inject AI button into nav
  var navPrimary=document.querySelector('.nav-primary');
  // AI button removed per user request

  // Inject AI Panel HTML
  var panel=document.createElement('div');
  panel.id='aiPanel';
  panel.style.cssText='position:fixed;bottom:0;right:1rem;width:360px;max-width:95vw;z-index:9998;display:none;flex-direction:column;border-radius:16px 16px 0 0;box-shadow:0 -8px 40px rgba(66,133,244,.25);background:var(--surface);border:1.5px solid var(--border);border-bottom:none;overflow:hidden;animation:slideUpAI .3s ease';
  panel.innerHTML=`
    <div style="background:linear-gradient(135deg,#4285f4,#34a853);padding:.8rem 1rem;display:flex;align-items:center;justify-content:space-between;cursor:pointer" onclick="toggleAIPanel()">
      <div style="display:flex;align-items:center;gap:.5rem">
        <span style="font-size:1.2rem">🤖</span>
        <div>
          <div style="font-size:.88rem;font-weight:800;color:#fff">Gemma AI Assistant</div>
          <div style="font-size:.65rem;color:rgba(255,255,255,.8)">Powered by Google Gemma • Free</div>
        </div>
      </div>
      <button id="aiCloseBtn" onclick="event.stopPropagation();toggleAIPanel()" style="background:rgba(255,255,255,.2);border:none;color:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:.85rem;display:flex;align-items:center;justify-content:center">✕</button>
    </div>
    <div id="aiMessages" style="height:300px;overflow-y:auto;padding:.8rem;display:flex;flex-direction:column;gap:.6rem;scroll-behavior:smooth">
      <div style="display:flex;gap:.5rem;align-items:flex-start">
        <span style="font-size:1.1rem;flex-shrink:0">🤖</span>
        <div style="background:var(--accent-light);border:1px solid var(--accent-mid);border-radius:0 10px 10px 10px;padding:.6rem .8rem;font-size:.8rem;line-height:1.6;color:var(--text);max-width:85%">
          ${lang==='ar'?'أهلاً! أنا Gemma، مساعد الذكاء الاصطناعي من Google. يمكنك سؤالي عن أي شيء! 🌟':'Hi! I\'m Gemma, Google\'s AI assistant. Ask me anything! 🌟'}
        </div>
      </div>
    </div>
    <div style="padding:.6rem;border-top:1px solid var(--border);display:flex;gap:.4rem;background:var(--surface)">
      <input id="aiInput" type="text" placeholder="${lang==='ar'?'اسألني أي شيء...':'Ask me anything...'}" style="flex:1;border:1.5px solid var(--border);border-radius:8px;padding:8px 12px;font-family:var(--font);font-size:.82rem;outline:none;background:var(--bg);color:var(--text)" onkeydown="if(event.key==='Enter')sendAIMessage()">
      <button onclick="sendAIMessage()" style="background:linear-gradient(135deg,#4285f4,#34a853);color:#fff;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:.85rem;transition:opacity .18s" onmouseover="this.style.opacity='.85'" onmouseout="this.style.opacity='1'">➤</button>
    </div>
  `;
  document.body.appendChild(panel);

  // Add CSS animation
  var style=document.createElement('style');
  style.textContent='@keyframes slideUpAI{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}';
  document.head.appendChild(style);

  // Conversation history for context memory
  var aiHistory=[];

  window.toggleAIPanel=function(){
    var p=document.getElementById('aiPanel');
    if(!p)return;
    p.style.display=p.style.display==='none'?'flex':'none';
    if(p.style.display==='flex'){
      var inp=document.getElementById('aiInput');
      if(inp)setTimeout(function(){inp.focus();},100);
    }
  };

  window.sendAIMessage=async function(){
    var inp=document.getElementById('aiInput');
    var msgs=document.getElementById('aiMessages');
    if(!inp||!msgs)return;
    var text=inp.value.trim();
    if(!text)return;
    inp.value='';

    // User bubble
    msgs.insertAdjacentHTML('beforeend',
      '<div style="display:flex;gap:.5rem;justify-content:flex-end">'
      +'<div style="background:linear-gradient(135deg,#4285f4,#34a853);color:#fff;border-radius:10px 10px 0 10px;padding:.6rem .8rem;font-size:.8rem;line-height:1.6;max-width:85%">'+escapeHTML(text)+'</div>'
      +'<span style="font-size:1.1rem;flex-shrink:0">👤</span></div>');
    msgs.scrollTop=msgs.scrollHeight;

    // Typing indicator
    var typId='ai-typing-'+Date.now();
    msgs.insertAdjacentHTML('beforeend',
      '<div id="'+typId+'" style="display:flex;gap:.5rem;align-items:flex-start">'
      +'<span style="font-size:1.1rem;flex-shrink:0">🤖</span>'
      +'<div style="background:var(--accent-light);border:1px solid var(--accent-mid);border-radius:0 10px 10px 10px;padding:.6rem .8rem;font-size:.8rem;color:var(--text3)">⏳ '+(lang==='ar'?'جاري التفكير...':'Thinking...')+'</div></div>');
    msgs.scrollTop=msgs.scrollHeight;

    // Add user message to history
    aiHistory.push({role:'user',content:text});

    // Keep last 10 messages only to avoid token limit
    if(aiHistory.length>10) aiHistory=aiHistory.slice(-10);

    try{
      var response=await fetch('https://purple-dust-9f2cworker.moky-nova.workers.dev',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          messages:[
            {role:'system',content:'أنت جيما، مساعد ذكاء اصطناعي ذكي ومفيد مدمج في موقع ToolBox Pro Max. قواعد مهمة جداً:\n1. إذا كتب المستخدم بالعربية، رد بالعربية فقط — لا تكتب إنجليزي أبداً.\n2. إذا كتب بالإنجليزية، رد بالإنجليزية فقط — لا تكتب عربي أبداً.\n3. لا تبدأ ردك بـ "Hi there" أو ترحيب في كل رسالة — رد طبيعي زي محادثة حقيقية.\n4. كن مختصراً ومفيداً — لا تكرر نفسك.\n5. إذا سألك عن الكود أو البرمجة، اعطه كود كامل وشرح واضح.\n6. كن طبيعياً في محادثتك — مش روبوت.'},
            ...aiHistory
          ],
          max_tokens:800
        })
      });

      var data=await response.json();
      var reply='';
      if(data.result&&data.result.response){
        reply=data.result.response;
        // Save assistant reply to history
        aiHistory.push({role:'assistant',content:reply});
      } else if(data.errors&&data.errors.length){
        reply=lang==='ar'?'⚠️ لم أتمكن من الاتصال بالـ AI. تأكد من إعداد Cloudflare API.':'⚠️ Could not connect to AI. Please configure Cloudflare API.';
      } else {
        reply=lang==='ar'?'عذراً، حدث خطأ. حاول مرة أخرى.':'Sorry, an error occurred. Please try again.';
      }

      var typEl=document.getElementById(typId);
      if(typEl)typEl.remove();
      msgs.insertAdjacentHTML('beforeend',
        '<div style="display:flex;gap:.5rem;align-items:flex-start">'
        +'<span style="font-size:1.1rem;flex-shrink:0">🤖</span>'
        +'<div style="background:var(--accent-light);border:1px solid var(--accent-mid);border-radius:0 10px 10px 10px;padding:.6rem .8rem;font-size:.8rem;line-height:1.6;color:var(--text);max-width:85%">'+escapeHTML(reply)+'</div></div>');
      msgs.scrollTop=msgs.scrollHeight;

    }catch(e){
      var typEl2=document.getElementById(typId);
      if(typEl2)typEl2.remove();
      msgs.insertAdjacentHTML('beforeend',
        '<div style="display:flex;gap:.5rem;align-items:flex-start">'
        +'<span style="font-size:1.1rem;flex-shrink:0">🤖</span>'
        +'<div style="background:var(--red-light);border:1px solid var(--red);border-radius:0 10px 10px 10px;padding:.6rem .8rem;font-size:.8rem;color:var(--red);max-width:85%">'
        +(lang==='ar'?'❌ خطأ في الاتصال. تأكد من إعداد Cloudflare Workers AI.':'❌ Connection error. Please configure Cloudflare Workers AI.')
        +'</div></div>');
      msgs.scrollTop=msgs.scrollHeight;
    }
  };

  function escapeHTML(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
})();


// ============================================================
// ===== SIDEBAR + NEW HOME JS =====
// ============================================================
var sbOpen = window.innerWidth > 900;

function toggleSidebar(){
  sbOpen = !sbOpen;
  var sb = document.getElementById('tbSidebar');
  var btn = document.getElementById('sbToggleBtn');
  sb.classList.toggle('sb-collapsed', !sbOpen);
  btn.textContent = sbOpen ? '◀' : '▶';
  btn.style.left = sbOpen ? '236px' : '6px';
  // Adjust toggle position
  if(!sbOpen) btn.classList.add('collapsed');
  else btn.classList.remove('collapsed');
}

// Init sidebar state
(function(){
  var sb = document.getElementById('tbSidebar');
  var btn = document.getElementById('sbToggleBtn');
  if(!sbOpen){
    sb.classList.add('sb-collapsed');
    btn.textContent = '▶';
    btn.style.left = '6px';
  }
})();

// Render sidebar tools list
function renderSidebarTools(){
  var list = document.getElementById('sbToolsList');
  if(!list) return;
  list.innerHTML = TOOLS.map(function(t){
    return '<button class="sb-tool-item" onclick="openTool(\''+t.id+'\')" title="'+t.name[lang]+'">'
      +'<span class="sb-tool-icon">'+t.icon+'</span>'
      +'<span style="overflow:hidden;white-space:nowrap;text-overflow:ellipsis">'+t.name[lang]+'</span>'
      +'</button>';
  }).join('');
}

function sbSearchTools(){
  var q = ((document.getElementById('sbSearch')||{}).value||'').toLowerCase();
  var items = document.querySelectorAll('.sb-tool-item');
  items.forEach(function(item){
    item.style.display = item.title.toLowerCase().includes(q) ? '' : 'none';
  });
}

// Home tools rendering
var homeCurCat = 'all';
function homeFilterCat(cat, btn){
  homeCurCat = cat;
  document.querySelectorAll('#homeToolCats .cat-tab').forEach(function(b){b.classList.remove('active');});
  if(btn) btn.classList.add('active');
  renderHomeTools();
}

function renderHomeTools(){
  var q = ((document.getElementById('homeToolSearch')||{}).value||'').toLowerCase().trim();
  var list = TOOLS;
  if(homeCurCat !== 'all') list = list.filter(function(t){return t.cat === homeCurCat;});
  if(q) list = list.filter(function(t){
    var name = t.name && t.name.en ? t.name.en.toLowerCase() : '';
    var desc = t.desc && t.desc.en ? t.desc.en.toLowerCase() : '';
    var tags = t.tags && t.tags.en ? t.tags.en.join(' ').toLowerCase() : '';
    return name.includes(q) || desc.includes(q) || tags.includes(q);
  });
  var cnt = document.getElementById('homeToolCount');
  if(cnt) cnt.textContent = list.length + (list.length === 1 ? ' tool' : ' tools');
  var grid = document.getElementById('homeToolsGrid');
  if(!grid) return;
  if(!list.length){
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text3)"><div style="font-size:3rem;margin-bottom:1rem">🔍</div><div style="font-weight:700">No tools found</div><div style="font-size:0.85rem;opacity:0.7">Try a different search term</div></div>';
    return;
  }
  // Build URL - always use the slug-based page if available
  var isLocal = window.location.protocol === 'file:';
  grid.innerHTML = list.map(function(t){
    var slug = (typeof TOOL_SLUGS !== 'undefined' && TOOL_SLUGS[t.id]) ? TOOL_SLUGS[t.id] : null;
    var href = slug ? (isLocal ? 'tools/' + slug + '.html' : '/tools/' + slug) : ('#' + t.id);
    var iconBg = t.color ? t.color : 'var(--accent-light)';
    return '<a href="' + href + '" class="apple-card" style="text-decoration:none;">'
      + '<div class="apple-card-icon" style="background:' + iconBg + '; font-style:normal; font-weight:700;">' + t.icon + '</div>'
      + '<div>'
      + '<h3 style="margin:0 0 6px; font-weight:700; font-size:1rem; color:var(--text);">' + (t.name && t.name.en ? t.name.en : t.name) + '</h3>'
      + '<p style="font-size:0.8rem; color:var(--text3); margin:0; line-height:1.5; display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">' + (t.desc && t.desc.en ? t.desc.en : '') + '</p>'
      + '</div>'
      + '</a>';
  }).join('');
}

// Update sidebar active item
function updateSidebarActive(section){
  document.querySelectorAll('.sb-item').forEach(function(b){b.classList.remove('active');});
  var el = document.getElementById('sbi-'+section);
  if(el) el.classList.add('active');
  else document.getElementById('sbi-home').classList.add('active');
}

// Override showSection to update sidebar
var _origShowSection = showSection;
function showSection(id){
  _origShowSection(id);
  updateSidebarActive(id);
}
function goHome(){
  location.hash='home';
  updateSidebarActive('home');
}

// Init on app start
(function(){
  function _initUI(){
    try{renderSidebarTools();}catch(e){}
    try{renderHomeTools();}catch(e){}
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',_initUI);}
  else{_initUI();}
})();

// ── Restore radio bar across ALL pages on navigation ──
function rbRestoreFromStorage(){
  try{
    var _rbs=JSON.parse(localStorage.getItem('tbp_rb_state')||'null');
    if(!_rbs||!_rbs.url||!_rbs.name) return;
    rbStation={url:_rbs.url,name:_rbs.name,country:_rbs.country||''};
    var _rbBar=document.getElementById('radioBar');
    var _rbName=document.getElementById('rbName');
    if(!_rbBar||!_rbName) return;
    _rbName.textContent=_rbs.name;
    var _rbLive=document.getElementById('rbLive');
    if(_rbLive) _rbLive.textContent='Live'+(_rbs.country?' \u2022 '+_rbs.country:'');
    var _rbVol=document.getElementById('rbVol');
    if(_rbVol) _rbVol.value=_rbs.vol||0.8;
    var _rbBtn=document.getElementById('rbPlayPauseBtn');
    rbUpdateHeart();
    
    // MOBILE FIX: On radio page, don't auto-play (radio page has its own player)
    // Only show bar in paused state so user can click to resume
    var isRadioPage = window.location.pathname.indexOf('/radio') > -1 || 
                      window.location.href.indexOf('radio.html') > -1;
    
    if(_rbs.playing && !isRadioPage){
      // Check if audio is already playing (singleton check)
      var _a=rbGetAudio();
      if(!_a.src || _a.paused){
        _a.src=sanitizeStreamUrl(_rbs.url);
        _a.volume=parseFloat(_rbs.vol||0.8);
        _a.play().catch(function(){});
      }
      _rbBar.classList.add('visible');
      _rbBar.classList.remove('paused');
      document.body.classList.add('radio-playing');
      if(_rbBtn){_rbBtn.textContent='\u23f8';_rbBtn.title='Pause';}
    } else {
      // Show bar as paused (let user manually tap play)
      _rbBar.classList.add('visible');
      _rbBar.classList.add('paused');
      document.body.classList.add('radio-playing');
      if(_rbBtn){_rbBtn.textContent='\u25b6';_rbBtn.title='Play';}
    }
  }catch(e){console.error('Radio restore error:',e);}
}
// Run immediately if DOM ready, otherwise wait
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded', rbRestoreFromStorage);
} else {
  rbRestoreFromStorage();
}
// Also init after TOOLS is defined (runs after scripts)
setTimeout(function(){
  renderSidebarTools();
  renderHomeTools();
}, 100);

// ============================================================
// ===== MAXI AI — Full Experience =====
// ============================================================
var MX_WORKER='https://purple-dust-9f2cworker.moky-nova.workers.dev';
var MX_KEY='tbp_maxi_v1';
var mxChats={}, mxCurId=null, mxSbOpen=true, mxBusy=false;

function mxLoad(){try{mxChats=JSON.parse(localStorage.getItem(MX_KEY)||'{}')}catch(e){mxChats={}};}
function mxSave(){try{localStorage.setItem(MX_KEY,JSON.stringify(mxChats));}catch(e){}}

function initMaxi(){
  mxLoad();
  mxRenderHistory();
  var last=localStorage.getItem('tbp_maxi_last');
  if(last&&mxChats[last]) mxOpenChat(last);
  if(window.innerWidth<640){mxSbOpen=false;document.getElementById('maxiSidebar').classList.add('sb-hidden');}
}

function mxToggleSidebar(){
  mxSbOpen=!mxSbOpen;
  document.getElementById('maxiSidebar').classList.toggle('sb-hidden',!mxSbOpen);
}

function mxNewChat(){
  mxCurId=null;
  localStorage.removeItem('tbp_maxi_last');
  document.getElementById('maxiWelcome').style.display='flex';
  document.getElementById('maxiMessages').style.display='none';
  document.getElementById('maxiMessages').innerHTML='';
  document.getElementById('maxiInput').value='';
  document.querySelectorAll('.mx-hi').forEach(function(i){i.classList.remove('active');});
  if(window.innerWidth<640){mxSbOpen=false;document.getElementById('maxiSidebar').classList.add('sb-hidden');}
}

function mxCreateChat(firstMsg){
  var id='mx_'+Date.now();
  var title=firstMsg.length>45?firstMsg.substring(0,45)+'…':firstMsg;
  mxChats[id]={id:id,title:title,messages:[],created:Date.now(),updated:Date.now()};
  mxCurId=id;
  localStorage.setItem('tbp_maxi_last',id);
  mxSave();
  mxRenderHistory();
  return id;
}

function mxOpenChat(id){
  if(!mxChats[id])return;
  mxCurId=id;
  localStorage.setItem('tbp_maxi_last',id);
  var chat=mxChats[id];
  document.getElementById('maxiWelcome').style.display='none';
  var msgs=document.getElementById('maxiMessages');
  msgs.style.display='flex';
  msgs.innerHTML='';
  chat.messages.forEach(function(m){mxAddBubble(m.role,m.content,false);});
  msgs.scrollTop=msgs.scrollHeight;
  document.querySelectorAll('.mx-hi').forEach(function(i){i.classList.remove('active');});
  var el=document.getElementById('mxhi-'+id);if(el)el.classList.add('active');
  if(window.innerWidth<640){mxSbOpen=false;document.getElementById('maxiSidebar').classList.add('sb-hidden');}
}

function mxDelChat(id,e){
  e.stopPropagation();
  delete mxChats[id];
  mxSave();
  if(mxCurId===id)mxNewChat();
  mxRenderHistory();
}

function mxRenderHistory(){
  var list=document.getElementById('mxHistList');if(!list)return;
  var q=((document.getElementById('mxSrchInp')||{}).value||'').toLowerCase();
  var sorted=Object.values(mxChats).sort(function(a,b){return b.updated-a.updated;});
  var filtered=q?sorted.filter(function(c){return c.title.toLowerCase().includes(q);}):sorted;
  if(!filtered.length){
    list.innerHTML='<div style="text-align:center;padding:1.5rem;font-size:.74rem;color:var(--text3)">'+(q?'No results':'No chats yet<br><small>Start a conversation!</small>')+'</div>';
    return;
  }
  list.innerHTML=filtered.map(function(c){
    var d=new Date(c.updated).toLocaleDateString();
    var ac=c.id===mxCurId?' active':'';
    return '<div class="mx-hi'+ac+'" id="mxhi-'+c.id+'" onclick="mxOpenChat(\''+c.id+'\')">'
      +'<div style="flex:1;min-width:0"><div class="mx-hi-title">'+mxEsc(c.title)+'</div>'
      +'<div class="mx-hi-date">'+d+' · '+c.messages.length+' msgs</div></div>'
      +'<button class="mx-hi-del" onclick="mxDelChat(\''+c.id+'\',event)" title="Delete">🗑</button>'
      +'</div>';
  }).join('');
}

function mxSend(){
  var inp=document.getElementById('maxiInput');
  var text=inp.value.trim();
  if(!text||mxBusy)return;
  inp.value='';inp.style.height='auto';
  mxDoSend(text);
}

function mxSuggest(text){mxDoSend(text);}

async function mxDoSend(text){
  if(mxBusy)return;
  mxBusy=true;
  document.getElementById('maxiSendBtn').disabled=true;
  if(!mxCurId)mxCreateChat(text);
  document.getElementById('maxiWelcome').style.display='none';
  var msgs=document.getElementById('maxiMessages');
  msgs.style.display='flex';
  mxChats[mxCurId].messages.push({role:'user',content:text});
  mxChats[mxCurId].updated=Date.now();
  mxSave();
  mxAddBubble('user',text,true);
  // Typing
  var tid='mxt-'+Date.now();
  msgs.insertAdjacentHTML('beforeend','<div id="'+tid+'" class="mx-msg"><div class="mx-av ai">🤖</div><div class="mx-bub ai"><div class="mx-typing"><span></span><span></span><span></span></div></div></div>');
  msgs.scrollTop=msgs.scrollHeight;
  var history=mxChats[mxCurId].messages.slice(-14);
  try{
    var resp=await fetch(MX_WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      messages:[
        {role:'system',content:'أنت Maxi، مساعد ذكاء اصطناعي ذكي مدمج في موقع ToolBox Pro Max.\nقواعد صارمة:\n1. إذا كتب المستخدم بالعربية رد بالعربية فقط — ولا حرف إنجليزي.\n2. إذا كتب بالإنجليزية رد بالإنجليزية فقط.\n3. رد طبيعي ومختصر — لا تبدأ بترحيب في كل رسالة.\n4. إذا طُلب منك كود اعطه كاملاً مع شرح واضح.\n5. تذكر سياق المحادثة كاملاً.'},
        ...history
      ],
      max_tokens:1000
    })});
    var data=await resp.json();
    var reply=data.result&&data.result.response?data.result.response:(lang==='ar'?'⚠️ حدث خطأ. حاول مرة أخرى.':'⚠️ Something went wrong. Please try again.');
    var tEl=document.getElementById(tid);if(tEl)tEl.remove();
    mxChats[mxCurId].messages.push({role:'assistant',content:reply});
    mxChats[mxCurId].updated=Date.now();
    mxSave();
    mxRenderHistory();
    mxAddBubble('assistant',reply,true);
  }catch(e){
    var tEl2=document.getElementById(tid);if(tEl2)tEl2.remove();
    mxAddBubble('assistant',lang==='ar'?'❌ خطأ في الاتصال.':'❌ Connection error.',true);
  }
  mxBusy=false;
  document.getElementById('maxiSendBtn').disabled=false;
  document.getElementById('maxiInput').focus();
}

function mxAddBubble(role,content,scroll){
  var msgs=document.getElementById('maxiMessages');
  var isUser=role==='user';
  var fmt=mxEsc(content)
    .replace(/```[\w]*\n?([\s\S]*?)```/g,'<pre>$1</pre>')
    .replace(/`([^`\n]+)`/g,'<code>$1</code>')
    .replace(/\n/g,'<br>');
  msgs.insertAdjacentHTML('beforeend',
    '<div class="mx-msg'+(isUser?' mx-user':'')+'">'
    +'<div class="mx-av '+(isUser?'user':'ai')+'">'+(isUser?'👤':'🤖')+'</div>'
    +'<div class="mx-bub '+(isUser?'user':'ai')+'">'+fmt+'</div>'
    +'</div>');
  if(scroll)msgs.scrollTop=msgs.scrollHeight;
}

function mxDownloadPDF(){
  if(!mxCurId||!mxChats[mxCurId]||!mxChats[mxCurId].messages.length){
    alert(lang==='ar'?'لا توجد محادثة لتنزيلها':'No chat to download');return;
  }
  var chat=mxChats[mxCurId];
  var rows=chat.messages.map(function(m,i){
    var isUser=m.role==='user';
    var who=isUser?'👤 You':'🤖 Maxi';
    var bg=isUser?'#e8f0fe':'#f8f9fa';
    var bc=isUser?'#4285f4':'#34a853';
    return '<div style="margin-bottom:14px;padding:12px 16px;background:'+bg+';border-radius:10px;border-left:4px solid '+bc+'">'
      +'<div style="font-size:11px;font-weight:700;color:'+bc+';margin-bottom:6px">'+who+'</div>'
      +'<div style="font-size:13px;color:#1a1a2e;line-height:1.75;white-space:pre-wrap">'+mxEsc(m.content)+'</div>'
      +'</div>';
  }).join('');
  var html='<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Maxi Chat — '+mxEsc(chat.title)+'</title>'
    +'<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;max-width:720px;margin:40px auto;padding:24px;color:#1a1a2e;background:#fff}'
    +'.hd{background:linear-gradient(135deg,#4285f4,#34a853);border-radius:14px;padding:22px 24px;color:#fff;margin-bottom:24px}'
    +'.hd h1{font-size:20px;font-weight:900;margin-bottom:4px}.hd p{font-size:12px;opacity:.85}'
    +'.ft{text-align:center;margin-top:28px;padding-top:14px;border-top:1px solid #eee;font-size:11px;color:#888}'
    +'@media print{body{margin:0}@page{margin:15mm}}</style></head>'
    +'<body><div class="hd"><h1>🤖 Maxi AI — Chat Export</h1>'
    +'<p>'+mxEsc(chat.title)+' · '+new Date(chat.created).toLocaleString()+' · '+chat.messages.length+' messages</p></div>'
    +rows+'<div class="ft">Generated by ToolBox Pro Max · toolboxpromax.com<br>🔒 This conversation was stored only on your device.</div>'
    +'</body></html>';
  var win=window.open('','_blank');
  win.document.write(html);
  win.document.close();
  setTimeout(function(){win.print();},600);
}

function mxEsc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

// ===== QR CODE GENERATOR =====
var _wifiSec = 'WPA';

function updateQRF(){
  var t = document.getElementById('qrT');
  if(!t) return;
  var type = t.value;
  var flds = document.getElementById('qrFlds');
  if(!flds) return;
  if(type==='url') flds.innerHTML='<div class="fg"><label class="fl">URL</label><input class="fi" id="qrV" placeholder="https://example.com" value="https://toolboxpromax.com"></div>';
  else if(type==='phone') flds.innerHTML='<div class="fg"><label class="fl">'+T('Phone Number','رقم الهاتف')+'</label><input class="fi" id="qrV" placeholder="+201234567890" type="tel"></div>';
  else if(type==='text') flds.innerHTML='<div class="fg"><label class="fl">'+T('Text','النص')+'</label><textarea class="fta" id="qrV" rows="3" placeholder="'+T('Enter your text...','أدخل النص...')+'"></textarea></div>';
  else if(type==='vcard') flds.innerHTML=
    '<div class="two-col">'+
    '<div class="fg"><label class="fl">'+T('First Name','الاسم الأول')+'</label><input class="fi" id="vcFN" placeholder="John"></div>'+
    '<div class="fg"><label class="fl">'+T('Last Name','الاسم الأخير')+'</label><input class="fi" id="vcLN" placeholder="Doe"></div>'+
    '</div>'+
    '<div class="fg"><label class="fl">'+T('Company','الشركة')+'</label><input class="fi" id="vcOrg" placeholder="ACME Corp"></div>'+
    '<div class="fg"><label class="fl">'+T('Job Title','المسمى الوظيفي')+'</label><input class="fi" id="vcTitle" placeholder="Software Engineer"></div>'+
    '<div class="fg"><label class="fl">'+T('Phone','الهاتف')+'</label><input class="fi" id="vcTel" placeholder="+201234567890" type="tel"></div>'+
    '<div class="fg"><label class="fl">'+T('Email','البريد الإلكتروني')+'</label><input class="fi" id="vcEmail" placeholder="john@example.com" type="email"></div>'+
    '<div class="fg"><label class="fl">'+T('Website','الموقع')+'</label><input class="fi" id="vcURL" placeholder="https://example.com"></div>'+
    '<div class="fg"><label class="fl">'+T('Address','العنوان')+'</label><input class="fi" id="vcAddr" placeholder="123 Main St, Cairo, Egypt"></div>';
}

function makeQR(){
  var t = document.getElementById('qrT');
  if(!t) return;
  var type = t.value;
  var sz = parseInt(document.getElementById('qrSz').value)||200;
  var data = '';

  if(type==='url'||type==='phone'||type==='text'){
    var v = document.getElementById('qrV');
    if(!v||!v.value.trim()){alert(T('Please enter a value first.','من فضلك أدخل قيمة أولاً.')); return;}
    data = type==='phone' ? 'tel:'+v.value.trim() : v.value.trim();
  } else if(type==='vcard'){
    var fn=document.getElementById('vcFN')||{value:''};
    var ln=document.getElementById('vcLN')||{value:''};
    var org=document.getElementById('vcOrg')||{value:''};
    var title=document.getElementById('vcTitle')||{value:''};
    var tel=document.getElementById('vcTel')||{value:''};
    var email=document.getElementById('vcEmail')||{value:''};
    var url=document.getElementById('vcURL')||{value:''};
    var addr=document.getElementById('vcAddr')||{value:''};
    if(!fn.value&&!ln.value){alert(T('Please enter at least a name.','من فضلك أدخل اسماً على الأقل.')); return;}
    data = 'BEGIN:VCARD\nVERSION:3.0\n'+
      'N:'+ln.value+';'+fn.value+';;;\n'+
      'FN:'+fn.value+' '+ln.value+'\n'+
      (org.value?'ORG:'+org.value+'\n':'')+
      (title.value?'TITLE:'+title.value+'\n':'')+
      (tel.value?'TEL:'+tel.value+'\n':'')+
      (email.value?'EMAIL:'+email.value+'\n':'')+
      (url.value?'URL:'+url.value+'\n':'')+
      (addr.value?'ADR:;;'+addr.value+';;;;\n':'')+
      'END:VCARD';
  }

  var out = document.getElementById('qrOut');
  out.innerHTML = '';
  var div = document.createElement('div');
  out.appendChild(div);
  try {
    new QRCode(div, {text: data, width: sz, height: sz, correctLevel: QRCode.CorrectLevel.M});
    var dl = document.getElementById('qrDl');
    if(dl) dl.style.display='block';
  } catch(e){
    out.innerHTML='<div class="error-note">Error: '+e.message+'</div>';
  }
}

function setWifi(sec, btn){
  _wifiSec = sec;
  document.querySelectorAll('.wifi-btn').forEach(function(b){b.classList.remove('active');});
  if(btn) btn.classList.add('active');
  var pg = document.getElementById('wPG');
  if(pg) pg.style.display = sec==='nopass' ? 'none' : 'block';
}

function makeWifi(){
  var ssid = document.getElementById('wSSID');
  var pass = document.getElementById('wPass');
  if(!ssid||!ssid.value.trim()){alert(T('Please enter the network name (SSID).','من فضلك أدخل اسم الشبكة.')); return;}
  var p = (pass&&pass.value) ? pass.value : '';
  var data = 'WIFI:T:'+_wifiSec+';S:'+ssid.value.trim()+';P:'+p+';;';

  var out = document.getElementById('wOut');
  out.innerHTML = '';
  var div = document.createElement('div');
  out.appendChild(div);
  try {
    new QRCode(div, {text: data, width: 220, height: 220, correctLevel: QRCode.CorrectLevel.M});
    var dl = document.getElementById('wDl');
    if(dl) dl.style.display='block';
    // إضافة label تحت الـ QR
    var lbl = document.createElement('div');
    lbl.style.cssText='text-align:center;margin-top:.5rem;font-size:.78rem;color:var(--text3);font-weight:600';
    lbl.textContent = '📶 '+ssid.value.trim();
    out.appendChild(lbl);
  } catch(e){
    out.innerHTML='<div class="error-note">Error: '+e.message+'</div>';
  }
}

function dlQR(containerId){
  var container = document.getElementById(containerId);
  if(!container) return;
  var img = container.querySelector('img');
  var canvas = container.querySelector('canvas');
  var dataUrl;
  if(canvas) dataUrl = canvas.toDataURL('image/png');
  else if(img) dataUrl = img.src;
  else { alert(T('Generate a QR code first!','ولّد QR Code أولاً!')); return; }
  var a = document.createElement('a');
  a.href = dataUrl;
  a.download = containerId==='wOut' ? 'wifi-qr.png' : 'qrcode.png';
  a.click();
}

// ===== NEW APPLE SLIDESHOW LOGIC =====
let hssSlideIdx = 0;
let hssSlideTimer = null;
const hssCount = 3;

function hssGoto(n) {
  hssSlideIdx = ((n % hssCount) + hssCount) % hssCount;
  
  const slides = document.querySelectorAll('#heroSlideshow .hero-slide');
  if(slides.length === 0) return;
  
  slides.forEach((s, i) => s.classList.toggle('active', i === hssSlideIdx));
  
  const dots = document.querySelectorAll('#slideDots .dot');
  dots.forEach((d, i) => d.classList.toggle('active', i === hssSlideIdx));
  
  clearInterval(hssSlideTimer);
  hssSlideTimer = setInterval(() => hssGoto(hssSlideIdx + 1), 5000);
}

function hssPrev() { hssGoto(hssSlideIdx - 1); }
function hssNext() { hssGoto(hssSlideIdx + 1); }

window.hssGoto = hssGoto;
window.hssPrev = hssPrev;
window.hssNext = hssNext;

window.addEventListener('load', () => { setTimeout(() => hssGoto(0), 100); });

// Touch support for slideshow
(function(){
  let sx=0,sy=0;
  document.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
  document.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-sx;
    const dy=e.changedTouches[0].clientY-sy;
    if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>40){
      const wrap=document.getElementById('heroSlideshow');
      if(wrap&&wrap.contains(e.target)){dx>0?hssPrev():hssNext();}
    }
  },{passive:true});
})();

// ===== HIGH SCORES SYSTEM =====
function getHS(gameId){return parseInt(localStorage.getItem('hs_'+gameId)||'0');}
function setHS(gameId,score){
  const old=getHS(gameId);
  if(score>old){localStorage.setItem('hs_'+gameId,score);return true;}
  return false;
}
function clearAllHS(){
  ['snake','2048','mathquiz','reaction','typing','sudoku','hangman','wordle','colormatch','whackamole','memory','guessnum','rps'].forEach(id=>localStorage.removeItem('hs_'+id));
  renderGames();
}

function showHSPanel(gameId,scoreName,scoreVal){
  const hs=getHS(gameId);
  const isNew=setHS(gameId,scoreVal);
  return `<div class="hs-panel">
    <h4>🏆 ${T('Best Score','أفضل نقاط')}</h4>
    ${isNew&&scoreVal>0?`<div style="color:var(--green);font-size:.8rem;font-weight:700;margin-bottom:.4rem">🎉 ${T('New Record!','رقم قياسي جديد!')}</div>`:''}
    <div class="hs-row"><span class="hs-game">${scoreName}</span><span class="hs-val">${getHS(gameId)}</span></div>
  </div>`;
}

// ===== SUDOKU GAME =====
function initSudoku(){
  const inner=document.getElementById('gameInner');
  // Generate a simple puzzle
  const base=[[5,3,0,0,7,0,0,0,0],[6,0,0,1,9,5,0,0,0],[0,9,8,0,0,0,0,6,0],
               [8,0,0,0,6,0,0,0,3],[4,0,0,8,0,3,0,0,1],[7,0,0,0,2,0,0,0,6],
               [0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9]];
  const solution=[[5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],
                  [8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],
                  [9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]];
  let errors=0;
  const render=()=>{
    inner.innerHTML=`<h3 style="text-align:center;margin-bottom:.5rem">🔢 Sudoku</h3>
      <div class="game-score">
        <div class="game-stat">${T('Errors','أخطاء')}: <span id="sudErr">${errors}</span>/5</div>
        <button class="game-stat" style="cursor:pointer;border:none;background:var(--accent-light);color:var(--accent)" onclick="initSudoku()">${T('New Game','لعبة جديدة')}</button>
      </div>
      <div id="sudBoard" style="display:grid;grid-template-columns:repeat(9,1fr);gap:1px;max-width:320px;margin:1rem auto;background:var(--border2);border:3px solid var(--accent);border-radius:8px;overflow:hidden"></div>
      <div id="sudMsg" style="text-align:center;font-size:.85rem;margin-top:.5rem;font-weight:700"></div>`;
    const board=document.getElementById('sudBoard');
    for(let r=0;r<9;r++){
      for(let c=0;c<9;c++){
        const cell=document.createElement('div');
        const v=base[r][c];
        const borderR=r===2||r===5?'border-bottom:2.5px solid var(--accent2)':'';
        const borderC=c===2||c===5?'border-right:2.5px solid var(--accent2)':'';
        cell.style.cssText=`width:100%;aspect-ratio:1;display:flex;align-items:center;justify-content:center;background:${v?'var(--accent-light)':'var(--card)'};font-size:.9rem;font-weight:${v?'800':'600'};color:${v?'var(--accent)':'var(--text)'};cursor:${v?'default':'pointer'};user-select:none;${borderR};${borderC}`;
        if(v){cell.textContent=v;}
        else{
          cell.dataset.r=r;cell.dataset.c=c;
          cell.onclick=function(){
            if(errors>=5)return;
            const n=prompt(T('Enter number 1-9:','أدخل رقم 1-9:'));
            if(!n||isNaN(n)||n<1||n>9)return;
            if(parseInt(n)===solution[r][c]){
              this.textContent=n;this.style.background='var(--green-light)';this.style.color='var(--green)';this.onclick=null;
              base[r][c]=parseInt(n);
              // Check win
              if(base.every((row,ri)=>row.every((v,ci)=>v===solution[ri][ci]))){
                document.getElementById('sudMsg').innerHTML=`🎉 ${T('Solved! Excellent!','محلول! ممتاز!')}${showHSPanel('sudoku','Solved','1')}`;
              }
            } else {
              errors++;document.getElementById('sudErr').textContent=errors;
              this.style.background='var(--red-light)';this.style.color='var(--red)';
              setTimeout(()=>{this.style.background='var(--card)';this.style.color='var(--text)';},600);
              if(errors>=5){document.getElementById('sudMsg').innerHTML=`❌ ${T('Game Over! Too many errors.','انتهت اللعبة! أخطاء كثيرة.')}`;}
            }
          };
        }
        board.appendChild(cell);
      }
    }
  };
  render();
}

// ===== HANGMAN GAME =====


// ===== HANGMAN GAME =====
function initHangman(){
  var words=['javascript','python','computer','browser','keyboard','monitor','internet','website','program','developer','function','variable','algorithm'];
  var word=words[Math.floor(Math.random()*words.length)];
  var guessed=[],wrong=0,maxWrong=6;
  var inner=document.getElementById('gameInner');
  if(!inner) return;
  var render=function(){
    var display=word.split('').map(function(l){return guessed.includes(l)?l:'_';}).join(' ');
    var won=word.split('').every(function(l){return guessed.includes(l);});
    var lost=wrong>=maxWrong;
    var letters='abcdefghijklmnopqrstuvwxyz'.split('').map(function(l){
      var color=guessed.includes(l)?(word.includes(l)?'var(--green)':'var(--red)'):'var(--border)';
      var bg=guessed.includes(l)?(word.includes(l)?'var(--green-light)':'var(--red-light)'):'var(--card)';
      return '<button onclick="hm_guess(\''+l+'\')" style="width:34px;height:34px;border-radius:7px;border:1.5px solid '+color+';background:'+bg+';font-weight:700;cursor:pointer;font-size:.78rem;'+(guessed.includes(l)?'pointer-events:none':'')+'">'+ l +'</button>';
    }).join('');
    inner.innerHTML='<h3 style="text-align:center;margin-bottom:.5rem">🔤 '+T('Hangman','Hangman')+'</h3>'
      +'<div style="text-align:center;font-size:.9rem;color:var(--text2);margin-bottom:.5rem">'+T('Wrong','Wrong')+': '+wrong+'/'+maxWrong+'</div>'
      +'<div style="text-align:center;font-size:1.5rem;font-weight:800;letter-spacing:.35rem;margin:1rem 0;color:var(--accent)">'+display+'</div>'
      +(won?'<div class="game-win"><div class="w-icon">🎉</div><h3>'+T('You Won!','You Won!')+'</h3><p>'+T('The word was: ','The word was: ')+'<strong>'+word+'</strong></p></div>':'')
      +(lost?'<div style="text-align:center;padding:1rem;background:var(--red-light);border-radius:10px"><p style="font-weight:700;color:var(--red)">'+T('Game Over! Word was: ','Game Over! Word was: ')+'<strong>'+word+'</strong></p></div>':'')
      +(!won&&!lost?'<div style="display:flex;flex-wrap:wrap;gap:.3rem;justify-content:center;max-width:360px;margin:0 auto">'+letters+'</div>':'')
      +'<button class="btn-s" onclick="initHangman()" style="margin-top:.8rem">'+T('New Game','New Game')+'</button>';
  };
  render();
  window.hm_guess=function(l){if(guessed.includes(l))return;guessed.push(l);if(!word.includes(l))wrong++;render();};
}


// ==========================================
// MULTI-PAGE NAVIGATION (overrides at end)
// ==========================================
var SECTION_PAGES_MAP = {
  'home':'/', 'index':'/',
  'tools':'/tools', 'converter':'/converter',
  'radio':'/radio', 'photos':'/photos',
  'books':'/books', 'cv':'/cv',
  'cvbuilder':'/cv', 'islam':'/islam',
  'games':'/games', 'maxi':'/maxi',
  'about':'/about', 'contact':'/contact',
  'donate':'/donate', 'privacy':'/privacy',
  'terms':'/terms'
};

showSection = function(id) {
  var page = SECTION_PAGES_MAP[id];
  if (page) window.location.href = page;
};
showStatic = function(id) { showSection(id); };
navigateTo = function(id) { showSection(id); };
goHome = function() { window.location.href = '/'; };
toggleLang = function() {}; // Disabled in multi-page mode

// Override openTool for multi-page
openTool = function(id) {
  if (document.getElementById('toolPageInner')) {
    if (typeof openToolPage === 'function') openToolPage(id);
    if (typeof showPage === 'function') showPage('tool');
  } else {
    window.location.href = '/tools#' + id;
  }
};

// Override showPage to handle multi-page
showPage = function(id) {
  document.querySelectorAll('.page').forEach(function(p) {
    p.style.display = 'none';
    p.classList.remove('active');
  });
  var el = document.getElementById('page-' + id);
  if (el) { el.style.display = ''; el.classList.add('active'); }
  window.scrollTo(0,0);
};

// Sidebar helpers
renderSBTools = function() {
  var list = document.getElementById('sbToolsList');
  if (!list || typeof TOOLS === 'undefined') return;
  var isLocal = window.location.protocol === 'file:';
  var inTools = window.location.pathname.indexOf('/tools/') > -1 || window.location.pathname.indexOf('\\tools\\') > -1;
  list.innerHTML = TOOLS.map(function(t) {
    var name=t.name&&t.name.en?t.name.en:(typeof t.name==='string'?t.name:'Tool');
    var slug='';
    if(typeof TOOL_SLUGS!=='undefined' && TOOL_SLUGS[t.id]) {
        if(isLocal) slug = inTools ? (TOOL_SLUGS[t.id] + '.html') : ('tools/' + TOOL_SLUGS[t.id] + '.html');
        else slug = '/tools/' + TOOL_SLUGS[t.id];
    }
    var _href=slug?slug:'/tools#'+t.id;
    var _onclick=slug?'':' onclick="event.preventDefault();openTool(\''+t.id+'\')"';
    return '<a class="sb-item" href="'+_href+'"'+_onclick+'>'
      + '<div class="sb-item-icon">' + t.icon + '</div>'
      + '<span>' + name + '</span></a>';
  }).join('');
};

sbInitActive = function(pageId) {
  document.querySelectorAll('.sb-item').forEach(function(el) { el.classList.remove('active'); });
  var el = document.getElementById('sbi-' + pageId);
  if (el) el.classList.add('active');
};

// Fix openToolPage back button
var _baseOpenToolPage = openToolPage;
openToolPage = function(id) {
  _baseOpenToolPage(id);
  var inner = document.getElementById('toolPageInner');
  if (inner) {
    inner.querySelectorAll('.back-btn').forEach(function(btn) {
      if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes('location.hash')) {
        btn.setAttribute('onclick', "showPage('tools');window.scrollTo(0,0)");
      }
    });
  }
};

// Auto-open tool from URL hash on tools page
(function(){
  var hash = window.location.hash.replace('#','');
  if (hash && document.getElementById('toolPageInner') && typeof TOOLS !== 'undefined') {
    var toolExists = TOOLS && TOOLS.find(function(t){ return t.id === hash; });
    if (toolExists) {
      window.addEventListener('load', function() { openTool(hash); });
    }
  }
})();

// ===== TAFQEET — Number to Words (10 Languages) =====
function doTafqeet(){
  var inp=document.getElementById('tafqeetInp');
  var res=document.getElementById('tafqeetResults');
  if(!inp||!res)return;
  var raw=inp.value.trim();
  if(raw===''||isNaN(raw)){res.innerHTML='';return;}
  var n=Math.floor(parseFloat(raw));
  if(n<0||n>999999999999){
    res.innerHTML='<div class="info-note" style="color:#dc2626">⚠️ '+T('Please enter a number between 0 and 999,999,999,999','الرجاء إدخال رقم بين 0 و 999,999,999,999')+'</div>';
    return;
  }
  var langs=[
    {code:'ar',label:'🇸🇦 العربية',fn:tafqeetAr,dir:'rtl'},
    {code:'en',label:'🇺🇸 English',fn:tafqeetEn,dir:'ltr'},
    {code:'fr',label:'🇫🇷 Français',fn:tafqeetFr,dir:'ltr'},
    {code:'es',label:'🇪🇸 Español',fn:tafqeetEs,dir:'ltr'},
    {code:'it',label:'🇮🇹 Italiano',fn:tafqeetIt,dir:'ltr'},
    {code:'ru',label:'🇷🇺 Русский',fn:tafqeetRu,dir:'ltr'},
    {code:'zh',label:'🇨🇳 中文',fn:tafqeetZh,dir:'ltr'},
    {code:'ja',label:'🇯🇵 日本語',fn:tafqeetJa,dir:'ltr'},
    {code:'ko',label:'🇰🇷 한국어',fn:tafqeetKo,dir:'ltr'},
    {code:'hi',label:'🇮🇳 हिन्दी',fn:tafqeetHi,dir:'ltr'}
  ];
  res.innerHTML=langs.map(function(l){
    var words=l.fn(n);
    var safeWords=words.replace(/'/g,'&apos;').replace(/"/g,'&quot;');
    return '<div style="background:var(--card);border:1.5px solid var(--border);border-radius:10px;padding:.75rem 1rem;margin-bottom:.55rem">'
      +'<div style="font-size:.7rem;font-weight:700;color:var(--text3);margin-bottom:.3rem">'+l.label+'</div>'
      +'<div style="font-size:.92rem;font-weight:600;color:var(--text);direction:'+l.dir+';line-height:1.5">'+words+'</div>'
      +'<button onclick="(function(el){navigator.clipboard.writeText(el.previousElementSibling.textContent);el.textContent=\'✅ Copied!\';setTimeout(function(){el.textContent=\'📋 Copy\';},1500);})(this)" '
      +'style="margin-top:.45rem;background:var(--bg);border:1.5px solid var(--border);border-radius:6px;padding:3px 12px;font-size:.72rem;cursor:pointer;color:var(--text2);font-family:var(--font)">📋 Copy</button>'
      +'</div>';
  }).join('');
}

// --- Arabic تفقيط ---
function tafqeetAr(n){
  if(n===0)return 'صفر';
  var ones=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة',
    'أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'];
  var tens=['','عشرة','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
  var huns=['','مئة','مئتان','ثلاثمئة','أربعمئة','خمسمئة','ستمئة','سبعمئة','ثمانمئة','تسعمئة'];
  function cvH(x){
    var r='';
    if(x>=100){r+=huns[Math.floor(x/100)];x=x%100;if(x>0)r+=' و';}
    if(x>=20){var tenPart=tens[Math.floor(x/10)];var onePart=x%10;if(onePart>0){r+=ones[onePart]+' و'+tenPart;}else{r+=' '+tenPart;}}
    else if(x>0){r+=' '+ones[x];}
    return r.trim();
  }
  var r='';
  if(n>=1000000000){var b=Math.floor(n/1000000000);r+=(b===1?'مليار':b===2?'ملياران':cvH(b)+' مليار');n=n%1000000000;if(n>0)r+=' و';}
  if(n>=1000000){var m=Math.floor(n/1000000);r+=(m===1?'مليون':m===2?'مليونان':cvH(m)+' مليون');n=n%1000000;if(n>0)r+=' و';}
  if(n>=1000){var th=Math.floor(n/1000);r+=(th===1?'ألف':th===2?'ألفان':cvH(th)+' آلاف');n=n%1000;if(n>0)r+=' و';}
  if(n>0)r+=cvH(n);
  return r.trim();
}

// --- English ---
function tafqeetEn(n){
  if(n===0)return 'Zero';
  var o=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten',
    'Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  var t=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  function cv(x){
    if(x<20)return o[x];
    if(x<100)return t[Math.floor(x/10)]+(x%10?'-'+o[x%10]:'');
    return o[Math.floor(x/100)]+' Hundred'+(x%100?' '+cv(x%100):'');
  }
  var r='';
  if(n>=1000000000){r+=cv(Math.floor(n/1000000000))+' Billion';n=n%1000000000;if(n>0)r+=' ';}
  if(n>=1000000){r+=cv(Math.floor(n/1000000))+' Million';n=n%1000000;if(n>0)r+=' ';}
  if(n>=1000){r+=cv(Math.floor(n/1000))+' Thousand';n=n%1000;if(n>0)r+=' ';}
  if(n>0)r+=cv(n);
  return r.trim();
}

// --- French ---
function tafqeetFr(n){
  if(n===0)return 'Zéro';
  var o=['','Un','Deux','Trois','Quatre','Cinq','Six','Sept','Huit','Neuf','Dix',
    'Onze','Douze','Treize','Quatorze','Quinze','Seize','Dix-sept','Dix-huit','Dix-neuf'];
  var t=['','','Vingt','Trente','Quarante','Cinquante','Soixante','Soixante','Quatre-vingt','Quatre-vingt'];
  function cvT(x){
    if(x<20)return o[x];
    if(x<70){var u=x%10;return t[Math.floor(x/10)]+(u===0?'':u===1&&Math.floor(x/10)!==8&&Math.floor(x/10)!==9?'-et-un':'-'+o[u]);}
    if(x<80)return 'Soixante-'+o[x-60];
    var u2=x-80;return u2===0?'Quatre-vingts':('Quatre-vingt-'+o[u2]);
  }
  function cv(x){
    if(x<100)return cvT(x);
    if(x<200)return 'Cent'+(x>100?' '+cvT(x%100):'');
    return o[Math.floor(x/100)]+' Cent'+(x%100?' '+cvT(x%100):'s');
  }
  var r='';
  if(n>=1000000000){r+=cv(Math.floor(n/1000000000))+' Milliard';n=n%1000000000;if(n>0)r+=' ';}
  if(n>=1000000){r+=cv(Math.floor(n/1000000))+' Million';n=n%1000000;if(n>0)r+=' ';}
  if(n>=1000){var th=Math.floor(n/1000);r+=(th===1?'Mille':cv(th)+' Mille');n=n%1000;if(n>0)r+=' ';}
  if(n>0)r+=cv(n);
  return r.trim();
}

// --- Spanish ---
function tafqeetEs(n){
  if(n===0)return 'Cero';
  var o=['','Uno','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve','Diez',
    'Once','Doce','Trece','Catorce','Quince','Dieciséis','Diecisiete','Dieciocho','Diecinueve',
    'Veinte','Veintiuno','Veintidós','Veintitrés','Veinticuatro','Veinticinco','Veintiséis','Veintisiete','Veintiocho','Veintinueve'];
  var t=['','','Veinte','Treinta','Cuarenta','Cincuenta','Sesenta','Setenta','Ochenta','Noventa'];
  var h=['','Ciento','Doscientos','Trescientos','Cuatrocientos','Quinientos','Seiscientos','Setecientos','Ochocientos','Novecientos'];
  function cv(x){
    if(x<30)return o[x];
    if(x<100)return t[Math.floor(x/10)]+(x%10?' y '+o[x%10]:'');
    if(x===100)return 'Cien';
    return h[Math.floor(x/100)]+(x%100?' '+cv(x%100):'');
  }
  var r='';
  if(n>=1000000000){r+=cv(Math.floor(n/1000000000))+' Mil millones';n=n%1000000000;if(n>0)r+=' ';}
  if(n>=1000000){var m=Math.floor(n/1000000);r+=(m===1?'Un millón':cv(m)+' millones');n=n%1000000;if(n>0)r+=' ';}
  if(n>=1000){var th=Math.floor(n/1000);r+=(th===1?'Mil':cv(th)+' mil');n=n%1000;if(n>0)r+=' ';}
  if(n>0)r+=cv(n);
  return r.trim();
}

// --- Italian ---
function tafqeetIt(n){
  if(n===0)return 'Zero';
  var o=['','Uno','Due','Tre','Quattro','Cinque','Sei','Sette','Otto','Nove','Dieci',
    'Undici','Dodici','Tredici','Quattordici','Quindici','Sedici','Diciassette','Diciotto','Diciannove'];
  var t=['','','Venti','Trenta','Quaranta','Cinquanta','Sessanta','Settanta','Ottanta','Novanta'];
  function cvT(x){
    if(x<20)return o[x];
    var base=t[Math.floor(x/10)];
    var u=o[x%10];
    if(!u||x%10===0)return base;
    var last=base.slice(-1);
    if((last==='a'||last==='o')&&(u[0]==='A'||u[0]==='O'))return base.slice(0,-1)+u.toLowerCase();
    return base+u.toLowerCase();
  }
  function cv(x){
    if(x<100)return cvT(x);
    if(x===100)return 'Cento';
    var h=Math.floor(x/100);
    var rest=x%100;
    var pre=h===1?'Cento':o[h].toLowerCase()+'cento';
    return pre+(rest?cvT(rest).toLowerCase():'');
  }
  var r='';
  if(n>=1000000000){var b=Math.floor(n/1000000000);r+=(b===1?'Un miliardo':cv(b).toLowerCase()+' miliardi');n=n%1000000000;if(n>0)r+=' ';}
  if(n>=1000000){var m=Math.floor(n/1000000);r+=(m===1?'Un milione':cv(m).toLowerCase()+' milioni');n=n%1000000;if(n>0)r+=' ';}
  if(n>=1000){var th=Math.floor(n/1000);r+=(th===1?'Mille':cv(th).toLowerCase()+'mila');n=n%1000;if(n>0)r+=' ';}
  if(n>0)r+=cv(n);
  return r.charAt(0).toUpperCase()+r.slice(1).trim();
}

// --- Russian ---
function tafqeetRu(n){
  if(n===0)return 'Ноль';
  var om=['','Один','Два','Три','Четыре','Пять','Шесть','Семь','Восемь','Девять'];
  var of2=['','Одна','Две','Три','Четыре','Пять','Шесть','Семь','Восемь','Девять'];
  var teens=['Десять','Одиннадцать','Двенадцать','Тринадцать','Четырнадцать','Пятнадцать',
    'Шестнадцать','Семнадцать','Восемнадцать','Девятнадцать'];
  var tens=['','','Двадцать','Тридцать','Сорок','Пятьдесят','Шестьдесят','Семьдесят','Восемьдесят','Девяносто'];
  var huns=['','Сто','Двести','Триста','Четыреста','Пятьсот','Шестьсот','Семьсот','Восемьсот','Девятьсот'];
  function cvG(x,fem){
    var r='',o=fem?of2:om;
    if(x>=100){r+=huns[Math.floor(x/100)]+' ';x=x%100;}
    if(x>=10&&x<20){r+=teens[x-10];return r.trim();}
    if(x>=20){r+=tens[Math.floor(x/10)]+' ';x=x%10;}
    if(x>0)r+=o[x];
    return r.trim();
  }
  function milF(x,one,few,many){
    var last2=x%100,last1=x%10;
    if(last2>=11&&last2<=14)return many;
    if(last1===1)return one;
    if(last1>=2&&last1<=4)return few;
    return many;
  }
  var r='';
  if(n>=1000000000){var b=Math.floor(n/1000000000);r+=cvG(b,false)+' '+milF(b,'миллиард','миллиарда','миллиардов');n=n%1000000000;if(n>0)r+=' ';}
  if(n>=1000000){var m=Math.floor(n/1000000);r+=cvG(m,false)+' '+milF(m,'миллион','миллиона','миллионов');n=n%1000000;if(n>0)r+=' ';}
  if(n>=1000){var th=Math.floor(n/1000);r+=cvG(th,true)+' '+milF(th,'тысяча','тысячи','тысяч');n=n%1000;if(n>0)r+=' ';}
  if(n>0)r+=cvG(n,false);
  return r.trim().replace(/\s+/g,' ');
}

// --- Chinese ---
function tafqeetZh(n){
  if(n===0)return '零';
  var d=['零','一','二','三','四','五','六','七','八','九'];
  function fmt(x){
    if(x===0)return '';
    if(x<10)return d[x];
    if(x<100){var t2=Math.floor(x/10),u=x%10;return(t2===1?'十':d[t2]+'十')+(u?d[u]:'');}
    if(x<1000){var h=Math.floor(x/100),r2=x%100;return d[h]+'百'+(r2<10&&r2>0?'零'+d[r2]:r2?fmt(r2):'');}
    if(x<10000){var th=Math.floor(x/1000),r3=x%1000;return d[th]+'千'+(r3<100&&r3>0?'零'+fmt(r3):r3?fmt(r3):'');}
    return x.toString();
  }
  if(n<10000)return fmt(n);
  if(n<100000000){var w=Math.floor(n/10000),r4=n%10000;return fmt(w)+'万'+(r4<1000&&r4>0?'零'+fmt(r4):r4?fmt(r4):'');}
  var yi=Math.floor(n/100000000),r5=n%100000000;
  var wPart=Math.floor(r5/10000),last=r5%10000;
  var res=fmt(yi)+'亿';
  if(wPart)res+=fmt(wPart)+'万';
  else if(last<1000&&last>0)res+='零';
  if(last)res+=fmt(last);
  return res;
}

// --- Japanese ---
function tafqeetJa(n){
  if(n===0)return 'ゼロ';
  var d=['','一','二','三','四','五','六','七','八','九'];
  var u=['','十','百','千'];
  function fmt4(x){
    if(x===0)return '';
    var r='';
    for(var i=3;i>=1;i--){var dig=Math.floor(x/Math.pow(10,i))%10;if(dig)r+=(dig===1&&i===1?'':d[dig])+u[i];}
    if(x%10)r+=d[x%10];
    return r;
  }
  if(n<10000)return fmt4(n)||'零';
  if(n<100000000){var w=Math.floor(n/10000),r=n%10000;return fmt4(w)+'万'+(r?fmt4(r):'');}
  var ok=Math.floor(n/100000000),r2=n%100000000;
  return fmt4(ok)+'億'+(r2?tafqeetJa(r2):'');
}

// --- Korean ---
function tafqeetKo(n){
  if(n===0)return '영';
  var d=['','일','이','삼','사','오','육','칠','팔','구'];
  var u=['','십','백','천'];
  function fmt4(x){
    if(x===0)return '';
    var r='';
    for(var i=3;i>=1;i--){var dig=Math.floor(x/Math.pow(10,i))%10;if(dig)r+=d[dig]+u[i];}
    if(x%10)r+=d[x%10];
    return r;
  }
  var r='';
  if(n>=100000000){var ek=Math.floor(n/100000000);r+=fmt4(ek)+'억';n=n%100000000;}
  if(n>=10000){var man=Math.floor(n/10000);r+=fmt4(man)+'만';n=n%10000;}
  if(n>0)r+=fmt4(n);
  return r;
}

// --- Hindi ---
function tafqeetHi(n){
  if(n===0)return 'शून्य';
  var o=['','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ','दस',
    'ग्यारह','बारह','तेरह','चौदह','पंद्रह','सोलह','सत्रह','अठारह','उन्नीस','बीस',
    'इक्कीस','बाईस','तेईस','चौबीस','पच्चीस','छब्बीस','सत्ताईस','अट्ठाईस','उनतीस','तीस',
    'इकतीस','बत्तीस','तैंतीस','चौंतीस','पैंतीस','छत्तीस','सैंतीस','अड़तीस','उनतालीस','चालीस',
    'इकतालीस','बयालीस','तैंतालीस','चवालीस','पैंतालीस','छियालीस','सैंतालीस','अड़तालीस','उनचास','पचास',
    'इक्यावन','बावन','तिरपन','चौवन','पचपन','छप्पन','सत्तावन','अट्ठावन','उनसठ','साठ',
    'इकसठ','बासठ','तिरसठ','चौंसठ','पैंसठ','छियासठ','सड़सठ','अड़सठ','उनहत्तर','सत्तर',
    'इकहत्तर','बहत्तर','तिहत्तर','चौहत्तर','पचहत्तर','छिहत्तर','सतहत्तर','अठहत्तर','उनासी','अस्सी',
    'इक्यासी','बयासी','तिरासी','चौरासी','पचासी','छियासी','सत्तासी','अट्ठासी','नवासी','नब्बे',
    'इक्यानवे','बानवे','तिरानवे','चौरानवे','पचानवे','छियानवे','सत्तानवे','अट्ठानवे','निन्यानवे'];
  var h=['','एक सौ','दो सौ','तीन सौ','चार सौ','पाँच सौ','छह सौ','सात सौ','आठ सौ','नौ सौ'];
  function cv(x){
    if(x<=99)return o[x]||'';
    return h[Math.floor(x/100)]+(x%100?' '+o[x%100]:'');
  }
  var r='';
  if(n>=1000000000){var ar=Math.floor(n/1000000000);r+=cv(ar)+' अरब';n=n%1000000000;if(n>0)r+=' ';}
  if(n>=10000000){var cr=Math.floor(n/10000000);r+=cv(cr)+' करोड़';n=n%10000000;if(n>0)r+=' ';}
  if(n>=100000){var lk=Math.floor(n/100000);r+=cv(lk)+' लाख';n=n%100000;if(n>0)r+=' ';}
  if(n>=1000){var th=Math.floor(n/1000);r+=cv(th)+' हज़ार';n=n%1000;if(n>0)r+=' ';}
  if(n>0)r+=cv(n);
  return r.trim();
}