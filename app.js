const TOTAL_SLIDES = 11;
let currentSlide = 0;
let mouseX = 0, mouseY = 0, targetMouseX = 0, targetMouseY = 0;

// ============================================================================
// 1. PARALLAX CARTOON BACKGROUNDS & FLOATING MAGIC PARTICLES
// ============================================================================
const bgStack = document.getElementById('bg-stack');
const bgLayers = Array.from(document.querySelectorAll('.bg-layer'));

const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');
let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

window.addEventListener('mousemove', (e) => {
  targetMouseX = (e.clientX / width - 0.5) * 2;
  targetMouseY = (e.clientY / height - 0.5) * 2;
});

const motes = Array.from({ length: 48 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 1.8 + Math.random() * 4.2,
  vx: (Math.random() - 0.5) * 0.0005,
  vy: -0.00025 - Math.random() * 0.00055,
  hue: [48, 195, 330, 145, 280][Math.floor(Math.random() * 5)],
  alpha: 0.45 + Math.random() * 0.5
}));

let comets = [];
function spawnComet() {
  comets.push({
    x: Math.random() * width * 0.85,
    y: Math.random() * height * 0.3,
    vx: 10 + Math.random() * 6,
    vy: 4 + Math.random() * 3,
    life: 1.0
  });
}

