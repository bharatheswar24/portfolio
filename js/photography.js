/**
 * Bharath Eswar K — Photography Gallery & Lightbox
 * 4-5 preview tiles per row, slow downward auto-scroll, full uncropped lightbox
 */

(function () {
  'use strict';

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  var photoGrid = document.getElementById('photoGrid');
  var photoCards = photoGrid
    ? Array.prototype.slice.call(photoGrid.querySelectorAll('.photo-card[data-photo-index]'))
    : [];

  var lightbox = document.getElementById('photoLightbox');
  var lightboxTitle = document.getElementById('lightboxTitle');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxLoader = document.getElementById('lightboxLoader');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxBody = document.getElementById('lightboxBody');

  /* ========================================================================
     1. Slow Downward Auto-Scroll
     ======================================================================== */
  var hoverPaused = false;
  var manualCooldownUntil = 0;
  var bottomWaitUntil = 0;
  var rafId = null;
  var lastTime = null;
  var scrollPosFloat = window.scrollY || window.pageYOffset || 0;
  var scrollSpeedPxPerSec = 34;

  function isLightboxOpen() {
    return Boolean(lightbox && !lightbox.hidden);
  }

  function tickAutoScroll(now) {
    rafId = window.requestAnimationFrame(tickAutoScroll);

    if (lastTime === null) {
      lastTime = now;
      return;
    }

    var dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    if (
      hoverPaused ||
      prefersReducedMotion() ||
      isLightboxOpen() ||
      document.hidden ||
      now < manualCooldownUntil ||
      now < bottomWaitUntil
    ) {
      scrollPosFloat = window.scrollY || window.pageYOffset || 0;
      return;
    }

    var maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    if (maxScroll <= 0) return;

    scrollPosFloat += scrollSpeedPxPerSec * dt;

    if (scrollPosFloat >= maxScroll) {
      window.scrollTo({ top: maxScroll, behavior: 'instant' });
      bottomWaitUntil = now + 1800;
      scrollPosFloat = 0;
      window.setTimeout(function () {
        if (!isLightboxOpen() && !prefersReducedMotion()) {
          window.scrollTo({ top: 0, behavior: 'instant' });
          scrollPosFloat = 0;
        }
      }, 1600);
      return;
    }

    window.scrollTo({ top: scrollPosFloat, behavior: 'instant' });
  }

  function startAutoScrollLoop() {
    if (rafId !== null) return;
    lastTime = null;
    scrollPosFloat = window.scrollY || window.pageYOffset || 0;
    rafId = window.requestAnimationFrame(tickAutoScroll);
  }

  if (photoGrid) {
    photoGrid.addEventListener('mouseenter', function () {
      hoverPaused = true;
    });
    photoGrid.addEventListener('mouseleave', function () {
      hoverPaused = false;
      scrollPosFloat = window.scrollY || window.pageYOffset || 0;
    });
  }

  function handleUserScrollInput() {
    manualCooldownUntil = window.performance.now() + 2600;
    scrollPosFloat = window.scrollY || window.pageYOffset || 0;
  }

  window.addEventListener('wheel', handleUserScrollInput, { passive: true });
  window.addEventListener('touchstart', handleUserScrollInput, { passive: true });

  startAutoScrollLoop();

  /* ========================================================================
     2. Full-View Photo Lightbox Modal
     ======================================================================== */
  var currentPhotoIndex = 0;
  var lastFocusedCard = null;

  function renderLightboxPhoto(index) {
    if (!lightboxImg || !lightboxTitle || photoCards.length === 0) return;

    var total = photoCards.length;
    currentPhotoIndex = ((index % total) + total) % total;
    var card = photoCards[currentPhotoIndex];
    var thumbImg = card.querySelector('img');
    var src = card.getAttribute('data-full-src') || (thumbImg ? thumbImg.getAttribute('src') : '');
    var alt = thumbImg ? thumbImg.getAttribute('alt') : 'Photograph ' + (currentPhotoIndex + 1);

    lightboxTitle.textContent = 'Photo ' + (currentPhotoIndex + 1) + ' of ' + total;
    lightboxImg.hidden = true;
    lightboxImg.removeAttribute('src');
    lightboxImg.alt = alt || '';

    if (lightboxLoader) {
      lightboxLoader.textContent = 'Loading photo…';
      lightboxLoader.hidden = false;
    }

    lightboxImg.onload = function () {
      if (lightboxLoader) lightboxLoader.hidden = true;
      lightboxImg.hidden = false;
    };

    lightboxImg.onerror = function () {
      if (lightboxLoader) {
        lightboxLoader.textContent = 'Unable to load photo.';
        lightboxLoader.hidden = false;
      }
      lightboxImg.hidden = true;
    };

    lightboxImg.src = src;

    if (lightboxImg.complete && lightboxImg.naturalWidth > 0) {
      if (lightboxLoader) lightboxLoader.hidden = true;
      lightboxImg.hidden = false;
    }
  }

  function openLightbox(index, triggerCard) {
    if (!lightbox || photoCards.length === 0) return;
    lastFocusedCard = triggerCard || document.activeElement;
    lightbox.hidden = false;
    document.body.classList.add('modal-open');
    renderLightboxPhoto(index);
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('modal-open');
    if (lightboxImg) {
      lightboxImg.onload = null;
      lightboxImg.onerror = null;
      lightboxImg.hidden = true;
      lightboxImg.removeAttribute('src');
    }
    scrollPosFloat = window.scrollY || window.pageYOffset || 0;
    if (lastFocusedCard && typeof lastFocusedCard.focus === 'function') {
      lastFocusedCard.focus();
    }
    lastFocusedCard = null;
  }

  if (lightbox && photoCards.length > 0) {
    document.addEventListener('click', function (event) {
      var card = event.target.closest('.photo-card[data-photo-index]');
      if (card) {
        var idx = parseInt(card.getAttribute('data-photo-index') || '0', 10);
        openLightbox(idx, card);
        return;
      }

      if (!lightbox.hidden && event.target.closest('[data-lightbox-close]')) {
        closeLightbox();
      }
    });

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function () {
        renderLightboxPhoto(currentPhotoIndex - 1);
      });
    }

    if (lightboxNext) {
      lightboxNext.addEventListener('click', function () {
        renderLightboxPhoto(currentPhotoIndex + 1);
      });
    }

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        renderLightboxPhoto(currentPhotoIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        renderLightboxPhoto(currentPhotoIndex + 1);
      } else if (event.key === 'Tab') {
        var focusables = [lightboxPrev, lightboxNext, lightboxClose].filter(Boolean);
        if (!focusables.length) return;
        var currentIdx = focusables.indexOf(document.activeElement);
        event.preventDefault();
        var nextIdx = event.shiftKey
          ? (currentIdx <= 0 ? focusables.length - 1 : currentIdx - 1)
          : (currentIdx + 1) % focusables.length;
        focusables[nextIdx].focus();
      }
    });

    if (lightboxBody) {
      var swipeStartX = null;
      var swipeDeltaX = 0;

      lightboxBody.addEventListener('pointerdown', function (event) {
        if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') {
          return;
        }
        swipeStartX = event.clientX;
        swipeDeltaX = 0;
      });

      lightboxBody.addEventListener('pointermove', function (event) {
        if (swipeStartX === null) return;
        swipeDeltaX = event.clientX - swipeStartX;
      });

      function finishLightboxSwipe() {
        if (swipeStartX === null) return;
        if (swipeDeltaX <= -45) {
          renderLightboxPhoto(currentPhotoIndex + 1);
        } else if (swipeDeltaX >= 45) {
          renderLightboxPhoto(currentPhotoIndex - 1);
        }
        swipeStartX = null;
        swipeDeltaX = 0;
      }

      lightboxBody.addEventListener('pointerup', finishLightboxSwipe);
      lightboxBody.addEventListener('pointercancel', finishLightboxSwipe);
    }
  }
})();
