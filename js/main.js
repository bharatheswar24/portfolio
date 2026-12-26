/**
 * Bharath Eswar K — Portfolio Interactive Behaviour
 * Vanilla JS, accessible, reduced-motion aware
 */

(function () {
  'use strict';

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  // Enable progressive enhancement animation states only when JS is active and motion is allowed
  if (!prefersReducedMotion()) {
    document.documentElement.classList.add('js-anim');
  }

  /* ========================================================================
     1. Theme Toggle (Light #F7F9FC / Dark #14213D)
     ======================================================================== */
  var themeToggle = document.getElementById('themeToggle');
  var themeLabel = document.getElementById('themeToggleLabel');

  function syncThemeUI(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0E1A14' : '#EDF5EE');
    }
    if (!themeToggle) return;
    var isDark = theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    if (themeLabel) {
      themeLabel.textContent = isDark ? 'Light' : 'Dark';
    }
  }

  syncThemeUI(document.documentElement.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme') || 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      syncThemeUI(next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {
        // Ignore storage errors in restricted contexts
      }
    });
  }

  /* ========================================================================
     2. Gradient Scroll Progress Bar & Active Nav Link Highlight
     ======================================================================== */
  var progressBar = document.getElementById('scrollProgressBar');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link[data-nav-target]'));
  var trackedSections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute('data-nav-target'));
    })
    .filter(Boolean);

  var heroSection = document.querySelector('.hero');
  var heroScrollCue = document.getElementById('heroScrollCue');
  var heroPortraitCard = document.getElementById('heroPortraitCard');
  var scrollTicking = false;

  function updateScrollState() {
    scrollTicking = false;
    var scrollTop = window.scrollY || window.pageYOffset || 0;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (progressBar) {
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }

    if (heroSection && !prefersReducedMotion()) {
      var heroDepth = Math.min(Math.max(scrollTop / 560, 0), 1);
      heroSection.style.setProperty('--hero-scroll', heroDepth.toFixed(4));
    }

    if (heroScrollCue) {
      heroScrollCue.classList.toggle('is-faded', scrollTop > 80);
    }

    if (typeof window.__checkPendingReveals === 'function') {
      window.__checkPendingReveals();
    }

    if (trackedSections.length) {
      var headerOffset = 140;
      var activeId = '';
      for (var i = 0; i < trackedSections.length; i++) {
        var sec = trackedSections[i];
        if (sec.offsetTop - headerOffset <= scrollTop) {
          activeId = sec.id;
        }
      }
      navLinks.forEach(function (link) {
        var isMatch = link.getAttribute('data-nav-target') === activeId;
        link.classList.toggle('is-active', isMatch);
      });
    }
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollState);
      }
    },
    { passive: true }
  );
  updateScrollState();

  /* Subtle 3D tilt on Hero Portrait Card (desktop fine pointer) */
  if (
    heroPortraitCard &&
    window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    heroPortraitCard.addEventListener('pointermove', function (event) {
      if (prefersReducedMotion()) return;
      var rect = heroPortraitCard.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = (event.clientX - rect.left) / rect.width - 0.5;
      var ny = (event.clientY - rect.top) / rect.height - 0.5;
      heroPortraitCard.style.setProperty('--tilt-y', (nx * 8).toFixed(2) + 'deg');
      heroPortraitCard.style.setProperty('--tilt-x', (-ny * 8).toFixed(2) + 'deg');
    });

    heroPortraitCard.addEventListener('pointerleave', function () {
      heroPortraitCard.style.setProperty('--tilt-x', '0deg');
      heroPortraitCard.style.setProperty('--tilt-y', '0deg');
    });
  }

  /* ========================================================================
     3. Multicolour Tap Ripple on Every Button and Link
     ======================================================================== */
  function spawnRipple(target, clientX, clientY) {
    if (prefersReducedMotion()) return;
    if (!target) return;

    var rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    var size = Math.max(rect.width, rect.height) * 2.1;
    var x = clientX ? clientX - rect.left : rect.width / 2;
    var y = clientY ? clientY - rect.top : rect.height / 2;

    var wave = document.createElement('span');
    wave.className = 'ripple-wave';
    wave.style.width = size + 'px';
    wave.style.height = size + 'px';
    wave.style.left = x + 'px';
    wave.style.top = y + 'px';

    target.appendChild(wave);
    wave.addEventListener('animationend', function () {
      if (wave.parentNode) {
        wave.parentNode.removeChild(wave);
      }
    });
    window.setTimeout(function () {
      if (wave.parentNode) {
        wave.parentNode.removeChild(wave);
      }
    }, 750);
  }

  document.addEventListener('pointerdown', function (event) {
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }
    var target = event.target.closest('a, button');
    if (!target) return;
    target.classList.add('ripple-target');
    spawnRipple(target, event.clientX, event.clientY);
  });

  document.addEventListener('keydown', function (event) {
    if (event.repeat) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var target = event.target.closest('a, button');
    if (!target) return;
    target.classList.add('ripple-target');
    spawnRipple(target, 0, 0);
  });

  /* ========================================================================
     4. Hero Floating Badge Jump Highlight
     ======================================================================== */
  var jumpBadges = document.querySelectorAll('[data-jump-target]');
  jumpBadges.forEach(function (badge) {
    badge.addEventListener('click', function () {
      var targetId = badge.getAttribute('data-jump-target');
      var targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;
      targetEl.classList.add('is-visible');
      targetEl.classList.remove('is-highlighted');
      void targetEl.offsetWidth;
      targetEl.classList.add('is-highlighted');
      window.setTimeout(function () {
        targetEl.classList.remove('is-highlighted');
      }, 1500);
    });
  });

  /* ========================================================================
     5. Stat Counter & Scroll-Reveal Observer
     ======================================================================== */
  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    var target = parseInt(el.getAttribute('data-count-to') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';

    if (prefersReducedMotion()) {
      el.textContent = target + suffix;
      return;
    }

    var duration = 1050;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var elapsed = timestamp - start;
      var progress = Math.min(elapsed / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.round(eased * target);
      el.textContent = current + suffix;

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix;
      }
    }

    el.textContent = '0' + suffix;
    window.requestAnimationFrame(step);
  }

  /* Assign stagger indices for cascading grid cards and pills */
  [
    '.pill-list .pill',
    '.passions-grid .passion-card',
    '.awards-grid .award-card',
    '.roles-grid .role-card',
    '.events-grid .event-group',
    '.contact-grid .contact-card',
    '.societies-list .society-item'
  ].forEach(function (selector) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].style.setProperty('--stagger', String(i));
    }
  });

  var revealSelector = [
    '.reveal-title',
    '.reveal-up',
    '.reveal-stat',
    '.reveal-bar',
    '.reveal-project-left',
    '.reveal-project-right'
  ].join(', ');

  var revealItems = Array.prototype.slice.call(document.querySelectorAll(revealSelector));

  function revealElement(el) {
    if (el.classList.contains('is-visible')) return;
    el.classList.add('is-visible');
    if (el.classList.contains('reveal-stat')) {
      var counter = el.querySelector('[data-count-to]');
      if (counter) animateCounter(counter);
    }
  }

  function revealAllImmediately() {
    revealItems.forEach(revealElement);
  }

  function checkPendingReveals() {
    var triggerY = window.innerHeight * 0.97;
    for (var i = 0; i < revealItems.length; i++) {
      var item = revealItems[i];
      if (item.classList.contains('is-visible')) continue;
      if (item.getBoundingClientRect().top < triggerY) {
        revealElement(item);
      }
    }
  }

  window.__checkPendingReveals = checkPendingReveals;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    revealAllImmediately();
  } else {
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            revealElement(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.04,
        rootMargin: '0px 0px -10px 0px'
      }
    );

    revealItems.forEach(function (item) {
      var rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        revealElement(item);
      } else {
        observer.observe(item);
      }
    });
  }

  /* ========================================================================
     6. Collapsible 17 IEEE Societies Disclosure
     ======================================================================== */
  var societiesToggle = document.getElementById('societiesToggle');
  var societiesPanel = document.getElementById('societiesPanel');
  var societiesHint = document.getElementById('societiesHint');

  if (societiesToggle && societiesPanel) {
    societiesToggle.addEventListener('click', function () {
      var expanded = societiesToggle.getAttribute('aria-expanded') === 'true';
      var nextState = !expanded;
      societiesToggle.setAttribute('aria-expanded', String(nextState));
      societiesPanel.classList.toggle('is-open', nextState);
      societiesPanel.setAttribute('aria-hidden', String(!nextState));
      if (societiesHint) {
        societiesHint.textContent = nextState ? 'Hide list' : 'Show list';
      }
    });
  }

  /* ========================================================================
     7. Moments Photo Slideshow (4s auto-slide, manual Prev/Next/Dots, swipe)
     ======================================================================== */
  var carousel = document.getElementById('momentsCarousel');
  var viewport = document.getElementById('carouselViewport');
  var track = document.getElementById('carouselTrack');
  var prevBtn = document.getElementById('prevSlideBtn');
  var nextBtn = document.getElementById('nextSlideBtn');
  var dots = Array.prototype.slice.call(document.querySelectorAll('.carousel-dot'));
  var slides = track ? Array.prototype.slice.call(track.querySelectorAll('.carousel-slide')) : [];
  var liveRegion = document.getElementById('carouselLive');

  if (carousel && viewport && track && slides.length > 0) {
    var currentIndex = 0;
    var slideIntervalMs = 3000;
    var timerId = null;

    function updateSlidesUI(announce) {
      track.style.transform = 'translateX(-' + currentIndex * 100 + '%)';

      slides.forEach(function (slide, idx) {
        slide.setAttribute('aria-hidden', String(idx !== currentIndex));
      });

      dots.forEach(function (dot, idx) {
        var active = idx === currentIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });

      if (announce && liveRegion) {
        var caption = slides[currentIndex].querySelector('.slide-caption__text');
        liveRegion.textContent =
          'Photo ' +
          (currentIndex + 1) +
          ' of ' +
          slides.length +
          (caption ? ': ' + caption.textContent : '');
      }
    }

    function stopAutoSlide() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    function startAutoSlide() {
      stopAutoSlide();
      if (prefersReducedMotion()) return;
      timerId = window.setInterval(function () {
        currentIndex = (currentIndex + 1) % slides.length;
        updateSlidesUI(false);
      }, slideIntervalMs);
    }

    function goToSlide(index, userTriggered) {
      var total = slides.length;
      currentIndex = ((index % total) + total) % total;
      updateSlidesUI(Boolean(userTriggered));
      if (userTriggered) {
        startAutoSlide();
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(currentIndex - 1, true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(currentIndex + 1, true);
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var idx = parseInt(dot.getAttribute('data-slide-index') || '0', 10);
        goToSlide(idx, true);
      });
    });

    carousel.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goToSlide(currentIndex - 1, true);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToSlide(currentIndex + 1, true);
      }
    });

    // Pointer/Touch swipe support
    var dragStartX = null;
    var dragDeltaX = 0;

    viewport.addEventListener('pointerdown', function (event) {
      if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') {
        return;
      }
      dragStartX = event.clientX;
      dragDeltaX = 0;
    });

    viewport.addEventListener('pointermove', function (event) {
      if (dragStartX === null) return;
      dragDeltaX = event.clientX - dragStartX;
    });

    function finishDrag() {
      if (dragStartX === null) return;
      var threshold = 42;
      if (dragDeltaX <= -threshold) {
        goToSlide(currentIndex + 1, true);
      } else if (dragDeltaX >= threshold) {
        goToSlide(currentIndex - 1, true);
      }
      dragStartX = null;
      dragDeltaX = 0;
    }

    viewport.addEventListener('pointerup', finishDrag);
    viewport.addEventListener('pointercancel', finishDrag);

    updateSlidesUI(false);
    startAutoSlide();

    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', function () {
        if (prefersReducedMotion()) {
          document.documentElement.classList.remove('js-anim');
          stopAutoSlide();
          revealAllImmediately();
        } else {
          document.documentElement.classList.add('js-anim');
          startAutoSlide();
        }
      });
    }
  }

  /* ========================================================================
     8. Copy Email & Copy LinkedIn Buttons
     ======================================================================== */
  var copyStatus = document.getElementById('copyStatus');
  var copyButtons = document.querySelectorAll('.copy-btn[data-copy]');

  function fallbackCopyText(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopyText(text) ? Promise.resolve() : Promise.reject();
      });
    }
    return fallbackCopyText(text) ? Promise.resolve() : Promise.reject();
  }

  copyButtons.forEach(function (btn) {
    var resetTimer = null;
    btn.addEventListener('click', function () {
      var textToCopy = btn.getAttribute('data-copy') || '';
      var defaultLabel = btn.getAttribute('data-default-label') || 'Copy';
      var copiedLabel = btn.getAttribute('data-copied-label') || 'Copied!';

      copyToClipboard(textToCopy)
        .then(function () {
          btn.textContent = copiedLabel;
          btn.classList.add('is-copied');
          if (copyStatus) {
            copyStatus.textContent = copiedLabel + ' ' + textToCopy;
          }
          if (resetTimer) window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(function () {
            btn.textContent = defaultLabel;
            btn.classList.remove('is-copied');
          }, 2200);
        })
        .catch(function () {
          if (copyStatus) {
            copyStatus.textContent = 'Copy unavailable; please copy manually: ' + textToCopy;
          }
        });
    });
  });

  /* ========================================================================
     9. Certificate Viewer Modal (certificates stay hidden until clicked)
     ======================================================================== */
  var certModal = document.getElementById('certificateModal');
  var certModalTitle = document.getElementById('certModalTitle');
  var certModalImg = document.getElementById('certModalImg');
  var certModalLoader = document.getElementById('certModalLoader');
  var certModalClose = document.getElementById('certModalClose');
  var certTriggerButtons = document.querySelectorAll('[data-cert-src]');
  var lastFocusedTrigger = null;

  function openCertificateModal(src, title, alt, triggerEl) {
    if (!certModal || !certModalImg || !certModalTitle) return;
    lastFocusedTrigger = triggerEl || document.activeElement;

    certModalTitle.textContent = title || 'Certificate';
    certModalImg.hidden = true;
    certModalImg.removeAttribute('src');
    certModalImg.alt = alt || title || 'Certificate';

    if (certModalLoader) {
      certModalLoader.textContent = 'Loading certificate…';
      certModalLoader.hidden = false;
    }

    certModal.hidden = false;
    document.body.classList.add('modal-open');

    certModalImg.onload = function () {
      if (certModalLoader) certModalLoader.hidden = true;
      certModalImg.hidden = false;
    };

    certModalImg.onerror = function () {
      if (certModalLoader) {
        certModalLoader.textContent = 'Unable to load certificate image.';
        certModalLoader.hidden = false;
      }
      certModalImg.hidden = true;
    };

    certModalImg.src = src;

    if (certModalImg.complete && certModalImg.naturalWidth > 0) {
      if (certModalLoader) certModalLoader.hidden = true;
      certModalImg.hidden = false;
    }

    if (certModalClose) {
      certModalClose.focus();
    }
  }

  function closeCertificateModal() {
    if (!certModal || certModal.hidden) return;
    certModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (certModalImg) {
      certModalImg.onload = null;
      certModalImg.onerror = null;
      certModalImg.hidden = true;
      certModalImg.removeAttribute('src');
    }
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
    lastFocusedTrigger = null;
  }

  if (certModal && certTriggerButtons.length > 0) {
    document.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-cert-src]');
      if (btn) {
        var src = btn.getAttribute('data-cert-src') || '';
        var title = btn.getAttribute('data-cert-title') || 'Certificate';
        var alt = btn.getAttribute('data-cert-alt') || title;
        if (src) {
          openCertificateModal(src, title, alt, btn);
        }
        return;
      }

      if (!certModal.hidden && event.target.closest('[data-cert-close]')) {
        closeCertificateModal();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (certModal.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeCertificateModal();
      } else if (event.key === 'Tab' && certModalClose) {
        event.preventDefault();
        certModalClose.focus();
      }
    });
  }

  /* ========================================================================
     10. Design Works Notice Modal
     ======================================================================== */
  var designBtn = document.getElementById('designWorksBtn');
  var designModal = document.getElementById('designNoticeModal');
  var designCloseBtn = document.getElementById('designNoticeClose');
  var lastFocusedDesignTrigger = null;

  function openDesignNotice() {
    if (!designModal) return;
    lastFocusedDesignTrigger = designBtn || document.activeElement;
    designModal.hidden = false;
    document.body.classList.add('modal-open');
    if (designCloseBtn) {
      designCloseBtn.focus();
    }
  }

  function closeDesignNotice() {
    if (!designModal || designModal.hidden) return;
    designModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedDesignTrigger && typeof lastFocusedDesignTrigger.focus === 'function') {
      lastFocusedDesignTrigger.focus();
    }
    lastFocusedDesignTrigger = null;
  }

  if (designBtn && designModal) {
    designBtn.addEventListener('click', openDesignNotice);

    designModal.querySelectorAll('[data-notice-close]').forEach(function (closer) {
      closer.addEventListener('click', closeDesignNotice);
    });

    document.addEventListener('keydown', function (event) {
      if (designModal.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDesignNotice();
      } else if (event.key === 'Tab') {
        var focusables = Array.prototype.slice.call(
          designModal.querySelectorAll('button, [href]')
        );
        if (!focusables.length) return;
        var currentIdx = focusables.indexOf(document.activeElement);
        event.preventDefault();
        var nextIdx = event.shiftKey
          ? (currentIdx <= 0 ? focusables.length - 1 : currentIdx - 1)
          : (currentIdx + 1) % focusables.length;
        focusables[nextIdx].focus();
      }
    });
  }
})();