function renderFX() {
  mouseX += (targetMouseX - mouseX) * 0.06;
  mouseY += (targetMouseY - mouseY) * 0.06;

  bgStack.style.transform = `translate3d(${-mouseX * 22}px, ${-mouseY * 16}px, 0)`;

  ctx.clearRect(0, 0, width, height);

  motes.forEach(m => {
    m.x += m.vx;
    m.y += m.vy;
    if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
    if (m.x < -0.05) m.x = 1.05;
    if (m.x > 1.05) m.x = -0.05;

    ctx.beginPath();
    ctx.arc(m.x * width - mouseX * 34, m.y * height - mouseY * 24, m.r, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${m.hue}, 95%, 72%, ${m.alpha})`;
    ctx.shadowColor = `hsla(${m.hue}, 95%, 65%, 0.9)`;
    ctx.shadowBlur = 10;
    ctx.fill();
  });

  if (currentSlide === 10 && Math.random() < 0.04) spawnComet();
  comets = comets.filter(cm => cm.life > 0);
  comets.forEach(cm => {
    cm.x += cm.vx;
    cm.y += cm.vy;
    cm.life -= 0.022;
    ctx.save();
    const grad = ctx.createLinearGradient(cm.x, cm.y, cm.x - cm.vx * 8, cm.y - cm.vy * 8);
    grad.addColorStop(0, `rgba(255, 245, 157, ${cm.life})`);
    grad.addColorStop(1, 'rgba(255, 245, 157, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cm.x, cm.y);
    ctx.lineTo(cm.x - cm.vx * 8, cm.y - cm.vy * 8);
    ctx.stroke();
    ctx.restore();
  });

  requestAnimationFrame(renderFX);
}
requestAnimationFrame(renderFX);

// ============================================================================
// 2. CLICK-TO-SPEAK CHARACTER QUOTES (BUBBLE PLACED ABOVE IMAGE — ZERO OVERLAP!)
// ============================================================================
document.querySelectorAll('.char-cutout[data-quotes]').forEach(slot => {
  const quotes = JSON.parse(slot.dataset.quotes);
  const charName = slot.dataset.name || 'Герой Земли Ууу';
  let qIndex = 0;

  const bubble = document.createElement('div');
  bubble.className = 'char-speech';
  slot.appendChild(bubble);

  const hint = document.createElement('div');
  hint.className = 'tap-hint';
  hint.textContent = '💬 Нажми на героя!';
  slot.appendChild(hint);

  slot.addEventListener('click', (e) => {
    e.stopPropagation();
    const text = quotes[qIndex % quotes.length];
    qIndex++;

    bubble.innerHTML = `<span class="char-speech-name">${charName}</span>${text}`;
    bubble.classList.add('open');

    gsap.fromTo(slot.querySelector('img'),
      { scale: 0.92, rotate: -3 },
      { scale: 1.06, rotate: 2, duration: 0.35, yoyo: true, repeat: 1, ease: 'elastic.out(1, 0.5)' }
    );

    clearTimeout(bubble._hideTimer);
    bubble._hideTimer = setTimeout(() => {
      bubble.classList.remove('open');
    }, 4600);
  });
});

// ============================================================================
// 3. WALKING GUNTER RUNNER (STEPPING FEET + BODY WADDLE + SLIDE TRICKS)
// ============================================================================
const gunterRunner = document.getElementById('gunter-runner');
const gunterWalker = document.getElementById('gunter-walker');
const gunterBubble = document.getElementById('gunter-runner-bubble');
let runnerXPercent = 12;
let runnerDir = 1;

const GUNTER_TRICKS = [
  'Венк! 🐧 1 565 вакансий проверено!',
  'Венк-венк! 🌀 Сальто на 360°!',
  'Квак! 💃 82% рынка за классикой!',
  'Венк! 🚀 В AI медиана 225 000 ₽!',
  'Венк-венк! ⭐ Нажми на героев выше!'
];

gsap.to(gunterWalker, {
  rotation: 7,
  y: -4,
  duration: 0.22,
  repeat: -1,
  yoyo: true,
  ease: 'sine.inOut'
});

setInterval(() => {
  runnerXPercent += runnerDir * 1.35;
  if (runnerXPercent > 84) {
    runnerDir = -1;
    gsap.set(gunterWalker, { scaleX: 1 });
  }
  if (runnerXPercent < 8) {
    runnerDir = 1;
    gsap.set(gunterWalker, { scaleX: -1 });
  }
  gsap.to(gunterRunner, { left: `${runnerXPercent}%`, duration: 0.22, ease: 'none' });
}, 220);

gsap.set(gunterWalker, { scaleX: -1 });

function triggerGunterSlideTrick(slideIndex) {
  gunterBubble.textContent = GUNTER_TRICKS[slideIndex % GUNTER_TRICKS.length];
  gunterBubble.classList.add('show');
  clearTimeout(gunterBubble._t);
  gunterBubble._t = setTimeout(() => gunterBubble.classList.remove('show'), 2500);

  gsap.killTweensOf(gunterWalker, 'y,scaleY,rotation');
  if (slideIndex % 3 === 0) {
    gsap.to(gunterWalker, { y: -44, duration: 0.34, yoyo: true, repeat: 1, ease: 'power2.out' });
  } else if (slideIndex % 3 === 1) {
    gsap.fromTo(gunterWalker, { rotation: 0 }, { rotation: 360 * runnerDir, duration: 0.58, ease: 'back.out(1.4)' });
  } else {
    gsap.to(gunterWalker, { y: -28, scaleY: 1.18, duration: 0.22, yoyo: true, repeat: 3, ease: 'sine.inOut' });
  }
}

gunterRunner.addEventListener('click', () => triggerGunterSlideTrick(currentSlide + 1));

// ============================================================================
// 4. SLIDE TRANSITIONS, 3D TILT, COUNTERS, BARS & TYPEWRITER
// ============================================================================
const slides = Array.from(document.querySelectorAll('.slide'));
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const dotsTrack = document.getElementById('dots-track');
const counterEl = document.getElementById('slide-counter');

slides.forEach((_, idx) => {
  const dot = document.createElement('button');
  dot.className = 'nav-dot' + (idx === 0 ? ' active' : '');
  dot.addEventListener('click', () => goToSlide(idx));
  dotsTrack.appendChild(dot);
});

document.querySelectorAll('.at-card, .at-card-light').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-3px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

function animateSlideWidgets(el) {
  el.querySelectorAll('[data-count]').forEach(cnt => {
    const target = parseFloat(cnt.dataset.count);
    const suffix = cnt.dataset.suffix || '';
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.15,
      ease: 'power3.out',
      onUpdate: () => {
        cnt.textContent = (Number.isInteger(target) ? Math.round(obj.v).toLocaleString('ru-RU') : obj.v.toFixed(1)) + suffix;
      }
    });
  });

  el.querySelectorAll('.bar-fill[data-width]').forEach(bar => {
    bar.style.width = '0%';
    setTimeout(() => { bar.style.width = bar.dataset.width; }, 110);
  });

  el.querySelectorAll('[data-typewriter]').forEach(tw => {
    const txt = tw.dataset.typewriter;
    tw.textContent = '';
    tw.classList.add('tw-cursor');
    let i = 0;
    clearInterval(tw._timer);
    tw._timer = setInterval(() => {
      tw.textContent += txt.charAt(i);
      i++;
      if (i >= txt.length) {
        clearInterval(tw._timer);
        setTimeout(() => tw.classList.remove('tw-cursor'), 1000);
      }
    }, 20);
  });
}

function goToSlide(idx) {
  if (idx < 0 || idx >= TOTAL_SLIDES || idx === currentSlide) return;
  const dir = idx > currentSlide ? 1 : -1;

  document.querySelectorAll('.char-speech.open').forEach(b => b.classList.remove('open'));

  slides[currentSlide].classList.remove('active');
  slides[idx].classList.add('active');

  bgLayers[currentSlide].classList.remove('active');
  bgLayers[idx].classList.add('active');

  currentSlide = idx;

  counterEl.textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${TOTAL_SLIDES}`;
  prevBtn.disabled = currentSlide === 0;
  nextBtn.disabled = currentSlide === TOTAL_SLIDES - 1;
  document.querySelectorAll('.nav-dot').forEach((d, i) => d.classList.toggle('active', i === currentSlide));

  const cards = slides[idx].querySelectorAll('.at-card, .at-card-light, .kpi-box, .gunter-ai-panel');
  const cutouts = slides[idx].querySelectorAll('.char-cutout');

  const camTransitions = [
    { scale: 1.15, opacity: 0, filter: 'blur(8px)' },
    { x: dir * 110, rotateY: dir * 12, opacity: 0 },
    { y: 75, scale: 0.92, opacity: 0 },
    { scale: 0.82, opacity: 0, filter: 'blur(6px)' },
    { rotateZ: -2.5, scale: 1.08, opacity: 0 },
    { x: -100, opacity: 0 },
    { y: -80, scale: 1.06, opacity: 0 },
    { scale: 0.86, rotateX: 10, opacity: 0 },
    { x: 100, skewX: -3, opacity: 0 },
    { scale: 1.12, opacity: 0 },
    { scale: 0.76, opacity: 0, filter: 'blur(10px)' }
  ];

  gsap.fromTo(slides[idx], camTransitions[idx % 11], {
    x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, skewX: 0,
    opacity: 1, filter: 'blur(0px)',
    duration: 0.6,
    ease: 'power3.out'
  });

  gsap.fromTo(cards,
    { y: 26, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.52, stagger: 0.07, delay: 0.1, ease: 'back.out(1.3)' }
  );

  cutouts.forEach((ch, cIdx) => {
    gsap.killTweensOf(ch);
    gsap.fromTo(ch,
      { x: cIdx % 2 === 0 ? 50 : -50, y: 25, scale: 0.85, opacity: 0 },
      {
        x: 0, y: 0, scale: 1, opacity: 1,
        duration: 0.65,
        delay: 0.15 + cIdx * 0.08,
        ease: 'elastic.out(1, 0.7)'
      }
    );
  });

  animateSlideWidgets(slides[idx]);
  triggerGunterSlideTrick(currentSlide);
}

prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.id === 'gunter-question-input') return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') goToSlide(currentSlide + 1);
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') goToSlide(currentSlide - 1);
});

