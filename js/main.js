'use strict';

(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');

  if (!navbar || !toggle || !menu) return;

  const closeMenu = () => {
    menu.classList.remove('open');
    toggle.classList.remove('active');
    document.body.style.overflow = '';
  };

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });

  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.classList.toggle('active', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 980) closeMenu();
  });
})();

(function initScrollAnimations() {
  const items = document.querySelectorAll('[data-aos]');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const delay = Number(entry.target.dataset.delay || 0);
      window.setTimeout(() => {
        entry.target.classList.add('in-view');
      }, delay);

      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.18,
    rootMargin: '0px 0px -40px 0px'
  });

  items.forEach((item) => observer.observe(item));
})();

(function initFaq() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach((item) => {
    const button = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    button.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      items.forEach((otherItem) => {
        otherItem.classList.remove('open');
        const otherAnswer = otherItem.querySelector('.faq-answer');
        if (otherAnswer) otherAnswer.style.maxHeight = '';
      });

      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
})();

(function initTestimonials() {
  const track = document.getElementById('testimonialsTrack');
  const dotsWrap = document.getElementById('testimonialsDots');
  if (!track || !dotsWrap) return;

  const cards = Array.from(track.querySelectorAll('.testimonial-card'));
  if (!cards.length) return;

  const dots = cards.map((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Отзив ' + (index + 1));
    dot.addEventListener('click', () => scrollToCard(index));
    dotsWrap.appendChild(dot);
    return dot;
  });

  const updateDots = () => {
    const index = Math.round(track.scrollLeft / (cards[0].offsetWidth + 16));
    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle('active', dotIndex === index);
    });
  };

  const scrollToCard = (index) => {
    const left = index * (cards[0].offsetWidth + 16);
    track.scrollTo({ left, behavior: 'smooth' });
  };

  track.addEventListener('scroll', updateDots, { passive: true });
  updateDots();
})();

(function initContactForm() {
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form || !success) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = form.querySelector('#name');
    const phone = form.querySelector('#phone');
    const message = form.querySelector('#message');

    if (!name.value.trim() || !phone.value.trim() || !message.value.trim()) {
      [name, phone, message].forEach((field) => {
        if (!field.value.trim()) {
          field.style.borderColor = 'var(--danger)';
          field.addEventListener('input', () => {
            field.style.borderColor = '';
          }, { once: true });
        }
      });
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    const original = button.innerHTML;

    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Изпращане...';

    window.setTimeout(() => {
      form.reset();
      button.disabled = false;
      button.innerHTML = original;
      success.classList.add('show');

      window.setTimeout(() => {
        success.classList.remove('show');
      }, 3200);
    }, 900);
  });
})();

