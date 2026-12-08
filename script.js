(() => {
  const STORAGE_KEY = 'yerli_teknoloji_discovered_v1';
  const TOTAL_EXHIBITS = 10;

  function loadDiscovered() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function saveDiscovered(set) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
    } catch {
      // Storage unavailable (private browsing); fail silently.
    }
  }

  function launchConfetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const palette = ['#f59e0b', '#06b6d4', '#10b981', '#f43f5e', '#3b82f6', '#fbbf24'];
    const count = 72;

    for (let i = 0; i < count; i++) {
      const piece = document.createElement('i');
      piece.className = 'confetti';
      const w = 7 + Math.round(Math.random() * 5);
      const h = 10 + Math.round(Math.random() * 6);
      const dx = Math.round(Math.random() * 220 - 110);
      const rot = Math.round(420 + Math.random() * 520);
      const delay = (Math.random() * 0.45).toFixed(2);
      piece.style.cssText =
        `left:${(Math.random() * 100).toFixed(1)}%;` +
        `width:${w}px;height:${h}px;` +
        `background:${palette[i % palette.length]};` +
        `--dx:${dx}px;--rot:${rot}deg;animation-delay:${delay}s`;
      document.body.appendChild(piece);
      window.setTimeout(() => piece.remove(), 2900);
    }
  }

  // Hub Page: Discovery Progress & Badges
  const hubProgressFill = document.querySelector('#progress-fill');
  const hubProgressText = document.querySelector('#progress-count');
  const exhibitCards = document.querySelectorAll('[data-exhibit-card]');

  if (exhibitCards.length > 0) {
    const discovered = loadDiscovered();
    let doneCount = 0;

    exhibitCards.forEach((card) => {
      const slug = card.dataset.exhibitCard;
      const badge = card.querySelector('.exhibit-card-done');
      if (discovered.has(slug)) {
        doneCount += 1;
        if (badge) badge.hidden = false;
      }
    });

    if (hubProgressFill) {
      hubProgressFill.style.width = `${Math.round((doneCount / TOTAL_EXHIBITS) * 100)}%`;
    }
    if (hubProgressText) {
      hubProgressText.textContent =
        doneCount === TOTAL_EXHIBITS
          ? `${doneCount} / ${TOTAL_EXHIBITS} Tamamlandı 🏆`
          : `${doneCount} / ${TOTAL_EXHIBITS} Keşfedildi`;
    }
  }

  // Exhibit Page: Interactive Mini-Quiz
  const quiz = document.querySelector('#quiz');
  if (!quiz) return;

  const feedback = document.querySelector('#feedback');
  const resetBtn = document.querySelector('#reset');
  const discoveredPill = document.querySelector('#discovered-pill');
  const buttons = [...quiz.querySelectorAll('[data-answer]')];
  const exhibitSlug = document.body.dataset.theme;

  function showDiscoveredPill() {
    if (discoveredPill) {
      discoveredPill.hidden = false;
    }
  }

  // Reflect previously solved state softly in the header pill
  if (exhibitSlug && loadDiscovered().has(exhibitSlug)) {
    showDiscoveredPill();
  }

  function resetQuiz() {
    buttons.forEach((btn) => {
      btn.classList.remove('right', 'wrong', 'shake');
      btn.disabled = false;
      btn.setAttribute('aria-pressed', 'false');
    });
    if (feedback) {
      feedback.hidden = true;
      feedback.className = 'feedback';
      feedback.textContent = '';
    }
    if (resetBtn) {
      resetBtn.hidden = true;
    }
    document.querySelectorAll('.confetti').forEach((el) => el.remove());
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetQuiz);
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((other) => {
        other.classList.remove('right', 'wrong', 'shake');
        other.setAttribute('aria-pressed', 'false');
      });

      btn.setAttribute('aria-pressed', 'true');
      if (feedback) feedback.hidden = false;

      if (btn.dataset.answer === quiz.dataset.correct) {
        btn.classList.add('right');
        if (feedback) {
          feedback.className = 'feedback right';
          feedback.textContent = `🎉 Tebrikler! ${quiz.dataset.success}`;
        }
        buttons.forEach((other) => {
          other.disabled = true;
        });
        if (resetBtn) resetBtn.hidden = false;

        if (exhibitSlug) {
          const discovered = loadDiscovered();
          discovered.add(exhibitSlug);
          saveDiscovered(discovered);
          showDiscoveredPill();
        }

        if (navigator.vibrate) {
          navigator.vibrate([30, 40, 30]);
        }
        launchConfetti();
      } else {
        // Trigger reflow so repeated wrong taps still shake smoothly
        void btn.offsetWidth;
        btn.classList.add('wrong', 'shake');
        if (feedback) {
          feedback.className = 'feedback wrong';
          feedback.textContent = `🤔 Bir daha düşün! İpucu: ${quiz.dataset.hint} Tekrar dene!`;
        }
        if (navigator.vibrate) {
          navigator.vibrate(45);
        }
      }
    });
  });
})();