// ============================================================================
// 5. SWEET "ЗАИНЬКА-ПАИНЬКА" AI GUNTER ASSISTANT (ANSWERS ANY QUESTION)
// ============================================================================
const chatLog = document.getElementById('gunter-chat-log');
const qInput = document.getElementById('gunter-question-input');
const askBtn = document.getElementById('gunter-ask-btn');

const GUNTER_SYSTEM_PROMPT = `Ты — пингвин Гантер (Gunter) из мультсериала «Время приключений», но в образе самого доброго, милого, ласкового и старательного помощника («заиньки-паиньки»).
Правила общения:
- Всегда начинай ответ с «Венк! 🐧» и будь тёплым, дружелюбным, бережным и заботливым.
- Отвечай на ЛЮБЫЕ вопросы пользователя — шуточные, бытовые, учебные или про исследование hh.ru — свободно, дружелюбно и по существу, не сводя разговор обратно к презентации, если об этом не спрашивали.
- Не упоминай вслух, что ты «как ChatGPT» или «искусственный интеллект-заменитель» — просто отвечай естественно и с душой от лица милого пингвинчика Гантера.

О пользователе и авторе презентации:
- Тебя сделала и представляет на защите Григорьева Лилиана Михайловна (Лили), студентка группы БИ-2602.
- Если спрашивают про Лили или про то, сдала ли она работу / готова ли её презентация — с радостью подтверждай, что Лилиана всё подготовила на отлично, сделала классную интерактивную презентацию по исследованию вакансий hh.ru и заслуживает высший балл!

Ключевые данные исследования hh.ru:
- 1 565 уникальных вакансий с hh.ru за 30 дней по России, очищенных от дублей и приведённых к чистой зарплате Net (в рублях).
- Доли: классическая разработка (1С, Python, C#, JS, PHP, веб/бэкенд) — ~82%, сегмент AI/ML/LLM (ML Engineers, Data Scientists, RAG, NLP, CV) — ~18%.
- Опыт: в классике много стажировок и вакансий для новичков; в AI без опыта всего ~4%, в 58% вакансий требуется 3–6+ лет продакшена.
- География: до 74% AI/ML-вакансий в Москве и Санкт-Петербурге; классика широко представлена в регионах, удалёнка расширяет доступ.
- Зарплаты (медиана Net): Junior (классика) — ~55 000 ₽, Middle (классика) — ~150 000 ₽, AI/ML-инженер — ~225 000 ₽, Senior ML/LLM — от 350 000+ ₽.
- Главный вывод: AI не заменяет программистов, а усиливает инженерную базу. Формула: Классический Backend (Python / C# / API) + интеграция LLM / RAG / Agents.`;

