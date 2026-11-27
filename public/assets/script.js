const legacySection = { features: 'features', solutions: 'solutions', pricing: 'pricing', contact: 'contact' };
const legacyPage = location.pathname.split('/').pop().replace('.html', '');
if (legacySection[legacyPage]) {
  const query = location.search || '';
  const singlePage = location.pathname.endsWith('.html') ? 'index.html' : '/';
  location.replace(`${singlePage}${query}#${legacySection[legacyPage]}`);
}

const menuButton = document.querySelector('.menu-button');
const mobileMenu = document.querySelector('.mobile-menu');

if (menuButton && mobileMenu) {
  menuButton.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));
}

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: .1 })
  : null;

document.querySelectorAll('.reveal').forEach(element => revealObserver ? revealObserver.observe(element) : element.classList.add('visible'));
document.querySelectorAll('[data-year]').forEach(element => { element.textContent = new Date().getFullYear(); });

const heroChatDemo = document.querySelector('.home-visual .chat-demo');
if (heroChatDemo) {
  const assetReference = document.querySelector('link[rel="icon"]')?.href || location.href;
  const heroVideo = document.createElement('video');
  heroVideo.className = 'hero-night-video';
  heroVideo.src = new URL('nexum-ai-night-support.mp4?v=657bf9ab', assetReference).href;
  heroVideo.poster = new URL('campaign-always-on.jpeg', assetReference).href;
  heroVideo.autoplay = true;
  heroVideo.muted = true;
  heroVideo.loop = true;
  heroVideo.playsInline = true;
  heroVideo.preload = 'metadata';
  heroVideo.setAttribute('aria-label', 'Nexum AI replying to customers while the business owner rests');
  const heroVideoFrame = document.createElement('div');
  heroVideoFrame.className = 'hero-video-frame';
  heroVideoFrame.append(heroVideo);
  heroChatDemo.replaceWith(heroVideoFrame);
  heroVideo.play().catch(() => {});
}

const chatDemo = document.querySelector('.chat-demo');
if (chatDemo) {
  const chatBody = chatDemo.querySelector('.chat-body');
  const conversations = {
    support: ['I need help choosing the right service.', 'I can explain the options, answer common questions, and route you to the right specialist.'],
    leads: ['Can you help me find the best package?', 'Yes. I can ask a few focused questions, recommend a starting point, and send the details to the sales team.'],
    bookings: ['I would like to arrange a consultation.', 'I can collect your preferred time and details, then guide you to the booking step.']
  };
  chatDemo.querySelectorAll('[data-chat-action]').forEach(control => control.addEventListener('click', () => {
    const conversation = conversations[control.dataset.chatAction];
    if (!conversation) return;
    chatDemo.querySelectorAll('[data-chat-action]').forEach(button => button.classList.toggle('active', button === control));
    chatBody.classList.remove('is-switching');
    void chatBody.offsetWidth;
    chatBody.innerHTML = `<div class="bubble">Hi! What would you like help with today?</div><div class="bubble user">${conversation[0]}</div><div class="bubble">${conversation[1]}</div>`;
    chatBody.classList.add('is-switching');
  }));
  const chatControls = [...chatDemo.querySelectorAll('[data-chat-action]')];
  let chatCycle;
  const startChatCycle = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearInterval(chatCycle);
    chatCycle = setInterval(() => {
      const current = Math.max(0, chatControls.findIndex(control => control.classList.contains('active')));
      chatControls[(current + 1) % chatControls.length]?.click();
    }, 2800);
  };
  chatDemo.addEventListener('mouseenter', () => clearInterval(chatCycle));
  chatDemo.addEventListener('mouseleave', startChatCycle);
  chatDemo.addEventListener('focusin', () => clearInterval(chatCycle));
  chatDemo.addEventListener('focusout', startChatCycle);
  startChatCycle();
}

const motionStage = document.querySelector('.motion-stage');
if (motionStage) {
  const scenes = [...motionStage.querySelectorAll('.motion-scene')];
  let currentScene = 0;
  let sceneTimer;
  const showScene = index => {
    currentScene = index;
    scenes.forEach((scene, sceneIndex) => scene.classList.toggle('is-active', sceneIndex === index));
  };
  const startScenes = () => {
    clearInterval(sceneTimer);
    sceneTimer = setInterval(() => showScene((currentScene + 1) % scenes.length), 5000);
  };
  showScene(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const stageObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.isIntersecting ? startScenes() : clearInterval(sceneTimer));
    }, { threshold: .08 });
    stageObserver.observe(motionStage);
  }
}

