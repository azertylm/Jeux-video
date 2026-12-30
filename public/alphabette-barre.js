/* Double Barre Alphabette — Autonome, 100 % pixels fixes, mobile-first dès 360px */
(function () {
  if (document.getElementById('ab-global-header')) return;

  var STORAGE_THEME = 'ab_theme_mode';
  var STORAGE_BIG = 'ab_big_mode';
  var STORAGE_FAVS = 'ab_fav_apps';
  var STORAGE_PIN = 'ab_pinned_atelier_jeu_ia';
  var STORAGE_LANG = 'ab_lang_pref';

  var SUITE_APPS = [
    { id: 'atelier-jeu-ia', name: 'Atelier Jeu IA', desc: 'Créer son premier jeu guidé par l’IA', url: '#' },
    { id: 'info-perso', name: 'Info Perso', desc: 'Carnet personnel sécurisé local', url: 'https://alphabette.fr' },
    { id: 'mes-medicaments', name: 'Pilulier Zen', desc: 'Suivi clair de ses prises quotidiennes', url: 'https://alphabette.fr' },
    { id: 'budget-clair', name: 'Budget Clair', desc: 'Comptes simples sans jargon bancaire', url: 'https://alphabette.fr' },
    { id: 'lecture-facile', name: 'Lecture Facile', desc: 'Résumés et lecture vocale de documents', url: 'https://alphabette.fr' },
    { id: 'atelier-photo', name: 'Album Facile', desc: 'Trier et légender ses photos en local', url: 'https://alphabette.fr' }
  ];

  var NEW_APPS = [
    { id: 'atelier-jeu-ia', name: 'Atelier Jeu IA', desc: 'Méthode complète en 9 étapes + export GAME.md et HOW_TO_WORK.md' },
    { id: 'lecture-facile', name: 'Lecture Facile', desc: 'Nouveau mode synthèse vocale fluide et confort WCAG AAA' },
    { id: 'budget-clair', name: 'Budget Clair', desc: 'Export tableur local et vue mensuelle simplifiée' }
  ];

  var isDark = localStorage.getItem(STORAGE_THEME) === 'nuit';
  var isBig = localStorage.getItem(STORAGE_BIG) === '1';
  var isPinned = localStorage.getItem(STORAGE_PIN) === '1';
  var currentLang = localStorage.getItem(STORAGE_LANG) || 'FR';
  var isSpeaking = false;
  var favs = [];
  try {
    favs = JSON.parse(localStorage.getItem(STORAGE_FAVS) || '[]');
    if (!Array.isArray(favs)) favs = [];
  } catch (e) {
    favs = [];
  }

  function applyTheme(dark) {
    isDark = dark;
    var val = dark ? 'nuit' : 'jour';
    document.documentElement.setAttribute('data-ab-theme', val);
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(STORAGE_THEME, val);
    } catch (e) {}
    var header = document.getElementById('ab-global-header');
    if (header) header.setAttribute('data-theme', val);
    var themeBtn = document.getElementById('ab-btn-theme');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', dark ? 'Passer en mode jour' : 'Passer en mode nuit');
      themeBtn.setAttribute('title', dark ? 'Mode jour' : 'Mode nuit');
      themeBtn.innerHTML = dark ? ICON_SUN : ICON_MOON;
    }
  }

  function applyBig(big) {
    isBig = big;
    document.documentElement.classList.toggle('ab-big-mode', big);
    try {
      localStorage.setItem(STORAGE_BIG, big ? '1' : '0');
    } catch (e) {}
    var bigBtn = document.getElementById('ab-btn-big');
    if (bigBtn) {
      bigBtn.setAttribute('aria-pressed', big ? 'true' : 'false');
      bigBtn.classList.toggle('ab-active', big);
    }
  }

  function updatePinUI() {
    var star = document.getElementById('ab-pin-star');
    if (star) star.style.display = isPinned ? 'inline' : 'none';
    var item = document.getElementById('ab-menu-pin');
    if (item) {
      item.innerHTML = (isPinned ? '⭐ Retirer l’épingle' : '⭐ Épingler cette appli');
    }
  }

  var ICON_GRID = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>';
  var ICON_CROWN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 18h20l-2-12-5 5-3-7-3 7-5-5-2 12z"/></svg>';
  var ICON_HEART = '<svg width="17" height="17" viewBox="0 0 24 24" fill="#ffffff" stroke="#ffffff" stroke-width="1.5" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  var ICON_BARS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="20" x2="6" y2="14"/><line x1="12" y1="20" x2="12" y2="9"/><line x1="18" y1="20" x2="18" y2="4"/></svg>';
  var ICON_MOON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  var ICON_SUN = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  var ICON_VOL = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  var ICON_VOL_X = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  var ICON_MORE = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="12" r="1.5"/></svg>';

  var style = document.createElement('style');
  style.id = 'ab-global-header-styles';
  style.textContent = [
    '#ab-global-header{position:sticky;top:0;z-index:1000;width:100%;font-family:"Atkinson Hyperlegible",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;box-sizing:border-box;}',
    '#ab-global-header *,#ab-modal-overlay *,#ab-dropdown-menu *{box-sizing:border-box;}',
    '.ab-top-bar{background:#182334;color:#ffffff;height:46px;padding:0 10px;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:nowrap;}',
    '#ab-global-header[data-theme="nuit"] .ab-top-bar{background:#0b1220;}',
    '.ab-top-left{display:flex;align-items:center;gap:6px;min-width:0;flex-shrink:1;}',
    '.ab-brand{display:inline-flex;align-items:center;gap:6px;text-decoration:none;color:#ffffff;font-weight:700;font-size:15px;letter-spacing:-0.02em;white-space:nowrap;flex-shrink:0;padding:4px 2px;border-radius:8px;}',
    '.ab-logo-dot{width:26px;height:26px;border-radius:9999px;background:#3355d1;color:#ffffff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;line-height:1;flex-shrink:0;}',
    '.ab-top-circle{width:34px;height:34px;border-radius:9999px;background:rgba(255,255,255,0.10);color:#ffffff;border:none;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-size:12px;font-weight:600;cursor:pointer;flex-shrink:0;padding:0;}',
    '.ab-top-circle:hover{background:rgba(255,255,255,0.20);}',
    '.ab-apps-label{display:none;font-size:12.5px;font-weight:600;margin-left:6px;white-space:nowrap;}',
    '.ab-new-pill{display:inline-block;border-radius:4px;background:linear-gradient(135deg,#bae6fd,#38bdf8);color:#0f172a;font-size:9px;font-weight:800;padding:2px 4px;line-height:1;letter-spacing:0.02em;}',
    '.ab-sub-btn{height:34px;padding:0 10px;border-radius:9999px;background:rgba(255,255,255,0.10);border:1.5px solid #f59e0b;color:#fbbf24;display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:700;white-space:nowrap;cursor:pointer;flex-shrink:0;}',
    '.ab-sub-btn:hover{background:rgba(245,158,11,0.18);}',
    '.ab-app-bar{background:#ffffff;border-bottom:1px solid #e2e8f0;height:54px;padding:0 10px;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:nowrap;}',
    '#ab-global-header[data-theme="nuit"] .ab-app-bar{background:#0f172a;border-bottom:1px solid #334155;}',
    '.ab-app-left{min-width:0;flex:1;display:flex;flex-direction:column;justify-content:center;overflow:hidden;}',
    '.ab-app-title-row{display:flex;align-items:center;gap:4px;min-width:0;}',
    '.ab-app-title{background:none;border:none;padding:0;margin:0;color:#3f51b5;font-size:14.5px;font-weight:700;letter-spacing:-0.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;text-align:left;line-height:1.2;}',
    '#ab-global-header[data-theme="nuit"] .ab-app-title{color:#ffffff;}',
    '.ab-app-sub{font-size:9px;text-transform:uppercase;letter-spacing:0.04em;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2;margin-top:2px;}',
    '#ab-global-header[data-theme="nuit"] .ab-app-sub{color:#cbd5e1;}',
    '.ab-app-right{display:flex;align-items:center;gap:4px;flex-shrink:0;position:relative;}',
    '.ab-btn-don{width:34px;height:34px;border-radius:10px;background:#db2777;border:none;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex-shrink:0;}',
    '.ab-btn-don:hover{background:#be185d;}',
    '.ab-btn-big{height:34px;padding:0 8px;border-radius:10px;background:#4338ca;color:#ffffff;border:none;display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;cursor:pointer;flex-shrink:0;white-space:nowrap;}',
    '.ab-btn-big:hover{background:#3730a3;}',
    '.ab-btn-big.ab-active{box-shadow:0 0 0 2px #fbbf24;}',
    '.ab-btn-icon{width:34px;height:34px;border-radius:9999px;background:#f1f5f9;border:1px solid #e2e8f0;color:#334155;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex-shrink:0;}',
    '#ab-global-header[data-theme="nuit"] .ab-btn-icon{background:#1e293b;border-color:#334155;color:#f8fafc;}',
    '.ab-btn-icon.ab-speaking{background:#047857 !important;border-color:#047857 !important;color:#ffffff !important;}',
    '#ab-dropdown-menu{position:fixed;top:98px;right:10px;width:260px;background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;box-shadow:0 12px 30px rgba(15,23,42,0.22);padding:6px;z-index:1100;display:none;}',
    'html[data-ab-theme="nuit"] #ab-dropdown-menu{background:#111a2e;border-color:#334155;color:#f8fafc;}',
    '#ab-dropdown-menu.ab-open{display:block;}',
    '.ab-menu-item{width:100%;min-height:42px;padding:8px 12px;border:none;background:transparent;color:#0f172a;font-size:14px;font-weight:600;text-align:left;border-radius:9px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;font-family:inherit;}',
    'html[data-ab-theme="nuit"] .ab-menu-item{color:#f8fafc;}',
    '.ab-menu-item:hover{background:#f1f5f9;}',
    'html[data-ab-theme="nuit"] .ab-menu-item:hover{background:#1e293b;}',
    '#ab-modal-overlay{position:fixed;inset:0;background:rgba(15,23,42,0.68);z-index:1200;display:none;align-items:center;justify-content:center;padding:16px;}',
    '#ab-modal-overlay.ab-open{display:flex;}',
    '.ab-modal-card{width:100%;max-width:440px;max-height:85vh;overflow-y:auto;background:#ffffff;color:#0f172a;border-radius:16px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,0.35);font-family:"Atkinson Hyperlegible",sans-serif;}',
    'html[data-ab-theme="nuit"] .ab-modal-card{background:#111a2e;color:#f8fafc;border:1px solid #334155;}',
    '.ab-modal-title{margin:0 0 12px;font-size:19px;font-weight:700;}',
    '.ab-modal-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #e2e8f0;}',
    'html[data-ab-theme="nuit"] .ab-modal-row{border-bottom-color:#2d3e5e;}',
    '.ab-modal-close{margin-top:16px;width:100%;min-height:44px;border-radius:10px;border:none;background:#0f52ba;color:#ffffff;font-size:15px;font-weight:700;cursor:pointer;}',
    'html[data-ab-theme="nuit"] .ab-modal-close{background:#7dd3fc;color:#062138;}',
    '.ab-fav-btn{min-width:40px;min-height:40px;border:none;background:transparent;font-size:20px;cursor:pointer;border-radius:8px;}',
    '@media (min-width:640px){',
    '.ab-top-bar{height:50px;padding:0 16px;gap:10px;}',
    '.ab-top-left{gap:10px;}',
    '.ab-logo-dot{width:28px;height:28px;font-size:16px;}',
    '.ab-brand{font-size:17px;}',
    '.ab-top-circle{width:36px;height:36px;font-size:13px;}',
    '#ab-btn-all-apps{width:auto;padding:0 10px;height:36px;}',
    '.ab-apps-label{display:inline;}',
    '.ab-sub-btn{height:36px;padding:0 14px;font-size:13.5px;}',
    '.ab-app-bar{height:58px;padding:0 16px;gap:10px;}',
    '.ab-app-title{font-size:20px;}',
    '.ab-app-sub{font-size:10.5px;}',
    '.ab-app-right{gap:7px;}',
    '.ab-btn-don,.ab-btn-icon{width:38px;height:38px;border-radius:11px;}',
    '.ab-btn-icon{border-radius:9999px;}',
    '.ab-btn-big{height:38px;padding:0 11px;font-size:14px;border-radius:11px;}',
    '#ab-dropdown-menu{top:106px;right:16px;}',
    '}'
  ].join('');
  document.head.appendChild(style);

  var header = document.createElement('header');
  header.id = 'ab-global-header';
  header.className = 'no-print';
  header.setAttribute('data-theme', isDark ? 'nuit' : 'jour');

  header.innerHTML = [
    '<div class="ab-top-bar">',
      '<div class="ab-top-left">',
        '<a class="ab-brand" href="https://alphabette.fr" target="_blank" rel="noopener noreferrer" aria-label="Accueil Alphabette">',
          '<span class="ab-logo-dot" aria-hidden="true">a</span>',
          '<span>alphabette</span>',
        '</a>',
        '<a class="ab-top-circle" href="https://alphabette.eu" target="_blank" rel="noopener noreferrer" aria-label="Laboratoire alphabette.eu">.eu</a>',
        '<button type="button" id="ab-btn-all-apps" class="ab-top-circle" aria-label="Toutes les applis de la suite Alphabette">',
          ICON_GRID,
          '<span class="ab-apps-label">Toutes les applis</span>',
        '</button>',
        '<button type="button" id="ab-btn-new" class="ab-top-circle" aria-label="Nouveautés Alphabette">',
          '<span class="ab-new-pill">NEW</span>',
        '</button>',
      '</div>',
      '<button type="button" id="ab-btn-sub" class="ab-sub-btn" aria-label="Informations sur l’abonnement Alphabette">',
        ICON_CROWN,
        '<span>Abonnement</span>',
      '</button>',
    '</div>',
    '<div class="ab-app-bar">',
      '<div class="ab-app-left">',
        '<div class="ab-app-title-row">',
          '<button type="button" id="ab-app-home" class="ab-app-title" aria-label="Revenir en haut de Atelier Jeu IA">Atelier Jeu IA</button>',
          '<span id="ab-pin-star" style="display:none;font-size:13px;" aria-label="Application épinglée">⭐</span>',
        '</div>',
        '<div class="ab-app-sub">CRÉER UN JEU AVEC L’IA</div>',
      '</div>',
      '<div class="ab-app-right">',
        '<button type="button" id="ab-btn-don" class="ab-btn-don" aria-label="Soutenir Alphabette par un don">' + ICON_HEART + '</button>',
        '<button type="button" id="ab-btn-big" class="ab-btn-big" aria-pressed="false" aria-label="Activer le mode grand texte BIG"><span>BIG</span>' + ICON_BARS + '</button>',
        '<button type="button" id="ab-btn-theme" class="ab-btn-icon" aria-label="Basculer entre mode jour et mode nuit">' + (isDark ? ICON_SUN : ICON_MOON) + '</button>',
        '<button type="button" id="ab-btn-speak" class="ab-btn-icon" aria-label="Lire la page à haute voix">' + ICON_VOL + '</button>',
        '<button type="button" id="ab-btn-more" class="ab-btn-icon" aria-expanded="false" aria-haspopup="menu" aria-label="Plus d’options">' + ICON_MORE + '</button>',
      '</div>',
    '</div>'
  ].join('');

  var menu = document.createElement('div');
  menu.id = 'ab-dropdown-menu';
  menu.setAttribute('role', 'menu');
  menu.innerHTML = [
    '<button type="button" role="menuitem" class="ab-menu-item" id="ab-menu-pin">⭐ Épingler cette appli</button>',
    '<button type="button" role="menuitem" class="ab-menu-item" id="ab-menu-account">👤 Mon inscription</button>',
    '<button type="button" role="menuitem" class="ab-menu-item" id="ab-menu-simple">🧘 Mode simple</button>',
    '<button type="button" role="menuitem" class="ab-menu-item" id="ab-menu-install">📱 Installer sur mon téléphone</button>',
    '<button type="button" role="menuitem" class="ab-menu-item" id="ab-menu-feedback">💬 Donner mon avis</button>',
    '<button type="button" role="menuitem" class="ab-menu-item" id="ab-menu-print">🖨️ Imprimer</button>',
    '<button type="button" role="menuitem" class="ab-menu-item" id="ab-menu-lang"><span>🌐 Langue</span><span id="ab-lang-code">' + currentLang + '</span></button>'
  ].join('');

  var overlay = document.createElement('div');
  overlay.id = 'ab-modal-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML = '<div class="ab-modal-card" id="ab-modal-content"></div>';

  document.body.insertBefore(header, document.body.firstChild);
  document.body.appendChild(menu);
  document.body.appendChild(overlay);

  function syncBarOffsets() {
    var h = header.getBoundingClientRect().height || 100;
    document.documentElement.style.setProperty('--ab-bar-height', '0px');
    document.documentElement.style.setProperty('--ab-sticky-top', Math.round(h) + 'px');
  }
  syncBarOffsets();
  window.addEventListener('resize', syncBarOffsets);

  applyTheme(isDark);
  applyBig(isBig);
  updatePinUI();

  function closeMenu() {
    menu.classList.remove('ab-open');
    var moreBtn = document.getElementById('ab-btn-more');
    if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false');
  }

  function closeModal() {
    overlay.classList.remove('ab-open');
  }

  function openModal(html) {
    closeMenu();
    var box = document.getElementById('ab-modal-content');
    box.innerHTML = html + '<button type="button" class="ab-modal-close" id="ab-modal-close-btn">Fermer</button>';
    overlay.classList.add('ab-open');
    var closeBtn = document.getElementById('ab-modal-close-btn');
    if (closeBtn) {
      closeBtn.focus();
      closeBtn.addEventListener('click', closeModal);
    }
  }

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeModal();
      closeMenu();
    }
  });
  document.addEventListener('click', function (e) {
    var moreBtn = document.getElementById('ab-btn-more');
    if (!menu.contains(e.target) && e.target !== moreBtn && !moreBtn.contains(e.target)) {
      closeMenu();
    }
  });

  function renderAppsModal(title, list) {
    var rows = list.map(function (app) {
      var starred = favs.indexOf(app.id) !== -1;
      return (
        '<div class="ab-modal-row">' +
          '<div style="min-width:0;flex:1;">' +
            '<div style="font-weight:700;font-size:15px;">' + app.name + '</div>' +
            '<div style="font-size:13px;opacity:0.8;">' + app.desc + '</div>' +
          '</div>' +
          '<button type="button" class="ab-fav-btn" data-fav-id="' + app.id + '" aria-label="Favori ' + app.name + '">' +
            (starred ? '⭐' : '☆') +
          '</button>' +
        '</div>'
      );
    }).join('');
    openModal('<h2 class="ab-modal-title">' + title + '</h2>' + rows);
    overlay.querySelectorAll('[data-fav-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-fav-id');
        var idx = favs.indexOf(id);
        if (idx === -1) favs.push(id); else favs.splice(idx, 1);
        try { localStorage.setItem(STORAGE_FAVS, JSON.stringify(favs)); } catch (e) {}
        btn.textContent = favs.indexOf(id) !== -1 ? '⭐' : '☆';
      });
    });
  }

  function openSubscriptionModal() {
    openModal(
      '<h2 class="ab-modal-title">Abonnement Alphabette</h2>' +
      '<p style="margin:0 0 10px;font-size:15px;line-height:1.6;">Lancement de l’abonnement payant <strong>le 7 mai</strong> pour soutenir le développement indépendant de la suite :</p>' +
      '<ul style="margin:0 0 12px;padding-left:20px;font-size:15px;line-height:1.7;">' +
        '<li><strong>15 € / an</strong> pour une application au choix</li>' +
        '<li><strong>40 € / an</strong> pour toutes les applications Alphabette</li>' +
      '</ul>' +
      '<p style="margin:0;font-size:13.5px;opacity:0.85;">Zéro publicité, zéro revente de données, fonctionnement respectueux de votre vie privée.</p>'
    );
  }

  document.getElementById('ab-btn-all-apps').addEventListener('click', function () {
    renderAppsModal('Toutes les applis Alphabette', SUITE_APPS);
  });

  document.getElementById('ab-btn-new').addEventListener('click', function () {
    renderAppsModal('Nouveautés Alphabette', NEW_APPS);
  });

  document.getElementById('ab-btn-sub').addEventListener('click', openSubscriptionModal);

  document.getElementById('ab-app-home').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('ab-btn-don').addEventListener('click', function () {
    openModal(
      '<h2 class="ab-modal-title">Soutenir Alphabette</h2>' +
      '<p style="margin:0 0 12px;font-size:15px;line-height:1.6;">Les outils Alphabette sont conçus pour rester clairs, accessibles et sans publicité. Votre soutien aide à maintenir l’hébergement et à créer de nouveaux ateliers pratiques.</p>' +
      '<p style="margin:0;font-size:14px;opacity:0.85;">Rendez-vous sur <a href="https://alphabette.fr" target="_blank" rel="noopener noreferrer" style="color:inherit;font-weight:700;text-decoration:underline;">alphabette.fr</a> pour participer ou préparer votre abonnement du 7 mai.</p>'
    );
  });

  document.getElementById('ab-btn-big').addEventListener('click', function () {
    applyBig(!isBig);
  });

  document.getElementById('ab-btn-theme').addEventListener('click', function () {
    applyTheme(!isDark);
  });

  var speakBtn = document.getElementById('ab-btn-speak');
  speakBtn.addEventListener('click', function () {
    if (!('speechSynthesis' in window)) {
      openModal('<h2 class="ab-modal-title">Lecture vocale</h2><p>Votre navigateur ne prend pas en charge la synthèse vocale intégrée.</p>');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      isSpeaking = false;
      speakBtn.classList.remove('ab-speaking');
      speakBtn.innerHTML = ICON_VOL;
      return;
    }
    var main = document.querySelector('main');
    var text = main ? main.innerText.slice(0, 2800) : document.body.innerText.slice(0, 2800);
    window.speechSynthesis.cancel();
    var utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'fr-FR';
    utter.rate = 0.98;
    utter.onend = utter.onerror = function () {
      isSpeaking = false;
      speakBtn.classList.remove('ab-speaking');
      speakBtn.innerHTML = ICON_VOL;
    };
    isSpeaking = true;
    speakBtn.classList.add('ab-speaking');
    speakBtn.innerHTML = ICON_VOL_X;
    window.speechSynthesis.speak(utter);
  });

  document.getElementById('ab-btn-more').addEventListener('click', function () {
    var open = !menu.classList.contains('ab-open');
    menu.classList.toggle('ab-open', open);
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  document.getElementById('ab-menu-pin').addEventListener('click', function () {
    isPinned = !isPinned;
    try { localStorage.setItem(STORAGE_PIN, isPinned ? '1' : '0'); } catch (e) {}
    updatePinUI();
    closeMenu();
  });

  document.getElementById('ab-menu-account').addEventListener('click', openSubscriptionModal);

  document.getElementById('ab-menu-simple').addEventListener('click', function () {
    applyBig(true);
    openModal(
      '<h2 class="ab-modal-title">Mode simple activé</h2>' +
      '<p style="margin:0;font-size:15px;line-height:1.6;">Le confort de lecture agrandi (BIG) est activé pour rendre chaque étape et bouton encore plus lisible.</p>'
    );
  });

  document.getElementById('ab-menu-install').addEventListener('click', function () {
    openModal(
      '<h2 class="ab-modal-title">Installer sur mon téléphone</h2>' +
      '<p style="margin:0 0 10px;font-size:15px;line-height:1.6;"><strong>Sur Android (Chrome) :</strong> touchez le menu « ⋮ » en haut à droite puis « Ajouter à l’écran d’accueil ».</p>' +
      '<p style="margin:0;font-size:15px;line-height:1.6;"><strong>Sur iPhone / iPad (Safari) :</strong> touchez le bouton Partager en bas puis « Sur l’écran d’accueil ».</p>'
    );
  });

  document.getElementById('ab-menu-feedback').addEventListener('click', function () {
    openModal(
      '<h2 class="ab-modal-title">Donner mon avis</h2>' +
      '<p style="margin:0 0 10px;font-size:15px;">Une idée pour améliorer Atelier Jeu IA ? Écrivez votre remarque ci-dessous (enregistrée localement ou prête à copier) :</p>' +
      '<textarea id="ab-fb-text" rows="4" style="width:100%;padding:10px;border-radius:10px;border:1px solid #94a3b8;font-family:inherit;font-size:15px;color:#0f172a;background:#ffffff;" placeholder="Votre retour..."></textarea>' +
      '<p id="ab-fb-status" style="margin:8px 0 0;font-size:13.5px;font-weight:700;"></p>'
    );
    var ta = document.getElementById('ab-fb-text');
    var st = document.getElementById('ab-fb-status');
    if (ta) {
      ta.addEventListener('input', function () {
        try { localStorage.setItem('ab_feedback_draft', ta.value); } catch (e) {}
        st.textContent = ta.value.trim() ? 'Brouillon sauvegardé localement sur votre appareil.' : '';
      });
    }
  });

  document.getElementById('ab-menu-print').addEventListener('click', function () {
    closeMenu();
    window.print();
  });

  document.getElementById('ab-menu-lang').addEventListener('click', function () {
    openModal(
      '<h2 class="ab-modal-title">Langue de l’interface</h2>' +
      '<p style="margin:0 0 12px;font-size:15px;">Langue active : <strong>Français (FR)</strong>.</p>' +
      '<p style="margin:0;font-size:13.5px;opacity:0.85;">Atelier Jeu IA est rédigé intégralement en français clair, tout en conservant entre guillemets les noms exacts des menus logiciels en anglais (ex. « Customize → Connectors »).</p>'
    );
  });
})();