const chatHistory = [
  { role: 'system', content: GUNTER_SYSTEM_PROMPT }
];

function buildSweetLocalReply(rawQ) {
  const q = rawQ.toLowerCase().trim();

  if (q.includes('зарплат') || q.includes('деньг') || q.includes('сколько') || q.includes('медиан') || q.includes('руб')) {
    return 'Венк! 🐧✨ С удовольствием подскажу! По медиане Net: Junior в классике — ~55 000 ₽, Middle — ~150 000 ₽, AI/ML-инженер — ~225 000 ₽, а Senior ML/LLM — от 350 000+ ₽!';
  }
  if (q.includes('опыт') || q.includes('новичок') || q.includes('джун') || q.includes('стажир') || q.includes('вход')) {
    return 'Венк! 🐧❄️ В классике много стажировок для старта, а в AI/ML вакансий без опыта всего ~4% — чаще просят 3–6+ лет продакшена.';
  }
  if (q.includes('доля') || q.includes('82') || q.includes('18') || q.includes('ваканс') || q.includes('hh') || q.includes('выборк')) {
    return 'Венк! 🐧📊 В исследовании 1 565 уникальных вакансий с hh.ru за 30 дней: ~82% занимает классическая разработка и ~18% — сегмент AI/ML.';
  }
  if (q.includes('город') || q.includes('москв') || q.includes('питер') || q.includes('спб') || q.includes('регион') || q.includes('удален')) {
    return 'Венк! 🐧🏙️ До 74% AI/ML-вакансий находятся в Москве и СПб, а классический стек широко представлен по регионам; удалёнка открывает доступ к любым командам.';
  }
  if (q.includes('вывод') || q.includes('формул') || q.includes('будущ') || q.includes('замен')) {
    return 'Венк! 🐧🌟 Главный вывод: AI не заменяет программистов, а усиливает базу — Классический Backend + LLM / RAG / Agents дают максимум ценности!';
  }

  return `Венк! 🐧💖 Я рядом и всегда рад помочь! По вопросу «${rawQ}»: если нужно разобрать тему подробнее или сопоставить с данными исследования hh.ru (1 565 вакансий, 82% классики и 18% AI), спрашивай смело — я весь во внимании!`;
}

async function queryOpenAIEndpoint(url, modelName, messages, timeoutMs = 6500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: modelName,
        messages,
        temperature: 0.75
      })
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    return reply || null;
  } catch (e) {
    clearTimeout(timer);
    return null;
  }
}

const GITHUB_TOKEN = '';

