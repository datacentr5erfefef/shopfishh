// Consolidated and fixed script.js
// - Removed duplicate modules
// - Prevents page jump when opening gallery/project modals
// - Locks page scroll by fixing body position while modal open (restores correctly)
// - Uses focus({preventScroll:true}) to avoid scroll jumps
// - Sanitizes gallery anchors (removes href="#" and sets role="button")
// - Keeps cart, buy buttons, theme, reveal, anchors, FAQ, etc.
// Replace your current script.js with this file and restart Live Server.

(function(){
  'use strict';

  /* =========================
     Fix: Prevent jump-to-top on anchor "#"
     ========================= */
  (function fixGalleryScroll(){
    // Capture-phase: prevent default for a[href="#"] used as gallery thumbnails
    document.addEventListener('click', function onAnchorHashClick(e){
      const a = e.target.closest && e.target.closest('a[href="#"]');
      if(!a) return;
      if(a.classList.contains('gallery-thumb') || a.matches('.gallery-thumb *') || (a.dataset && a.dataset.large)){
        e.preventDefault();
      }
    }, true);

    function sanitizeGalleryThumbs(){
      const thumbs = document.querySelectorAll('a.gallery-thumb, a[data-large]');
      thumbs.forEach(a => {
        if(a.getAttribute('href') === '#'){
          a.removeAttribute('href');
          a.setAttribute('role', a.getAttribute('role') || 'button');
          a.style.cursor = a.style.cursor || 'zoom-in';
        }
      });
    }

    if(document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', sanitizeGalleryThumbs);
    } else {
      sanitizeGalleryThumbs();
    }
  })();

  /* --------------------
     Utilities & Theme
     -------------------- */
  const root = document.documentElement;
  const THEME_KEY = 'portfolio-theme-v1';

  function initTheme(){
    const stored = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = stored ? stored : (prefersDark ? 'dark' : 'light');
    applyTheme(initial, false);
  }

  function applyTheme(name, save = true){
    root.setAttribute('data-theme', name);
    if(save) localStorage.setItem(THEME_KEY, name);
    const btn = document.querySelector('.theme-toggle');
    if(btn){
      const label = btn.querySelector('.theme-label') || btn.querySelector('.label');
      const icon  = btn.querySelector('.theme-icon');
      if(label) label.textContent = (name === 'dark' || name === 'night') ? 'Ночь' : 'День';
      if(icon) icon.style.background = (name === 'dark' || name === 'night') ? '#fff' : '#111';
      btn.setAttribute('aria-pressed', String(name === 'dark' || name === 'night'));
    }
  }

  function wireThemeToggle(){
    const btn = document.querySelector('.theme-toggle');
    if(!btn) return;
    function refreshLabel(){
      const cur = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      btn.setAttribute('aria-pressed', String(cur === 'dark'));
      const label = btn.querySelector('.label') || btn.querySelector('.theme-label');
      if(label) label.textContent = cur === 'dark' ? 'Ночь' : 'День';
    }
    btn.addEventListener('click', () => {
      const cur = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      refreshLabel();
    });
    refreshLabel();
  }

  /* --------------------
     Reveal on scroll (IntersectionObserver)
     -------------------- */
  function initReveal(){
    const els = document.querySelectorAll('.reveal');
    if(!els.length) return;
    if('IntersectionObserver' in window){
      const obs = new IntersectionObserver((entries, o) => {
        entries.forEach(e => {
          if(e.isIntersecting){
            e.target.classList.add('is-visible');
            o.unobserve(e.target);
          }
        });
      }, { threshold: 0.12 });
      els.forEach(el => obs.observe(el));
    } else {
      els.forEach(el => el.classList.add('is-visible'));
    }
  }

  /* --------------------
     Header height var
     -------------------- */
  function setHeaderHeightVar(){
    const header = document.querySelector('header, .site-header, .topbar');
    if(!header) return;
    const h = header.getBoundingClientRect().height || 76;
    document.documentElement.style.setProperty('--actual-header-h', `${h}px`);
  }

  /* --------------------
     Mobile menu (burger)
     -------------------- */
  (function mobileMenuSetup(){
    const burger = document.getElementById('burgerBtn') || document.querySelector('.burger');
    const menu   = document.getElementById('mobileMenu') || document.querySelector('.mobile-menu');
    if(!burger || !menu) return;

    burger.setAttribute('aria-controls', menu.id || menu.getAttribute('id') || 'mobileMenu');
    burger.setAttribute('aria-expanded', String(false));
    menu.setAttribute('aria-hidden', String(true));

    const OVERLAY_ID = 'pageOverlay_auto';
    let overlay = document.getElementById(OVERLAY_ID);
    if(!overlay){
      overlay = document.createElement('div');
      overlay.id = OVERLAY_ID;
      overlay.className = 'page-overlay';
      overlay.style.position = 'fixed';
      overlay.style.inset = '0';
      overlay.style.background = 'rgba(0,0,0,0.36)';
      overlay.style.backdropFilter = 'blur(6px)';
      overlay.style.WebkitBackdropFilter = 'blur(6px)';
      overlay.style.zIndex = '135';
      overlay.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
      overlay.style.transition = 'opacity .22s ease';
      document.body.appendChild(overlay);
    }

    function openMenu(){
      menu.classList.add('open');
      menu.setAttribute('aria-hidden','false');
      burger.setAttribute('aria-expanded','true');
      overlay.classList.add('visible');
      overlay.style.opacity = '1';
      overlay.style.pointerEvents = 'auto';
      document.body.style.overflow = 'hidden';
      const focusable = menu.querySelector('a, button, [tabindex]:not([tabindex="-1"])');
      if(focusable) focusable.focus({preventScroll:true});
      document.addEventListener('keydown', onKeyDown);
      overlay.addEventListener('click', closeMenu);
    }

    function closeMenu(){
      menu.classList.remove('open');
      menu.setAttribute('aria-hidden','true');
      burger.setAttribute('aria-expanded','false');
      overlay.classList.remove('visible');
      overlay.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
      overlay.removeEventListener('click', closeMenu);
      try{ burger.focus({preventScroll:true}); } catch(e){}
    }

    function onKeyDown(e){
      if(e.key === 'Escape' || e.key === 'Esc') closeMenu();
    }

    burger.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = menu.classList.contains('open');
      if(isOpen) closeMenu(); else openMenu();
    });

    const innerLinks = menu.querySelectorAll('a[href], button');
    innerLinks.forEach(el => el.addEventListener('click', () => setTimeout(closeMenu, 120)));

    const observer = new MutationObserver(() => {
      if(!document.body.contains(menu)){
        overlay.remove();
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  })();

  /* --------------------
     Smooth anchors (no scroll jump)
     -------------------- */
  (function initSmoothAnchors(){
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      const href = a.getAttribute('href');
      if(!href || href === '#' || href === '#0') return;
      a.addEventListener('click', function(e){
        const target = document.querySelector(href);
        if(!target) return;
        e.preventDefault();
        const header = document.querySelector('header, .site-header, .topbar');
        const headerHeight = header ? Math.round(header.getBoundingClientRect().height) : 0;
        const targetY = target.getBoundingClientRect().top + window.pageYOffset;
        const scrollTo = Math.max(0, targetY - headerHeight);
        window.scrollTo({ top: scrollTo, behavior: 'smooth' });
        target.setAttribute('tabindex', '-1');
        setTimeout(() => { try { target.focus({preventScroll:true}); } catch (err) {} }, 500);

        const menu = document.getElementById('mobileMenu') || document.querySelector('.mobile-menu');
        const burger = document.getElementById('burgerBtn') || document.querySelector('.burger');
        const overlay = document.getElementById('pageOverlay_auto') || document.getElementById('pageOverlay_auto_v1');
        if(menu && menu.classList.contains('open')){
          menu.classList.remove('open');
          menu.setAttribute('aria-hidden','true');
          if(burger) burger.setAttribute('aria-expanded','false');
          if(overlay){
            overlay.classList.remove('visible');
            overlay.style.opacity = '0';
            overlay.style.pointerEvents = 'none';
          }
          document.body.style.overflow = '';
          try { if(burger) burger.focus({preventScroll:true}); } catch(e) {}
        }
      });
    });
  })();

  /* --------------------
     Buy buttons (simple wa.me open)
     -------------------- */
  (function initBuyButtons(){
    const WHATSAPP_NUMBER = '79000000000'; // replace
    function init(){
      const buyButtons = document.querySelectorAll('.buy-btn');
      if(!buyButtons.length) return;
      buyButtons.forEach(btn => {
        if(btn.dataset._waBound === '1') return;
        btn.dataset._waBound = '1';
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const title = btn.dataset.title || btn.closest('.project-card')?.querySelector('h3')?.innerText || 'Заказ товара';
          const message = `Здравствуйте! Хочу купить: ${title}. Пожалуйста, свяжитесь со мной.`;
          const url = `https://wa.me/${String(WHATSAPP_NUMBER).replace(/\D/g,'')}?text=${encodeURIComponent(message)}`;
          window.open(url, '_blank');
        });
      });
    }
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();

  /* --------------------
     FAQ accordion (smooth)
     -------------------- */
  (function faqAccordionSmooth(){
    document.addEventListener('DOMContentLoaded', () => {
      const faq = document.getElementById('faq');
      if (!faq) return;
      const items = Array.from(faq.querySelectorAll('.faq-item'));
      let openItem = null;
      const animating = new WeakMap();

      items.forEach(item => {
        const btn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (!btn || !answer) return;
        answer.style.transition = answer.style.transition || 'max-height .30s cubic-bezier(.2,.9,.2,1)';
        answer.style.overflow = 'hidden';
        answer.style.maxHeight = '0px';
        answer.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', 'false');

        btn.addEventListener('click', (e) => {
          e.preventDefault();
          if (animating.get(item)) return;
          const isOpen = btn.getAttribute('aria-expanded') === 'true';
          if (isOpen) { collapse(item); openItem = null; }
          else { if (openItem && openItem !== item) collapse(openItem); expand(item); openItem = item; }
        });
      });

      let resizeTimer = null;
      window.addEventListener('resize', () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (openItem) {
            const ans = openItem.querySelector('.faq-answer');
            if (ans && !ans.hasAttribute('hidden')) ans.style.maxHeight = ans.scrollHeight + 'px';
          }
        }, 120);
      });

      function expand(item) {
        const btn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (!btn || !answer) return;
        animating.set(item, true);
        answer.removeAttribute('hidden');
        answer.style.maxHeight = '0px';
        void answer.offsetHeight;
        const full = answer.scrollHeight + 'px';
        requestAnimationFrame(() => {
          answer.style.maxHeight = full;
          btn.setAttribute('aria-expanded', 'true');
        });
        const onEnd = (e) => {
          if (e.target !== answer) return;
          answer.style.maxHeight = answer.scrollHeight + 'px';
          animating.set(item, false);
          answer.removeEventListener('transitionend', onEnd);
        };
        answer.addEventListener('transitionend', onEnd, { once: true });
      }

      function collapse(item) {
        const btn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (!btn || !answer) return;
        if (answer.hasAttribute('hidden')) { btn.setAttribute('aria-expanded', 'false'); return; }
        animating.set(item, true);
        answer.style.maxHeight = answer.scrollHeight + 'px';
        void answer.offsetHeight;
        requestAnimationFrame(() => {
          answer.style.maxHeight = '0px';
          btn.setAttribute('aria-expanded', 'false');
        });
        const onEnd = (e) => {
          if (e.target !== answer) return;
          answer.setAttribute('hidden', '');
          answer.style.maxHeight = '0px';
          animating.set(item, false);
          answer.removeEventListener('transitionend', onEnd);
        };
        answer.addEventListener('transitionend', onEnd, { once: true });
      }
    });
  })();

  /* --------------------
     About toggle
     -------------------- */
  (function aboutToggle(){
    function init(){
      const toggle = document.getElementById('aboutToggle');
      const more = document.getElementById('aboutMore');
      if(!toggle || !more) return;
      more.classList.add('hidden');
      more.setAttribute('hidden','');
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        const isHidden = more.hasAttribute('hidden');
        if(isHidden){
          more.classList.remove('hidden'); more.classList.add('visible'); more.removeAttribute('hidden');
          try{ more.focus({preventScroll:true}); } catch(e){}
          toggle.textContent = 'Свернуть';
        } else {
          more.classList.remove('visible'); more.classList.add('hidden');
          setTimeout(() => { more.setAttribute('hidden',''); }, 260);
          toggle.textContent = 'Подробнее';
        }
      });
    }
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();

  /* --------------------
     Project modal (zoom-in) — fixed to viewport, focus without scroll
     -------------------- */
  (function initProjectModalFixed(){
    function ready(fn){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

    ready(() => {
      const cards = Array.from(document.querySelectorAll('.project-card'));
      if(!cards.length) return;

      // helpers to lock/unlock page scroll while modal open
      let lastScrollY = 0;
      function lockPageScroll(){
        lastScrollY = window.scrollY || window.pageYOffset || 0;
        document.body.style.position = 'fixed';
        document.body.style.top = `-${lastScrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.style.width = '100%';
      }
      function unlockPageScroll(){
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.width = '';
        window.scrollTo(0, lastScrollY);
      }

      // create overlay + modal (one reused instance)
      const overlay = document.createElement('div');
      overlay.className = 'pm-overlay';
      overlay.setAttribute('aria-hidden','true');
      overlay.style.position = 'fixed';
      overlay.style.inset = '0';
      overlay.style.zIndex = '160';
      overlay.style.display = 'none';
      overlay.style.pointerEvents = 'auto';
      overlay.style.background = 'rgba(0,0,0,0.6)';
      document.body.appendChild(overlay);

      const modal = document.createElement('div');
      modal.className = 'project-modal';
      modal.setAttribute('role','dialog');
      modal.setAttribute('aria-modal','true');
      modal.style.position = 'fixed';
      modal.style.left = '50%';
      modal.style.top = '50%';
      modal.style.transform = 'translate(-50%, -50%) scale(0.0)';
      modal.style.transformOrigin = 'center center';
      modal.style.transition = 'transform .32s cubic-bezier(.2,.9,.2,1), opacity .28s';
      modal.style.opacity = '0';
      modal.style.zIndex = '161';
      modal.style.maxWidth = '96%';
      modal.style.maxHeight = '92%';
      modal.style.overflow = 'hidden';
      modal.innerHTML = `
        <div class="modal-inner" style="display:flex;gap:16px;max-height:100%;background:var(--card-bg,#fff);border-radius:12px;overflow:hidden;">
          <div class="modal-image" style="flex:1;display:flex;align-items:center;justify-content:center;padding:12px;background:#000;"><img src="" alt="" style="max-width:100%;height:auto;display:block"></div>
          <div class="modal-info" style="width:340px;max-width:40%;display:flex;flex-direction:column;gap:10px;padding:18px;">
            <h3 style="margin:0"></h3>
            <p class="modal-desc" style="margin:0"></p>
            <div class="price-now" style="font-weight:800"></div>
          </div>
        </div>
      `;
      overlay.appendChild(modal);

      const imgEl = modal.querySelector('.modal-image img');
      const titleEl = modal.querySelector('.modal-info h3');
      const descEl  = modal.querySelector('.modal-desc');
      const priceEl = modal.querySelector('.price-now');

      let lastFocused = null;
      let currentAnimFrom = null;

      function readCardData(card){
        const img = card.querySelector('img');
        const title = card.querySelector('h3')?.innerText?.trim() || '';
        const desc  = card.querySelector('.proj-top p')?.innerText?.trim() || '';
        const price = card.querySelector('.price-now')?.innerText?.trim() || '';
        const src = img?.dataset?.large || img?.src || '';
        const rect = card.getBoundingClientRect();
        return { src, title, desc, price, rect };
      }

      function openFromCard(card){
        const data = readCardData(card);
        if(!data.src) return;
        lastFocused = document.activeElement;
        imgEl.src = data.src;
        imgEl.alt = data.title || '';
        titleEl.textContent = data.title;
        descEl.textContent = data.desc;
        priceEl.textContent = data.price || '';
        lockPageScroll();
        overlay.style.display = '';
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden','false');

        const rect = data.rect;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const cardCx = rect.left + rect.width / 2;
        const cardCy = rect.top + rect.height / 2;
        const centerCx = vw / 2;
        const centerCy = vh / 2;
        const dx = cardCx - centerCx;
        const dy = cardCy - centerCy;
        const targetW = Math.min(vw - 64, 980);
        const initialScale = Math.max(0.18, Math.min(1, rect.width / targetW));
        const fromTransform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${initialScale})`;
        currentAnimFrom = fromTransform;
        modal.style.transition = 'none';
        modal.style.transform = fromTransform;
        modal.style.opacity = '0';
        void modal.offsetHeight;
        requestAnimationFrame(() => {
          modal.style.transition = 'transform .32s cubic-bezier(.2,.9,.2,1), opacity .22s';
          modal.style.transform = 'translate(-50%, -50%) scale(1)';
          modal.style.opacity = '1';
        });
        try { modal.setAttribute('tabindex','-1'); modal.focus({preventScroll:true}); } catch(e){}
        document.addEventListener('keydown', onKeyDownProject);
      }

      function closeToCard(){
        if(!currentAnimFrom) {
          overlay.classList.remove('open');
          overlay.setAttribute('aria-hidden','true');
          overlay.style.display = 'none';
          unlockPageScroll();
          imgEl.src = '';
          document.removeEventListener('keydown', onKeyDownProject);
          try{ if(lastFocused && document.contains(lastFocused)) lastFocused.focus({preventScroll:true}); } catch(e){}
          return;
        }
        modal.style.transform = currentAnimFrom;
        modal.style.opacity = '0';
        const onEnd = () => {
          overlay.classList.remove('open');
          overlay.setAttribute('aria-hidden','true');
          overlay.style.display = 'none';
          unlockPageScroll();
          imgEl.src = '';
          currentAnimFrom = null;
          document.removeEventListener('keydown', onKeyDownProject);
          modal.removeEventListener('transitionend', onEnd);
          try{ if(lastFocused && document.contains(lastFocused)) lastFocused.focus({preventScroll:true}); } catch(e){}
        };
        modal.addEventListener('transitionend', onEnd, { once: true });
      }

      function onKeyDownProject(e){
        if(e.key === 'Escape' || e.key === 'Esc'){ e.preventDefault(); closeToCard(); }
        if(e.key === 'Tab'){
          const focusables = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
          if(!focusables.length) return;
          const first = focusables[0], last = focusables[focusables.length-1];
          if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus({preventScroll:true}); }
          else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus({preventScroll:true}); }
        }
      }

      overlay.addEventListener('click', function(ev){
        if(ev.target === overlay) closeToCard();
      });

      cards.forEach(card => {
        card.style.cursor = 'zoom-in';
        card.addEventListener('click', function(ev){
          if(ev.target.closest('.buy-btn') || ev.target.closest('a')) return;
          ev.preventDefault();
          openFromCard(card);
        });
        card.setAttribute('tabindex', '0');
        card.addEventListener('keydown', function(ev){
          if(ev.key === 'Enter' || ev.key === ' '){
            ev.preventDefault();
            openFromCard(card);
          }
        });
      });

      window.addEventListener('resize', () => {
        if(overlay.classList.contains('open')){
          closeToCard();
        }
      });
    });
  })();

  /* --------------------
     Gallery lightbox (fixed, no page scroll)
     -------------------- */
  (function initGalleryModalFixed(){
    function ready(fn){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

    ready(() => {
      const thumbs = Array.from(document.querySelectorAll('#galleryGrid .gallery-thumb'));
      if(!thumbs.length) return;

      let lastScrollY = 0;
      function lockPageScroll(){
        lastScrollY = window.scrollY || window.pageYOffset || 0;
        document.body.style.position = 'fixed';
        document.body.style.top = `-${lastScrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.style.width = '100%';
      }
      function unlockPageScroll(){
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.width = '';
        window.scrollTo(0, lastScrollY);
      }

      const overlay = document.createElement('div');
      overlay.className = 'lb-overlay';
      overlay.setAttribute('aria-hidden','true');
      overlay.style.position = 'fixed';
      overlay.style.inset = '0';
      overlay.style.zIndex = '170';
      overlay.style.display = 'none';
      overlay.style.background = 'rgba(0,0,0,0.6)';
      overlay.innerHTML = `
        <div class="lb-panel" role="dialog" aria-modal="true" aria-label="Просмотр изображения" tabindex="-1"
             style="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) scale(0);max-width:96%;max-height:96%;outline:none;transition:transform .28s, opacity .22s;opacity:0;">
          <div class="lb-image" style="max-height:80vh;overflow:auto"><img src="" alt="" style="max-width:100%;height:auto;display:block"></div>
          <div class="lb-caption" style="margin-top:8px;text-align:center;color:#fff"></div>
        </div>
      `;
      document.body.appendChild(overlay);

      const panel = overlay.querySelector('.lb-panel');
      const imgEl = overlay.querySelector('.lb-image img');
      const caption = overlay.querySelector('.lb-caption');
      let lastFocused = null;

      function openModal(src, alt){
        if(!src) return;
        lastFocused = document.activeElement;
        imgEl.src = src;
        imgEl.alt = alt || '';
        caption.textContent = alt || '';
        lockPageScroll();
        overlay.style.display = '';
        overlay.setAttribute('aria-hidden','false');
        panel.style.transform = 'translate(-50%,-50%) scale(0.96)';
        panel.style.opacity = '0';
        void panel.offsetHeight;
        requestAnimationFrame(() => {
          panel.style.transform = 'translate(-50%,-50%) scale(1)';
          panel.style.opacity = '1';
        });
        try { panel.focus({preventScroll:true}); } catch(e){}
        document.addEventListener('keydown', onKey);
      }

      function closeModal(){
        panel.style.transform = 'translate(-50%,-50%) scale(0.96)';
        panel.style.opacity = '0';
        const onEnd = () => {
          overlay.classList.remove('open');
          overlay.setAttribute('aria-hidden','true');
          overlay.style.display = 'none';
          imgEl.src = '';
          unlockPageScroll();
          document.removeEventListener('keydown', onKey);
          panel.removeEventListener('transitionend', onEnd);
          try{ if(lastFocused && document.contains(lastFocused)) lastFocused.focus({preventScroll:true}); } catch(e){}
        };
        panel.addEventListener('transitionend', onEnd, { once: true });
      }

      function onKey(e){
        if(e.key === 'Escape' || e.key === 'Esc'){ e.preventDefault(); closeModal(); return; }
        if(e.key === 'Tab'){
          const focusables = panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
          if(!focusables.length) return;
          const first = focusables[0], last = focusables[focusables.length-1];
          if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus({preventScroll:true}); }
          else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus({preventScroll:true}); }
        }
      }

      overlay.addEventListener('click', (ev) => { if(ev.target === overlay) closeModal(); });

      thumbs.forEach(t => {
        if(t.__lbAttached) return;
        t.__lbAttached = true;
        if(t.getAttribute('href') === '#') t.removeAttribute('href');
        if(!t.hasAttribute('role')) t.setAttribute('role','button');
        t.style.cursor = t.style.cursor || 'zoom-in';

        t.addEventListener('click', (ev) => {
          ev.preventDefault(); ev.stopPropagation();
          const img = t.querySelector('img');
          const src = t.dataset.large || img?.src || '';
          const alt = img?.alt || t.getAttribute('aria-label') || '';
          openModal(src, alt);
        });
        if(!t.hasAttribute('tabindex')) t.setAttribute('tabindex','0');
        t.addEventListener('keydown', (ev) => {
          if(ev.key === 'Enter' || ev.key === ' '){
            ev.preventDefault();
            const img = t.querySelector('img');
            const src = t.dataset.large || img?.src || '';
            const alt = img?.alt || t.getAttribute('aria-label') || '';
            openModal(src, alt);
          }
        });
      });

      window.addEventListener('resize', () => {
        if(overlay.style.display !== 'none'){
          closeModal();
        }
      });
    });
  })();

  /* --------------------
     Section gradients (unchanged)
     -------------------- */
  (function applySectionGradients(){
    const DEFAULT_MAP = {
      hero:   getComputedStyle(document.documentElement).getPropertyValue('--hero-bg')?.trim() || '#0D0D0D',
      projects: getComputedStyle(document.documentElement).getPropertyValue('--projects-bg')?.trim() || '#023020',
      gallery: '#111111',
      logos:  getComputedStyle(document.documentElement).getPropertyValue('--logos-bg')?.trim() || '#1A237E',
      about:  getComputedStyle(document.documentElement).getPropertyValue('--about-bg')?.trim() || '#4A148C',
      contacts: getComputedStyle(document.documentElement).getPropertyValue('--contacts-bg')?.trim() || '#B71C1C'
    };
    function normColor(s){ if(!s) return ''; return s.trim(); }
    function computeColors(){
      const sections = Array.from(document.querySelectorAll('.full-section'));
      if(!sections.length) return;
      const colors = sections.map(sec => {
        const fromAttr = sec.dataset.color;
        if(fromAttr) return normColor(fromAttr);
        const id = sec.id || '';
        if(id && DEFAULT_MAP[id]) return normColor(DEFAULT_MAP[id]);
        const cs = getComputedStyle(sec);
        const bg = cs.backgroundImage.includes('linear-gradient') ? '' : cs.backgroundColor;
        return bg || '#0b0b0b';
      });
      sections.forEach((sec, i) => {
        const thisColor = colors[i] || colors[i-1] || '#0b0b0b';
        const nextColor = colors[i+1] || thisColor;
        sec.style.setProperty('--section-color', thisColor);
        sec.style.setProperty('--next-color', nextColor);
        if(sec.dataset.text) sec.style.setProperty('--section-text', sec.dataset.text);
      });
    }
    function debounce(fn, ms=120){ let t; return (...args) => { clearTimeout(t); t = setTimeout(()=> fn.apply(this, args), ms); }; }
    document.addEventListener('DOMContentLoaded', () => { computeColors(); window.setTimeout(computeColors, 120); });
    window.addEventListener('load', computeColors);
    window.addEventListener('resize', debounce(computeColors, 160));
    const mo = new MutationObserver(debounce((mutations) => {
      let changed = false;
      for(const m of mutations){
        if(m.type === 'childList' && (m.addedNodes.length || m.removedNodes.length)){ changed = true; break; }
        if(m.type === 'attributes' && m.attributeName && m.target && m.target.classList && m.target.classList.contains('full-section')){ changed = true; break; }
      }
      if(changed) computeColors();
    }, 200));
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-color'] });
  })();

  /* --------------------
     Cart module (single, unified)
     -------------------- */
  (function(){
    const STORAGE_KEY = 'shopfish-cart-v1';
    const WA_NUMBER = '79180000800'; // replace with your number (no +, no spaces)
    const TELEGRAM_SHARE = true;

    function saveCart(cart){ try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch(e){} updateUI(); }
    function loadCart(){ try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : []; } catch(e){ return []; } }
    function formatPriceRub(n){ const rounded = Math.round(n||0); return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; }
    function parsePriceString(s){ if(!s) return 0; const digits = (s+'').replace(/[^\d\.\,]/g, '').replace(',', '.'); const num = parseFloat(digits || '0'); return isNaN(num) ? 0 : Math.round(num); }

    function getCart(){ return loadCart(); }
    function setCart(cart){ saveCart(cart); }
    function findItem(cart, id){ return cart.find(i => i.id === id); }

    function addToCart(item){
      const cart = getCart();
      const existing = findItem(cart, item.id);
      if(existing) existing.qty = (existing.qty || 1) + (item.qty || 1);
      else cart.push({ id: item.id, title: item.title || '', price: +item.price || 0, qty: item.qty || 1 });
      setCart(cart);
      showToast(`Добавлено: ${item.title}`);
    }
    function updateQty(id, qty){ const cart = getCart(); const it = findItem(cart, id); if(!it) return; it.qty = Math.max(0, Math.floor(qty)); const cleaned = cart.filter(i => i.qty > 0); setCart(cleaned); }
    function removeItem(id){ const cart = getCart().filter(i => i.id !== id); setCart(cart); }
    function clearCart(){ setCart([]); }
    function cartTotals(){ const cart = getCart(); let total = 0, count = 0; cart.forEach(i => { total += (i.price || 0) * (i.qty || 1); count += (i.qty || 1); }); return { total, count }; }

    let cartButton, cartBadge, cartDrawer, cartOverlay;

    function createCartUI(){
      const controls = document.querySelector('.controls') || document.querySelector('header .header-inner .controls') || document.querySelector('.header-inner');
      if(controls && !document.getElementById('siteCartBtn')){
        cartButton = document.createElement('button');
        cartButton.id = 'siteCartBtn';
        cartButton.className = 'cart-btn';
        cartButton.type = 'button';
        cartButton.title = 'Корзина';
        cartButton.setAttribute('aria-expanded','false');
        cartButton.innerHTML = `<span class="cart-icon" aria-hidden="true">🧺</span><span class="cart-badge" aria-hidden="true">0</span>`;
        controls.insertBefore(cartButton, controls.firstChild);
      } else if(!cartButton){
        const h = document.querySelector('header') || document.body;
        cartButton = document.createElement('button');
        cartButton.id = 'siteCartBtn';
        cartButton.className = 'cart-btn';
        cartButton.type = 'button';
        cartButton.title = 'Корзина';
        cartButton.setAttribute('aria-expanded','false');
        cartButton.innerHTML = `<span class="cart-icon" aria-hidden="true">🧺</span><span class="cart-badge" aria-hidden="true">0</span>`;
        h.appendChild(cartButton);
      }
      cartBadge = cartButton.querySelector('.cart-badge');

      cartOverlay = document.getElementById('cartOverlay_auto') || document.createElement('div');
      cartOverlay.id = 'cartOverlay_auto';
      cartOverlay.className = 'page-overlay cart-overlay';
      cartOverlay.style.display = 'none';
      if(!document.getElementById('cartOverlay_auto')) document.body.appendChild(cartOverlay);

      cartDrawer = document.getElementById('cartDrawer') || document.createElement('aside');
      cartDrawer.id = 'cartDrawer';
      cartDrawer.className = 'cart-drawer';
      cartDrawer.setAttribute('aria-hidden', 'true');
      cartDrawer.setAttribute('role', 'dialog');
      cartDrawer.innerHTML = `
        <div class="cart-drawer-inner">
          <header class="cart-drawer-header">
            <h3>Корзина <small class="cart-count" aria-hidden="true">(0)</small></h3>
            <button class="cart-close" aria-label="Закрыть корзину">✕</button>
          </header>
          <div class="cart-content" role="region" aria-live="polite">
            <div class="cart-empty">Ваша корзина пуста</div>
            <ul class="cart-items"></ul>
          </div>
          <footer class="cart-footer">
            <div class="cart-total">Итого: <strong class="cart-total-value">0 ₽</strong></div>
            <div class="cart-actions">
              <button class="cart-clear btn outline" type="button">Очистить</button>
              <button class="cart-order btn primary" type="button">Оформить</button>
            </div>
          </footer>
        </div>
      `;
      if(!document.getElementById('cartDrawer')) document.body.appendChild(cartDrawer);

      if(!document.getElementById('cart-js-styles')){
        const s = document.createElement('style');
        s.id = 'cart-js-styles';
        s.textContent = `
          .cart-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 10px;border-radius:10px;border:1px solid rgba(0,0,0,0.06);background:transparent;cursor:pointer}
          .cart-btn .cart-badge{background:#e53935;color:#fff;padding:2px 8px;border-radius:999px;font-weight:800;font-size:12px}
          .cart-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.36);z-index:145;transition:opacity .18s;opacity:0;pointer-events:none}
          .cart-overlay.open{opacity:1;pointer-events:auto}
          .cart-drawer{position:fixed;top:0;right:0;height:100vh;width:360px;max-width:86%;background:var(--card-bg,#fff);z-index:150;transform:translateX(110%);transition:transform .28s cubic-bezier(.2,.9,.2,1);box-shadow:-30px 0 80px rgba(0,0,0,0.06);display:flex;flex-direction:column}
          .cart-drawer.open{transform:translateX(0);border-left:1px solid rgba(0,0,0,0.04)}
          .cart-drawer-inner{display:flex;flex-direction:column;height:100%}
          .cart-drawer-header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid rgba(0,0,0,0.03)}
          .cart-content{flex:1;overflow:auto;padding:12px}
          .cart-items{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
          .cart-item{display:flex;gap:10px;align-items:center;border-radius:10px;padding:8px;background:linear-gradient(180deg, rgba(0,0,0,0.02), rgba(0,0,0,0.04));border:1px solid rgba(0,0,0,0.03)}
          .cart-item .ci-info{flex:1}
          .cart-item .ci-actions{display:flex;gap:8px;align-items:center}
          .cart-item .ci-title{font-weight:800}
          .cart-item .ci-price{font-weight:900}
          .cart-footer{padding:12px;border-top:1px solid rgba(0,0,0,0.03)}
          .cart-actions{display:flex;gap:10px;justify-content:flex-end}
          .cart-empty{padding:24px;text-align:center;color:rgba(0,0,0,0.6)}
          .cart-item input[type="number"]{width:64px;padding:6px;border-radius:8px;border:1px solid rgba(0,0,0,0.04);background:transparent;color:inherit}
          .btn{padding:8px 12px;border-radius:10px;border:1px solid rgba(0,0,0,0.06);cursor:pointer}
          .btn.primary{background:var(--card-btn-bg,#0b5);color:var(--card-btn-color,#000);font-weight:800}
          .btn.outline{background:transparent}
          @media(max-width:640px){ .cart-drawer{width:100%;} }
        `;
        document.head.appendChild(s);
      }

      cartButton.addEventListener('click', toggleCart);
      cartOverlay.addEventListener('click', closeCart);
      cartDrawer.querySelector('.cart-close').addEventListener('click', closeCart);
      cartDrawer.querySelector('.cart-clear').addEventListener('click', () => { if(!confirm('Очистить корзину?')) return; clearCart(); });
      cartDrawer.querySelector('.cart-order').addEventListener('click', onOrderClicked);
      document.addEventListener('keydown', (e) => { if(e.key === 'Escape') closeCart(); });
    }

    function openCart(){
      if(!cartDrawer) createCartUI();
      cartOverlay.classList.add('open');
      cartOverlay.style.display = '';
      cartDrawer.classList.add('open');
      cartDrawer.setAttribute('aria-hidden','false');
      cartButton.setAttribute('aria-expanded','true');
      try{ cartDrawer.querySelector('.cart-drawer-header')?.focus({preventScroll:true}); } catch(e){}
    }
    function closeCart(){
      if(!cartDrawer) return;
      cartOverlay.classList.remove('open');
      cartOverlay.style.display = 'none';
      cartDrawer.classList.remove('open');
      cartDrawer.setAttribute('aria-hidden','true');
      cartButton.setAttribute('aria-expanded','false');
      try{ cartButton.focus({preventScroll:true}); } catch(e){}
    }
    function toggleCart(){ if(cartDrawer && cartDrawer.classList.contains('open')) closeCart(); else openCart(); }

    function renderCart(){
      if(!cartDrawer) createCartUI();
      const itemsEl = cartDrawer.querySelector('.cart-items');
      const emptyEl = cartDrawer.querySelector('.cart-empty');
      const countEl = cartDrawer.querySelector('.cart-count');
      const totalEl = cartDrawer.querySelector('.cart-total-value');
      const cart = getCart();
      itemsEl.innerHTML = '';
      if(!cart.length){
        emptyEl.style.display = '';
        itemsEl.style.display = 'none';
      } else {
        emptyEl.style.display = 'none';
        itemsEl.style.display = '';
        cart.forEach(item => {
          const li = document.createElement('li');
          li.className = 'cart-item';
          li.dataset.id = item.id;
          li.innerHTML = `
            <div class="ci-info">
              <div class="ci-title">${escapeHTML(item.title)}</div>
              <div class="ci-price">${formatPriceRub(item.price)}</div>
            </div>
            <div class="ci-actions">
              <input type="number" min="0" value="${item.qty}" aria-label="Количество ${escapeHTML(item.title)}">
              <button class="ci-remove btn outline" title="Удалить">Удалить</button>
            </div>
          `;
          const qtyInput = li.querySelector('input[type="number"]');
          qtyInput.addEventListener('change', (e) => {
            const v = parseInt(e.target.value || '0', 10) || 0;
            if(v <= 0){
              if(confirm('Удалить товар из корзины?')) removeItem(item.id);
              else { qtyInput.value = item.qty; return; }
            } else {
              updateQty(item.id, v);
            }
          });
          li.querySelector('.ci-remove').addEventListener('click', () => {
            if(!confirm('Удалить товар?')) return;
            removeItem(item.id);
          });
          itemsEl.appendChild(li);
        });
      }
      const { total, count } = cartTotals();
      cartDrawer.querySelector('.cart-count').textContent = `(${count})`;
      totalEl.textContent = formatPriceRub(total);
      if(cartBadge) cartBadge.textContent = count || '0';
    }

    function escapeHTML(s){ return String(s || '').replace(/[&<>"']/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]; }); }

    function wireBuyButtons(){
      const buyButtons = Array.from(document.querySelectorAll('.buy-btn'));
      if(!buyButtons.length) return;
      buyButtons.forEach(btn => {
        if(btn.dataset.cartified === '1') return;
        const clone = btn.cloneNode(true);
        clone.dataset.cartified = '1';
        btn.parentNode.replaceChild(clone, btn);
        clone.addEventListener('click', (e) => {
          e.preventDefault(); e.stopPropagation();
          const title = clone.dataset.title || clone.closest('.project-card')?.querySelector('h3')?.innerText || 'Товар';
          const priceText = clone.closest('.project-card')?.querySelector('.price-now')?.innerText || '';
          const price = parsePriceString(priceText || clone.dataset.price || '');
          const id = clone.closest('.project-card')?.dataset.id || (title + '|' + price);
          addToCart({ id, title, price, qty: 1 });
        });
      });
    }

    let toastTimer = null;
    function showToast(msg){
      let t = document.getElementById('cart-js-toast');
      if(!t){
        t = document.createElement('div');
        t.id = 'cart-js-toast';
        t.style.position = 'fixed';
        t.style.right = '20px';
        t.style.bottom = '24px';
        t.style.padding = '10px 14px';
        t.style.background = 'rgba(0,0,0,0.7)';
        t.style.color = '#fff';
        t.style.borderRadius = '10px';
        t.style.zIndex = 9999;
        t.style.fontWeight = 800;
        t.style.opacity = '0';
        t.style.transition = 'opacity .18s';
        document.body.appendChild(t);
      }
      t.textContent = msg;
      t.style.opacity = '1';
      if(toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { t.style.opacity = '0'; }, 2200);
    }

    function normalizePhone(raw){
      if(!raw) return '';
      let digits = String(raw).replace(/\D+/g,'');
      if(digits.length === 11 && digits[0] === '8') digits = '7' + digits.slice(1);
      if(digits.length < 8 || digits.length > 15) return '';
      return digits;
    }

    function onOrderClicked(){
      const cart = getCart();
      if(!cart.length){ alert('Корзина пуста'); return; }
      const lines = [];
      let total = 0;
      cart.forEach(i => {
        const lineSum = (i.price || 0) * (i.qty || 1);
        lines.push(`${i.title} — ${i.qty} x ${formatPriceRub(i.price)} = ${formatPriceRub(lineSum)}`);
        total += lineSum;
      });
      lines.push('--------------------');
      lines.push(`Итого: ${formatPriceRub(total)}`);
      const plainText = `Здравствуйте! Я хочу заказать:\n\n${lines.join('\n')}`;
      const encoded = encodeURIComponent(plainText);
      const phone = normalizePhone(WA_NUMBER);
      if(!phone){ alert('Неверно указан номер WhatsApp в настройках.'); return; }
      const waUrl = `https://wa.me/${phone}?text=${encoded}`;
      if(TELEGRAM_SHARE){
        const tgUrl = `https://t.me/share/url?url=&text=${encodeURIComponent(plainText)}`;
        const choose = confirm('Открыть WhatsApp для отправки заказа? Нажмите Отмена чтобы отправить через Telegram.');
        if(choose) window.open(waUrl, '_blank'); else window.open(tgUrl, '_blank');
      } else {
        window.open(waUrl, '_blank');
      }
    }

    function updateUI(){ if(!cartDrawer) createCartUI(); renderCart(); }

    function initCartModule(){
      createCartUI();
      wireBuyButtons();
      updateUI();
      const mo = new MutationObserver((mutations) => {
        let added = false;
        for(const m of mutations){ if(m.addedNodes.length){ added = true; break; } }
        if(added) wireBuyButtons();
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCartModule);
    else initCartModule();

    window.__shopfishCart = { getCart, addToCart, updateQty, removeItem, clearCart, openCart, closeCart };
  })();

  /* --------------------
     Copy & Open WhatsApp (copy to clipboard + open clean wa.me)
     -------------------- */
  (function(){
    const WA_NUMBER = '79180000800';
    const CART_KEYS = ['cart','shopfish-cart-v1','shopfish-cart'];

    function readCart(){
      try{
        if(window.__shopfishCart && typeof window.__shopfishCart.getCart === 'function'){
          const c = window.__shopfishCart.getCart();
          if(Array.isArray(c)) return c;
          if(c && Array.isArray(c.items)) return c.items;
        }
        for(const k of CART_KEYS){
          const raw = localStorage.getItem(k);
          if(!raw) continue;
          try {
            const p = JSON.parse(raw);
            if(Array.isArray(p)) return p;
            if(p && Array.isArray(p.items)) return p.items;
          } catch(e){}
        }
      }catch(e){}
      return [];
    }

    function formatPriceRub(n){ const num = Math.round(Number(n) || 0); return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ') + ' ₽'; }

    function buildPlainMessage(cart){
      if(!cart || !cart.length) return '';
      const lines = ['Здравствуйте! Хочу оформить заказ:', ''];
      let total = 0;
      cart.forEach((it, idx) => {
        const title = String(it.title || it.name || it.product || 'Товар');
        const qty = Math.max(1, Math.floor(Number(it.qty || it.quantity || 1)));
        const price = Math.round(Number(it.price || it.unitPrice || 0));
        const sum = qty * price;
        total += sum;
        lines.push(`${idx+1}) ${title} — ${qty} x ${formatPriceRub(price)} = ${formatPriceRub(sum)}`);
      });
      lines.push('', `Итого: ${formatPriceRub(total)}`, '', 'Контакт (имя/телефон): __________________');
      return lines.join('\n');
    }

    function copyToClipboardFallback(text){
      return new Promise((resolve, reject) => {
        if(!text) return reject(new Error('Empty'));
        if(navigator.clipboard && typeof navigator.clipboard.writeText === 'function'){
          navigator.clipboard.writeText(text).then(()=>resolve(true)).catch(() => {
            try {
              const ta = document.createElement('textarea');
              ta.value = text; ta.style.position='fixed'; ta.style.left='-9999px';
              document.body.appendChild(ta); ta.focus(); ta.select();
              const ok = document.execCommand && document.execCommand('copy');
              document.body.removeChild(ta);
              if(ok) resolve(true); else reject(new Error('exec command failed'));
            } catch(err){ reject(err); }
          });
          return;
        }
        try {
          const ta = document.createElement('textarea');
          ta.value = text; ta.style.position='fixed'; ta.style.left='-9999px';
          document.body.appendChild(ta); ta.focus(); ta.select();
          const ok = document.execCommand && document.execCommand('copy');
          document.body.removeChild(ta);
          if(ok) resolve(true); else reject(new Error('exec command failed'));
        } catch(err){ reject(err); }
      });
    }

    async function copyAndOpenWhatsApp(){
      const cart = readCart();
      if(!cart || !cart.length){ alert('Корзина пуста — добавьте товар(ы) в корзину.'); return; }
      const text = buildPlainMessage(cart);
      let copied = false;
      try { await copyToClipboardFallback(text); copied = true; } catch(e){ copied = false; }

      const waUrl = 'https://wa.me/' + encodeURIComponent(String(WA_NUMBER).replace(/\D/g,''));
      const opened = window.open(waUrl, '_blank');
      if(!opened){
        if(confirm('Браузер блокирует открытие новой вкладки. Открыть WhatsApp в текущей вкладке?')){
          location.href = waUrl;
        } else {
          if(copied) alert('Сообщение скопировано в буфер. Откройте ' + waUrl + ' и вставьте (Ctrl+V).');
          else prompt('Скопируйте текст и откройте ' + waUrl + ' вручную:', text);
          return;
        }
      }
      if(copied) alert('Чат открыт. Текст заказа скопирован в буфер — вставьте (Ctrl+V) и отправьте.');
      else prompt('Чат открыт. Скопируйте текст (Ctrl+C) и вставьте в поле ввода:', text);
    }

    function wireButtons(){
      document.querySelectorAll('.cart-order').forEach(btn => {
        if(btn.__waBoundForCopy) return;
        btn.__waBoundForCopy = true;
        btn.addEventListener('click', function(e){ e.preventDefault(); copyAndOpenWhatsApp(); });
      });
    }
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireButtons);
    else wireButtons();
    new MutationObserver(wireButtons).observe(document.body, { childList:true, subtree:true });

    window.copyAndOpenWhatsApp = copyAndOpenWhatsApp;
  })();

  /* --------------------
     Initialization
     -------------------- */
  function init(){
    initTheme();
    wireThemeToggle();
    initReveal();
    setHeaderHeightVar();
    window.addEventListener('resize', () => setTimeout(setHeaderHeightVar, 80));
  }
  if(document.readyState === 'loading'){ document.addEventListener('DOMContentLoaded', init); } else { init(); }

})();

// Aggressive fix: capture-phase handler for .gallery-thumb clicks/keys
(function aggressiveGalleryCapture(){
  'use strict';

  // Helper: open modal via public API if available
  function openByThumb(thumb){
    const img = thumb.querySelector('img');
    const src = thumb.dataset.large || (img && img.src) || '';
    const alt = thumb.getAttribute('aria-label') || (img && img.alt) || '';
    // Prefer exposed helper if present
    if(window.__openGalleryModal && typeof window.__openGalleryModal === 'function'){
      try { window.__openGalleryModal({ src, title: alt, desc: '', price: '' }); return true; } catch(e){ /* fallthrough */ }
    }
    // Fallback: dispatch a click event to existing handler (not ideal)
    try { const ev = new MouseEvent('click', { bubbles: true, cancelable: true }); thumb.dispatchEvent(ev); return true; } catch(e){ return false; }
  }

  // Capture-phase click listener: prevents default navigation before browser acts
  document.addEventListener('click', function(e){
    const thumb = e.target.closest && e.target.closest('.gallery-thumb');
    if(!thumb) return;
    // prevent navigation / anchor default
    e.preventDefault();
    // prevent other handlers that might trigger navigation
    try { e.stopImmediatePropagation(); } catch(err){}
    // ensure href won't trigger anything if still present
    if(thumb.getAttribute && thumb.getAttribute('href') === '#') thumb.removeAttribute('href');
    openByThumb(thumb);
  }, true); // capture = true -> runs before bubble handlers and default navigation

  // Keyboard: Enter / Space on focused .gallery-thumb
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Enter' && e.key !== ' ') return;
    const el = document.activeElement;
    if(!el) return;
    const thumb = el.closest && el.closest('.gallery-thumb');
    if(!thumb) return;
    e.preventDefault();
    try { e.stopImmediatePropagation(); } catch(err){}
    openByThumb(thumb);
  }, true);

  // Sanitize any leftover href="#" immediately and for future nodes
  function sanitize(node){
    if(!node) return;
    if(node.nodeType !== 1) return;
    if(node.matches && (node.matches('a.gallery-thumb') || node.matches('a[data-large]'))){
      if(node.getAttribute('href') === '#') node.removeAttribute('href');
      if(!node.hasAttribute('role')) node.setAttribute('role','button');
      if(!node.hasAttribute('tabindex')) node.setAttribute('tabindex','0');
    }
    node.querySelectorAll && node.querySelectorAll('a.gallery-thumb, a[data-large]').forEach(n => {
      if(n.getAttribute('href') === '#') n.removeAttribute('href');
      if(!n.hasAttribute('role')) n.setAttribute('role','button');
      if(!n.hasAttribute('tabindex')) n.setAttribute('tabindex','0');
    });
  }
  sanitize(document);
  const mo = new MutationObserver((mutations) => {
    mutations.forEach(m => {
      m.addedNodes.forEach(n => sanitize(n));
    });
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();