const nightStage = document.querySelector('.night-stage');
if (nightStage && !document.querySelector('.hero-night-video')) {
  const posterImage = nightStage.querySelector(':scope > img');
  if (posterImage) {
    const video = document.createElement('video');
    video.className = 'night-video';
    video.src = new URL('nexum-ai-night-support.mp4?v=657bf9ab', posterImage.src).href;
    video.poster = posterImage.src;
    video.autoplay = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', 'Nexum AI responding to customers while the business owner rests');
    posterImage.replaceWith(video);
    video.play().catch(() => {});
  }
}

const contactForm = document.querySelector('[data-contact-form]');
const planSelect = contactForm?.querySelector('#plan');
const selectPlan = plan => {
  if (planSelect && [...planSelect.options].some(option => option.value === plan)) planSelect.value = plan;
};

const requestedPlan = new URLSearchParams(location.search).get('plan');
if (requestedPlan) selectPlan(requestedPlan);

document.querySelectorAll('[data-plan-choice]').forEach(control => control.addEventListener('click', () => selectPlan(control.dataset.planChoice)));

const quiz = document.querySelector('[data-pricing-quiz]');
if (quiz) {
  const steps = [...quiz.querySelectorAll('.quiz-step')];
  const result = quiz.querySelector('.quiz-result');
  const progress = quiz.querySelector('.quiz-progress i');
  const selections = {};
  let current = 0;

  const showStep = index => {
    current = index;
    steps.forEach((step, stepIndex) => { step.hidden = stepIndex !== index; });
    result.hidden = true;
    progress.style.width = `${(index + 1) / steps.length * 100}%`;
  };

  const showResult = () => {
    const total = Object.values(selections).reduce((sum, score) => sum + score, 0);
    const plan = total <= 4
      ? { name: 'Starter', price: 'PKR 150,000', copy: 'A focused chatbot for essential questions, branded responses, and a clear customer journey.' }
      : total <= 7
        ? { name: 'Growth', price: 'PKR 300,000', copy: 'A richer lead and support experience with multiple flows, qualification, and business-tool connections.' }
        : { name: 'Custom', price: 'PKR 600,000+', copy: 'A tailored solution for complex journeys, advanced integrations, multiple audiences, or larger knowledge sets.' };

    steps.forEach(step => { step.hidden = true; });
    result.hidden = false;
    progress.style.width = '100%';
    result.querySelector('[data-result-name]').textContent = `${plan.name} is your best starting point`;
    result.querySelector('[data-result-price]').textContent = plan.price;
    result.querySelector('[data-result-copy]').textContent = plan.copy;
    const resultLink = result.querySelector('[data-result-link]');
    resultLink.href = '#contact';
    resultLink.dataset.planChoice = plan.name;
    resultLink.onclick = () => selectPlan(plan.name);
  };

  steps.forEach((step, index) => {
    step.querySelectorAll('.option').forEach(option => option.addEventListener('click', () => {
      step.querySelectorAll('.option').forEach(item => item.classList.remove('selected'));
      option.classList.add('selected');
      selections[step.dataset.question] = Number(option.dataset.score);
      setTimeout(() => index < steps.length - 1 ? showStep(index + 1) : showResult(), 160);
    }));
    step.querySelector('.quiz-back')?.addEventListener('click', () => showStep(Math.max(0, index - 1)));
  });

  quiz.querySelector('[data-restart]')?.addEventListener('click', () => {
    Object.keys(selections).forEach(key => delete selections[key]);
    quiz.querySelectorAll('.option').forEach(option => option.classList.remove('selected'));
    showStep(0);
  });
}

if (contactForm) {
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const subject = encodeURIComponent(`Nexum AI inquiry — ${data.get('plan') || 'New project'}`);
    const body = encodeURIComponent(`Name: ${data.get('name')}\nCompany: ${data.get('company')}\nEmail: ${data.get('email')}\nPlan: ${data.get('plan')}\n\nProject details:\n${data.get('message')}`);
    contactForm.querySelector('.form-status').textContent = 'Opening your email app with the inquiry details…';
    location.href = `mailto:info@nexumglobal.solutions?subject=${subject}&body=${body}`;
  });
}

const backToTop = document.querySelector('[data-back-to-top]');
if (backToTop) {
  const updateBackToTop = () => backToTop.classList.toggle('visible', window.scrollY > 420);
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  updateBackToTop();
}

const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const navSections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window && navSections.length) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  navSections.forEach(section => navObserver.observe(section));
}