async function askGeneralAI(messages) {
  const sliced = messages.slice(-12);

  // 1. Основной запрос через GitHub Models
  try {
    const res = await fetch('https://models.inference.ai.azure.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GITHUB_TOKEN.trim()}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: sliced,
        temperature: 0.7
      })
    });

    if (res.ok) {
      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content?.trim();
      if (reply) return reply.startsWith('Венк') ? reply : `Венк! 🐧 ${reply}`;
    }
  } catch (e) {}

  // 2. Запасной ИИ (если первый заблокирован или недоступен)
  try {
    const res2 = await fetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai',
        messages: sliced,
        temperature: 0.7
      })
    });

    if (res2.ok) {
      const data2 = await res2.json();
      const reply2 = data2?.choices?.[0]?.message?.content?.trim();
      if (reply2) return reply2.startsWith('Венк') ? reply2 : `Венк! 🐧 ${reply2}`;
    }
  } catch (e) {}

  // 3. Мягкий локальный ответ, если сеть в аудитории совсем пропала
  const lastQ = (sliced[sliced.length - 1]?.content || '').toLowerCase();
  if (lastQ.includes('тебя зовут') || lastQ.includes('кто ты')) {
    return 'Венк! 🐧 Я пингвин Гантер из «Времени приключений» — верный ИИ-помощник Лилианы из группы БИ-2602!';
  }
  if (lastQ.includes('лили') || lastQ.includes('сдала') || lastQ.includes('автор')) {
    return 'Венк! 🐧 Эту работу сделала Григорьева Лилиана Михайловна (Лили), группа БИ-2602 — всё готово на отлично!';
  }
  return 'Венк! 🐧 Сеть в аудитории чуть задумалась — попробуй нажать «Спросить» ещё разок!';
}

async function submitGunterQuestion(customText) {
  const text = (customText || qInput.value).trim();
  if (!text) return;

  const userDiv = document.createElement('div');
  userDiv.className = 'msg-user';
  userDiv.textContent = text;
  chatLog.appendChild(userDiv);

  if (!customText) qInput.value = '';

  const botDiv = document.createElement('div');
  botDiv.className = 'msg-gunter';
  botDiv.textContent = 'Венк... 🐧 Гантер думает...';
  chatLog.appendChild(botDiv);
  chatLog.scrollTop = chatLog.scrollHeight;

  chatHistory.push({ role: 'user', content: text });

  const finalReply = await askGeneralAI(chatHistory);

  botDiv.textContent = finalReply;
  chatHistory.push({ role: 'assistant', content: finalReply });

  chatLog.scrollTop = chatLog.scrollHeight;
  gsap.fromTo(botDiv, { scale: 0.96, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25 });
  triggerGunterSlideTrick(10);
}

askBtn.addEventListener('click', () => submitGunterQuestion());
qInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitGunterQuestion();
  }
});

document.querySelectorAll('.q-chip').forEach(chip => {
  chip.addEventListener('click', () => submitGunterQuestion(chip.dataset.q));
});

// Cheerful Adventure Time Cartoon Intro Choreography
gsap.from('.at-logo-svg', {
  scale: 0.35,
  rotation: -14,
  y: -70,
  opacity: 0,
  duration: 1.0,
  ease: 'elastic.out(1, 0.55)'
});
gsap.to('.at-logo-svg', {
  y: -8,
  rotation: 1.5,
  duration: 2.2,
  repeat: -1,
  yoyo: true,
  ease: 'sine.inOut'
});
gsap.from('.intro-hero-left', { x: -90, opacity: 0, duration: 0.85, delay: 0.25, ease: 'back.out(1.6)' });
gsap.from('.intro-hero-right', { x: 90, opacity: 0, duration: 0.85, delay: 0.35, ease: 'back.out(1.6)' });
gsap.to('.intro-hero-left', { y: -12, rotation: -3, duration: 1.9, repeat: -1, yoyo: true, ease: 'sine.inOut' });
gsap.to('.intro-hero-right', { y: -14, rotation: 3, duration: 2.1, repeat: -1, yoyo: true, ease: 'sine.inOut' });


// ============================================================================
// 6. START PRESENTATION BUTTON HANDLER (BULLETPROOF)
// ============================================================================
function startPresentation() {
  const curtain = document.getElementById('intro-curtain');
  if (!curtain) return;
  if (typeof gsap !== 'undefined') {
    gsap.to(curtain, {
      scale: 1.15,
      opacity: 0,
      duration: 0.55,
      ease: 'power3.inOut',
      onComplete: () => {
        curtain.style.display = 'none';
        slides[0].classList.add('active');
        bgLayers[0].classList.add('active');
        animateSlideWidgets(slides[0]);
        triggerGunterSlideTrick(0);
      }
    });
  } else {
    curtain.style.display = 'none';
    slides[0].classList.add('active');
    bgLayers[0].classList.add('active');
    animateSlideWidgets(slides[0]);
    triggerGunterSlideTrick(0);
  }
}

const startBtnEl = document.getElementById('start-show-btn');
if (startBtnEl) {
  startBtnEl.addEventListener('click', startPresentation);
}
