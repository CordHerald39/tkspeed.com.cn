/* tkspeed.com.cn —— 全站交互脚本（零依赖、零记忆） */
(function () {
  'use strict';

  /* ============================================================
     广告弹窗：每次加载 / 每次刷新 / 前进后退 / bfcache 恢复都重新弹出。
     不使用任何浏览器端存储、不向文档写入持久标记、不记录「已关闭」状态，
     页面每次重新载入都会重新挂载广告层。
     ============================================================ */
  var POPUP_HTML = [
    '<div class="popup-content" role="document">',
    '      <button class="popup-close" type="button" aria-label="关闭广告">×</button>',
    '      <span class="popup-ad-label">广告</span>',
    '      <div class="popup-stack">',
    '        <a class="popup-link" href="https://189.24.66.76/register?aff=DjVQGjJK" target="_blank" rel="sponsored noopener noreferrer">',
    '          <p class="popup-title" id="popup-title">Clash 机场推荐</p>',
    '          <img width="1200" height="300" class="popup-image" src="/assets/ad-popup.png" alt="Clash 机场推荐广告" loading="lazy" referrerpolicy="no-referrer" data-fb="1">',
    '        </a>',
    '        <div class="popup-shop-wrap"><a class="popup-shop-btn" href="https://189.24.66.76/register?aff=DjVQGjJK" target="_blank" rel="sponsored noopener noreferrer" aria-label="打开加速器下载页面">加速器下载</a></div>',
    '      </div>',
    '    </div>'
  ].join('\n');

  var overlay = null;

  function buildOverlay() {
    var el = document.createElement('div');
    el.className = 'popup-overlay';
    el.id = 'tk-ad-overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'popup-title');
    el.innerHTML = POPUP_HTML;
    return el;
  }

  function lockScroll(on) {
    document.documentElement.style.overflow = on ? 'hidden' : '';
    if (document.body) { document.body.style.overflow = on ? 'hidden' : ''; }
  }

  function closeOverlay() {
    if (!overlay) { return; }
    if (overlay.parentNode) { overlay.parentNode.removeChild(overlay); }
    overlay = null;
    lockScroll(false);
    document.removeEventListener('keydown', onKey, true);
  }

  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Esc') { closeOverlay(); }
  }

  function openOverlay() {
    if (overlay || document.getElementById('tk-ad-overlay')) { return; }
    if (!document.body) { return; }
    overlay = buildOverlay();
    document.body.appendChild(overlay);
    lockScroll(true);

    var closeBtn = overlay.querySelector('.popup-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        closeOverlay();
      });
      setTimeout(function () { try { closeBtn.focus({ preventScroll: true }); } catch (err) {} }, 80);
    }
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) { closeOverlay(); }
    });
    document.addEventListener('keydown', onKey, true);
  }

  function boot() {
    openOverlay();

    /* 浏览器前进 / 后退时从 bfcache 还原，弹窗已被移除则重新挂上 */
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { openOverlay(); }
    });
    /* 部分浏览器在从 bfcache 返回时不触发 pageshow，用 visibility 兜底 */
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !document.getElementById('tk-ad-overlay')) {
        var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
        var t = nav && nav.type;
        var back = window.performance && window.performance.navigation &&
          window.performance.navigation.type === 2;
        if (t === 'back_forward' || back) { openOverlay(); }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  /* ============================================================
     导航 / 回到页首 / 延迟数字滚动
     ============================================================ */
  document.addEventListener('DOMContentLoaded', function () {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('nav');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var on = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    }

    var top = document.querySelector('.to-top');
    if (top) {
      window.addEventListener('scroll', function () {
        top.classList.toggle('show', window.scrollY > 640);
      }, { passive: true });
      top.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    var pings = document.querySelectorAll('[data-ping]');
    if (pings.length) {
      setInterval(function () {
        for (var i = 0; i < pings.length; i++) {
          var el = pings[i];
          var base = parseInt(el.getAttribute('data-ping'), 10);
          if (isNaN(base)) { continue; }
          var v = Math.max(3, base + Math.round((Math.random() - 0.5) * 5));
          el.textContent = v + ' ms';
        }
      }, 3200);
    }

    var y = document.getElementById('year');
    if (y) { y.textContent = new Date().getFullYear(); }
  });
})();