(function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      const offset = 84;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

(function initIckataQuiz() {
  const quiz = document.getElementById('ickataQuiz');
  if (!quiz) return;

  const quizModal = document.getElementById('quizModal');
  const quizDialog = quizModal ? quizModal.querySelector('.quiz-modal-dialog') : null;
  const quizModalBody = quizModal ? quizModal.querySelector('.quiz-modal-body') : null;
  const openQuizBtn = document.getElementById('openQuizBtn');
  const closeQuizBtn = document.getElementById('closeQuizBtn');
  const totalSteps = 8;
  const stepEls = Array.from(quiz.querySelectorAll('.quiz-step'));
  const nextBtn = document.getElementById('quizNextBtn');
  const backBtn = document.getElementById('quizBackBtn');
  const progressFill = document.getElementById('quizProgressFill');
  const progressPercent = document.getElementById('quizProgressPercent');
  const currentStepLabel = document.getElementById('quizCurrentStep');
  const totalStepsLabel = document.getElementById('quizTotalSteps');
  const resultSummary = document.getElementById('quizSummary');
  const visibleResult = document.getElementById('quizVisibleResult');
  const majorResult = document.getElementById('quizMajorResult');
  const highlight = document.getElementById('quizHighlight');
  const service = document.getElementById('quizService');
  const leadForm = document.getElementById('quizLeadForm');
  const leadSuccess = document.getElementById('quizLeadSuccess');
  const ranges = Array.from(quiz.querySelectorAll('.quiz-range'));

  const state = {
    step: 0,
    answers: {
      goal: '',
      gender: '',
      age: 28,
      height: 178,
      weight: 82,
      activity: '',
      nutrition: '',
      commitment: ''
    }
  };

  if (quizModal && quizModal.parentElement !== document.body) {
    document.body.appendChild(quizModal);
  }

  const dictionaries = {
    goal: {
      loss: 'редукция на мазнини',
      muscle: 'качване на мускулна маса',
      cut: 'изчистване и релеф',
      tone: 'по-добра форма и тонус'
    },
    activity: {
      none: 'без текущ тренировъчен навик',
      low: 'с лек тренировъчен ритъм',
      mid: 'с добра тренировъчна база',
      high: 'с много активен режим'
    },
    nutrition: {
      poor: 'неподредено хранене',
      average: 'средно подредено хранене',
      good: 'добре структурирано хранене'
    },
    commitment: {
      low: 'по-леко темпо',
      medium: 'стабилна ангажираност',
      high: 'силна ангажираност'
    }
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateRangeVisual(input) {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const value = Number(input.value);
    const percent = ((value - min) / (max - min)) * 100;
    input.style.setProperty('--range-progress', percent + '%');
  }

  function updateValueDisplays() {
    const ageValue = document.getElementById('ageValue');
    const heightValue = document.getElementById('heightValue');
    const weightValue = document.getElementById('weightValue');

    if (ageValue) ageValue.textContent = String(state.answers.age);
    if (heightValue) heightValue.textContent = String(state.answers.height);
    if (weightValue) weightValue.textContent = String(state.answers.weight);
  }

  function selectChoice(field, value) {
    state.answers[field] = value;

    quiz.querySelectorAll('[data-field="' + field + '"].quiz-option-card').forEach((button) => {
      button.classList.toggle('is-selected', button.dataset.value === value);
    });
  }

  function stepIsComplete(stepIndex) {
    switch (stepIndex) {
      case 0:
        return Boolean(state.answers.goal);
      case 1:
        return Boolean(state.answers.gender);
      case 2:
      case 3:
      case 4:
        return true;
      case 5:
        return Boolean(state.answers.activity);
      case 6:
        return Boolean(state.answers.nutrition);
      case 7:
        return Boolean(state.answers.commitment);
      default:
        return true;
    }
  }

  function updateProgress() {
    const displayStep = clamp(state.step + 1, 1, totalSteps);
    const percent = Math.round((displayStep / totalSteps) * 100);

    currentStepLabel.textContent = String(displayStep);
    totalStepsLabel.textContent = String(totalSteps);
    progressPercent.textContent = percent + '%';
    progressFill.style.width = percent + '%';

    const inSpecialScreen = state.step >= totalSteps;
    backBtn.disabled = state.step === 0 || state.step === totalSteps;
    nextBtn.disabled = inSpecialScreen ? true : !stepIsComplete(state.step);
    nextBtn.innerHTML = state.step === totalSteps - 1
      ? 'Виж анализа <i class="fas fa-arrow-right"></i>'
      : 'Напред <i class="fas fa-arrow-right"></i>';

    quiz.classList.toggle('is-result', state.step === totalSteps + 1);
  }

  function showStep(stepIndex) {
    state.step = stepIndex;
    quiz.dataset.step = String(stepIndex);

    stepEls.forEach((stepEl) => {
      stepEl.classList.toggle('is-active', Number(stepEl.dataset.step) === stepIndex);
    });

    updateProgress();

    if (quizModalBody) {
      quizModalBody.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function getTimelineForGoal(goal, bodyTypeModifier, habitModifier) {
    const presets = {
      loss: { visible: [4, 7], major: [12, 20] },
      muscle: { visible: [6, 10], major: [20, 32] },
      cut: { visible: [5, 8], major: [14, 24] },
      tone: { visible: [4, 8], major: [12, 20] }
    };

    const preset = presets[goal] || presets.tone;
    const visibleStart = clamp(preset.visible[0] + bodyTypeModifier + habitModifier, 3, 14);
    const visibleEnd = clamp(preset.visible[1] + bodyTypeModifier + habitModifier, visibleStart + 1, 18);
    const majorStart = clamp(preset.major[0] + bodyTypeModifier + habitModifier, visibleEnd + 4, 28);
    const majorEnd = clamp(preset.major[1] + bodyTypeModifier + habitModifier, majorStart + 2, 40);

    return {
      visible: visibleStart + '-' + visibleEnd + ' седмици',
      major: majorStart + '-' + majorEnd + ' седмици'
    };
  }

  function getRecommendation(goal, activity, nutrition, commitment) {
    if (commitment === 'high' && (goal === 'loss' || goal === 'cut') && nutrition !== 'good') {
      return 'Комбиниран план';
    }

    if (goal === 'muscle' && commitment !== 'low') {
      return activity === 'none' ? 'Персонални тренировки' : 'Комбиниран план';
    }

    if ((goal === 'loss' || goal === 'cut') && nutrition === 'poor') {
      return 'Хранителен режим';
    }

    if (activity === 'none' || activity === 'low') {
      return 'Онлайн коучинг';
    }

    return 'Комбиниран план';
  }

  function buildResult() {
    const answers = state.answers;
    const heightMeters = answers.height / 100;
    const bmi = answers.weight / (heightMeters * heightMeters);
    const bmiRounded = Math.round(bmi * 10) / 10;

    const activityScore = { none: -2, low: -1, mid: 1, high: 2 }[answers.activity] || 0;
    const nutritionScore = { poor: -2, average: 0, good: 2 }[answers.nutrition] || 0;
    const commitmentScore = { low: -2, medium: 0, high: 2 }[answers.commitment] || 0;
    const goalScore = { loss: 1, cut: 0, tone: 1, muscle: -1 }[answers.goal] || 0;

    let bodyTypeModifier = 0;
    if ((answers.goal === 'loss' || answers.goal === 'cut') && bmi >= 28) bodyTypeModifier -= 1;
    if (answers.goal === 'muscle' && bmi < 22) bodyTypeModifier += 1;
    if (answers.age >= 38) bodyTypeModifier += 1;
    if (answers.age <= 24 && answers.goal !== 'muscle') bodyTypeModifier -= 1;

    const habitModifier = -(activityScore + nutritionScore + commitmentScore + goalScore);
    const timelines = getTimelineForGoal(answers.goal, bodyTypeModifier, habitModifier);
    const recommendedService = getRecommendation(answers.goal, answers.activity, answers.nutrition, answers.commitment);

    const summaryText = 'Фокусът ти е върху ' + (dictionaries.goal[answers.goal] || 'по-добра форма') +
      ', в момента си ' + (dictionaries.activity[answers.activity] || 'с умерена активност') +
      ' и си с ' + (dictionaries.nutrition[answers.nutrition] || 'средно хранене') +
      '. При BMI около ' + bmiRounded + ' и ' + (dictionaries.commitment[answers.commitment] || 'стабилна ангажираност') +
      ' най-добрият подход е да се работи подредено и без резки обещания.';

    let highlightText = 'С ясно проследяване, корекции в храненето и правилно дозирани тренировки можеш да скъсиш периода до първите видими промени и да задържиш резултата по-устойчиво.';

    if (answers.goal === 'muscle') {
      highlightText = 'С ICKATA ще следваш по-структуриран тренировъчен и хранителен план, което е ключово при качването на качествена мускулна маса без излишно лутане.';
    } else if (answers.goal === 'loss' || answers.goal === 'cut') {
      highlightText = 'С ICKATA можеш да ускориш прогреса чрез по-добър контрол върху калориите, постоянство в тренировките и навременни корекции според реалния ти отговор.';
    } else if (answers.commitment === 'high') {
      highlightText = 'Високата ти готовност за ангажиране е силен плюс. С ICKATA тя може да се превърне в реален, измерим прогрес, вместо в кратък старт без посока.';
    }

    resultSummary.textContent = summaryText;
    visibleResult.textContent = timelines.visible;
    majorResult.textContent = timelines.major;
    highlight.textContent = highlightText;
    service.textContent = recommendedService;
  }

  function goNext() {
    if (!stepIsComplete(state.step)) return;

    if (state.step === totalSteps - 1) {
      showStep(totalSteps);
      window.setTimeout(() => {
        buildResult();
        showStep(totalSteps + 1);
      }, 1650);
      return;
    }

    showStep(state.step + 1);
  }

  function goBack() {
    if (state.step <= 0 || state.step >= totalSteps) return;
    showStep(state.step - 1);
  }

  function openQuiz() {
    if (!quizModal) return;
    quizModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('quiz-modal-open');
    document.documentElement.classList.add('quiz-modal-open');
    if (quizModalBody) {
      quizModalBody.scrollTop = 0;
    }
    quizModal.scrollTop = 0;
  }

  function closeQuiz() {
    if (!quizModal) return;
    quizModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('quiz-modal-open');
    document.documentElement.classList.remove('quiz-modal-open');
  }

  quiz.querySelectorAll('.quiz-option-card[data-field]').forEach((button) => {
    button.addEventListener('click', () => {
      selectChoice(button.dataset.field, button.dataset.value);
      updateProgress();
    });
  });

  ranges.forEach((input) => {
    input.addEventListener('input', () => {
      const field = input.dataset.field;
      state.answers[field] = Number(input.value);
      updateRangeVisual(input);
      updateValueDisplays();
      updateProgress();
    });

    updateRangeVisual(input);
  });

  nextBtn.addEventListener('click', goNext);
  backBtn.addEventListener('click', goBack);

  if (openQuizBtn) {
    openQuizBtn.addEventListener('click', openQuiz);
  }

  if (closeQuizBtn) {
    closeQuizBtn.addEventListener('click', closeQuiz);
  }

  if (quizModal) {
    quizModal.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.dataset.quizClose === 'true') {
        closeQuiz();
      }
    });
  }

  if (leadForm && leadSuccess) {
    leadForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const requiredFields = Array.from(leadForm.querySelectorAll('input[required]'));
      const invalid = requiredFields.filter((field) => !field.value.trim());

      invalid.forEach((field) => {
        field.style.borderColor = 'var(--danger)';
        field.addEventListener('input', () => {
          field.style.borderColor = '';
        }, { once: true });
      });

      if (invalid.length) return;

      const submitButton = leadForm.querySelector('button[type="submit"]');
      const originalText = submitButton.textContent;
      submitButton.disabled = true;
      submitButton.textContent = 'Изпращаме...';

      window.setTimeout(() => {
        leadForm.reset();
        submitButton.disabled = false;
        submitButton.textContent = originalText;
        leadSuccess.classList.add('show');

        window.setTimeout(() => {
          leadSuccess.classList.remove('show');
        }, 3200);
      }, 950);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && quizModal && quizModal.getAttribute('aria-hidden') === 'false') {
      closeQuiz();
    }
  });

  updateValueDisplays();
  updateProgress();
})();

window.IckataQuiz = {
  init(containerId) {
    console.log('[ICKATA] Quiz ready for', containerId);
  }
};

window.IckataCalculator = {
  init(containerId) {
    console.log('[ICKATA] Calculator placeholder ready for', containerId);
  }
};

window.IckataSlider = {
  init(containerId) {
    console.log('[ICKATA] Before/after slider placeholder ready for', containerId);
  }
};

window.IckataChatbot = {
  init(apiEndpoint) {
    console.log('[ICKATA] AI chatbot placeholder ready for', apiEndpoint);
  }
};


(function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxClose = document.getElementById('lightboxClose');
  const images = document.querySelectorAll('.zoomable-image');

  if (!lightbox || !lightboxImage || !lightboxClose || !images.length) return;

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImage.src = '';
    lightboxImage.alt = '';
    document.body.style.overflow = '';
  };

  images.forEach((image) => {
    image.addEventListener('click', () => {
      lightboxImage.src = image.src;
      lightboxImage.alt = image.alt || '';
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });
})();
