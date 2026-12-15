(function () {
  'use strict';

  const COLOR_DATA = {
    turquoise: {
      label: 'Бирюзовый чехол',
      img: 'assets/%D0%B1%D0%B5%D1%80%D1%8E%D0%B7%D0%BE%D0%B2%D0%B0%D1%8F%20%D0%BA%D0%B0%D0%BC%D0%B5%D1%80%D0%B0.png',
      alt: 'Canon G7X Mark III в бирюзовом чехле'
    },
    pink: {
      label: 'Розовый чехол',
      img: 'assets/%D1%80%D0%BE%D0%B7%D0%BE%D0%B2%D0%B0%D1%8F%20%D0%BA%D0%B0%D0%BC%D0%B5%D1%80%D0%B0.png',
      alt: 'Canon G7X Mark III в розовом чехле'
    },
    'soft-pink': {
      label: 'Нежно-розовый чехол',
      img: 'assets/%D0%BD%D0%B5%D0%B6%D0%BD%D0%BE%20%D1%80%D0%BE%D0%B7%D0%BE%D0%B2%D0%B0%D1%8F%20%D0%BA%D0%B0%D0%BC%D0%B5%D1%80%D0%B0.png',
      alt: 'Canon G7X Mark III в нежно-розовом чехле'
    }
  };

  function initAmbientFrost() {
    const canvas = document.getElementById('ambientSnowCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let width = 0;
    let height = 0;
    let flakes = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeFlake(fromTop) {
      return {
        x: Math.random() * width,
        y: fromTop ? -6 : Math.random() * height,
        r: 0.8 + Math.random() * 1.0,
        vy: 0.22 + Math.random() * 0.4,
        vx: (Math.random() - 0.5) * 0.2,
        phase: Math.random() * Math.PI * 2
      };
    }

    resize();
    flakes = Array.from({ length: 16 }, () => makeFlake(false));
    window.addEventListener('resize', resize, { passive: true });

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.phase += 0.012;
        f.x += f.vx + Math.sin(f.phase) * 0.15;
        f.y += f.vy;

        if (f.y > height + 6) flakes[i] = makeFlake(true);
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(180, 188, 200, 0.34)';
        ctx.fill();
      }
      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    if (!btn || !drawer) return;

    const setOpen = (open) => {
      drawer.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    };

    btn.addEventListener('click', () => setOpen(drawer.hidden));
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768 && !drawer.hidden) {
        setOpen(false);
      }
    });
  }

  function initUI() {
    const heroImg = document.getElementById('heroCameraImage');
    const colorBtns = document.querySelectorAll('.color-dot-btn, .js-pick-color');
    const colorSelect = document.getElementById('colorSelect');

    const tariffCards = document.querySelectorAll('.tariff-card');
    const tariffSelect = document.getElementById('tariffSelect');
    const rentalDateInput = document.getElementById('rentalDate');
    const bookingForm = document.getElementById('bookingForm');
    const bookingFeedback = document.getElementById('bookingFeedback');

    if (rentalDateInput && !rentalDateInput.value) {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      rentalDateInput.value = `${y}-${m}-${d}`;
    }

    function setColor(key) {
      const item = COLOR_DATA[key] || COLOR_DATA.turquoise;
      if (heroImg) {
        heroImg.style.opacity = '0.35';
        window.setTimeout(() => {
          heroImg.src = item.img;
          heroImg.alt = item.alt;
          heroImg.style.opacity = '1';
        }, 120);
      }

      colorBtns.forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-color') === key);
      });

      if (colorSelect) colorSelect.value = item.label;
    }

    colorBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-color');
        if (key) setColor(key);
      });
    });

    colorSelect?.addEventListener('change', () => {
      const val = colorSelect.value;
      if (val.includes('Нежно-розовый')) {
        setColor('soft-pink');
      } else if (val.includes('Розовый')) {
        setColor('pink');
      } else {
        setColor('turquoise');
      }
    });

    function selectTariff(value) {
      if (tariffSelect) tariffSelect.value = value;
      tariffCards.forEach((card) => {
        const isMatch = card.getAttribute('data-tariff') === value;
        card.classList.toggle('is-selected', isMatch);
        const stateEl = card.querySelector('.tariff-state');
        if (stateEl) stateEl.textContent = isMatch ? 'Выбрано' : 'Выбрать';
      });
    }

    tariffCards.forEach((card) => {
      card.addEventListener('click', () => {
        const val = card.getAttribute('data-tariff');
        if (val) selectTariff(val);
      });
    });

    tariffSelect?.addEventListener('change', () => {
      selectTariff(tariffSelect.value);
    });

    bookingForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('clientName')?.value || '').trim() || 'Не указано';
      const contact = (document.getElementById('clientContact')?.value || '').trim() || 'Не указано';
      const date = rentalDateInput?.value || 'Не указана';
      const tariff = tariffSelect?.value || '12 часов — 300 000 сум';
      const color = colorSelect?.value || 'Бирюзовый чехол';

      const text = [
        'Здравствуйте, canonrent! Хочу забронировать Canon G7X Mark III:',
        `• Имя: ${name}`,
        `• Контакт: ${contact}`,
        `• Дата бронирования: ${date}`,
        `• Тариф: ${tariff}`,
        `• Цвет: ${color}`
      ].join('\n');

      if (bookingFeedback) {
        bookingFeedback.textContent = 'Переходим в Telegram t.me/canonrentuz...';
      }
      window.open(`https://t.me/canonrentuz?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initAmbientFrost();
    initMobileMenu();
    initUI();
  });
})();
