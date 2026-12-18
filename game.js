// Main Game Logic for "บล็อกหรรษา" (Block Buddies Math)

(() => {
  const STORAGE_KEY = 'block_buddies_math_v1';

  const LEVELS = {
    kinder1: {
      label: 'อนุบาลเริ่มต้น',
      desc: 'เลข 1–5 (ผลไม่เกิน 10)'
    },
    kinder2: {
      label: 'อนุบาล 3 – ป.1',
      desc: 'เลข 1–10 (ผลไม่เกิน 20)'
    },
    primary1: {
      label: 'ประถมต้น (ป.1–ป.2)',
      desc: 'เลขไม่เกิน 35 (หลักสิบ)'
    },
    primary2: {
      label: 'ประถม (ป.2–ป.3)',
      desc: 'เลขไม่เกิน 100'
    }
  };

  const PRAISE_PHRASES = [
    'เก่งมากเลย! 🎉',
    'สุดยอดไปเลย! 🌟',
    'ถูกต้องนะคร้าบ! 👏',
    'ว้าว คิดเลขไวมาก! 🚀',
    'เย้! ตอบถูกแล้ว! 🥳',
    'ฉลาดมากเลยลูก! 💖'
  ];

  const TRY_AGAIN_PHRASES = [
    'เกือบถูกแล้ว ลองนับบล็อกดูอีกทีนะ 💪',
    'ยังไม่ใช่น้า ลองกดที่บล็อกเพื่อนับทีละก้อนดูสิ 👆',
    'ลองใหม่อีกครั้งนะ กดปุ่ม "ช่วยนับ" ได้เลย 💡'
  ];

  // Persistent & runtime state
  const state = {
    level: 'kinder1',
    operation: 'add', // 'add' | 'sub' | 'mix'
    inputMode: 'choices', // 'choices' | 'keypad'
    stars: 0,
    totalCorrect: 0,
    streak: 0,
    bestStreak: 0,
    questionNumber: 0,
    currentQ: null, // { a, b, op, answer }
    lastQKey: '',
    answered: false,
    hadWrongThisRound: false,
    keypadValue: '',
    countedElements: [], // ordered array of { el, value }
    crossedElements: [], // ordered array of { el, value } for subtraction
    hintTimers: [],
    playgroundValue: 5
  };

  // DOM References
  const $ = (id) => document.getElementById(id);

  const screens = {
    home: $('screen-home'),
    game: $('screen-game'),
    playground: $('screen-playground')
  };

  // Confetti Engine
  const Confetti = (() => {
    const canvas = $('confetti-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let rafId = null;

    const COLORS = ['#ff5964', '#ff9f1c', '#facc15', '#22c55e', '#38bdf8', '#a855f7', '#ec4899'];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    function burst(count = 75) {
      const cx = canvas.width * 0.5;
      const cy = canvas.height * 0.38;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 8.5;
        particles.push({
          x: cx + (Math.random() - 0.5) * 140,
          y: cy + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4,
          size: 7 + Math.random() * 7,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          rot: Math.random() * 360,
          vrot: (Math.random() - 0.5) * 14,
          life: 1
        });
      }
      if (!rafId) loop();
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles = particles.filter((p) => p.life > 0.02);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.life -= 0.013;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (particles.length > 0) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    }

    return { burst };
  })();

  // Persistence
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (typeof saved.stars === 'number') state.stars = saved.stars;
      if (typeof saved.totalCorrect === 'number') state.totalCorrect = saved.totalCorrect;
      if (typeof saved.bestStreak === 'number') state.bestStreak = saved.bestStreak;
      if (saved.level && LEVELS[saved.level]) state.level = saved.level;
      if (['add', 'sub', 'mix'].includes(saved.operation)) state.operation = saved.operation;
      if (['choices', 'keypad'].includes(saved.inputMode)) state.inputMode = saved.inputMode;
      if (typeof saved.sfx === 'boolean') SoundFX.setSfxEnabled(saved.sfx);
      if (typeof saved.voice === 'boolean') SoundFX.setVoiceEnabled(saved.voice);
    } catch (_) {
      // Ignore storage errors
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          stars: state.stars,
          totalCorrect: state.totalCorrect,
          bestStreak: state.bestStreak,
          level: state.level,
          operation: state.operation,
          inputMode: state.inputMode,
          sfx: SoundFX.isSfxEnabled(),
          voice: SoundFX.isVoiceEnabled()
        })
      );
    } catch (_) {
      // Ignore storage errors
    }
  }

  // Helpers
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function showScreen(name) {
    clearHintTimers();
    Object.keys(screens).forEach((k) => {
      screens[k].classList.toggle('active', k === name);
    });
  }

  function updateStatsUI(animate = false) {
    $('stat-stars').textContent = String(state.stars);
    $('stat-streak').textContent = String(state.streak);
    if (animate) {
      const sp = document.querySelector('.star-pill');
      const stp = document.querySelector('.streak-pill');
      sp.classList.remove('bump');
      stp.classList.remove('bump');
      void sp.offsetWidth;
      sp.classList.add('bump');
      if (state.streak > 0) stp.classList.add('bump');
    }
  }

  function syncSetupButtons() {
    document.querySelectorAll('#level-selector .level-btn').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.level === state.level);
    });
    document.querySelectorAll('#op-selector .seg-btn').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.op === state.operation);
    });
    document.querySelectorAll('#input-selector .seg-btn').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.input === state.inputMode);
    });
    $('btn-sfx').classList.toggle('active', SoundFX.isSfxEnabled());
    $('btn-voice').classList.toggle('active', SoundFX.isVoiceEnabled());
  }

  // Render welcoming hero buddies on home screen
  function renderHeroBuddies() {
    const host = $('hero-buddies');
    host.innerHTML = '';
    [1, 2, 3, 4, 5].forEach((n, idx) => {
      const el = BlockBuddies.render(n, {
        size: 'sm',
        showBadge: true,
        happy: idx % 2 === 0,
        idleClass: idx % 2 === 0 ? 'idle' : 'idle-alt'
      });
      el.style.cursor = 'pointer';
      el.addEventListener('click', () => {
        SoundFX.playPop(n - 1);
        SoundFX.speakThai(`${BlockBuddies.getBuddyName(n)} เลข ${n}`);
        el.classList.remove('celebrate');
        void el.offsetWidth;
        el.classList.add('celebrate');
      });
      host.appendChild(el);
    });
  }

  // Question Generator
  function generateQuestion(level, opMode) {
    let op = opMode;
    if (op === 'mix') {
      op = Math.random() < 0.5 ? 'add' : 'sub';
    }

    let a = 1;
    let b = 1;

    for (let attempt = 0; attempt < 15; attempt++) {
      if (level === 'kinder1') {
        if (op === 'add') {
          a = randInt(1, 5);
          b = randInt(1, 5);
        } else {
          a = randInt(2, 6);
          b = randInt(1, a - 1);
        }
      } else if (level === 'kinder2') {
        if (op === 'add') {
          a = randInt(1, 10);
          b = randInt(1, Math.min(10, 20 - a));
        } else {
          a = randInt(4, 15);
          b = randInt(1, Math.min(10, a - 1));
        }
      } else if (level === 'primary1') {
        if (op === 'add') {
          a = randInt(6, 20);
          b = randInt(3, Math.min(15, 35 - a));
        } else {
          a = randInt(11, 32);
          b = randInt(2, Math.min(18, a - 1));
        }
      } else {
        // primary2: up to 100
        if (op === 'add') {
          a = randInt(12, 58);
          b = randInt(8, Math.min(45, 100 - a));
        } else {
          a = randInt(21, 98);
          b = randInt(6, a - 2);
        }
      }

      const key = `${a}${op}${b}`;
      if (key !== state.lastQKey) {
        state.lastQKey = key;
        break;
      }
    }

    const answer = op === 'add' ? a + b : a - b;
    return { a, b, op, answer };
  }

  function generateChoices(answer, level) {
    const set = new Set([answer]);
    const offsets =
      level === 'primary2'
        ? [-10, -2, -1, 1, 2, 3, 10, -3, 4, -4, 5, -5]
        : [-3, -2, -1, 1, 2, 3, 4, -4, 5];

    const maxBound = level === 'kinder1' ? 12 : level === 'kinder2' ? 22 : level === 'primary1' ? 40 : 100;

    let guard = 0;
    while (set.size < 4 && guard < 60) {
      guard++;
      const off = offsets[Math.floor(Math.random() * offsets.length)];
      const candidate = answer + off;
      if (candidate >= 0 && candidate <= maxBound) {
        set.add(candidate);
      }
    }
    let fallback = 1;
    while (set.size < 4) {
      if (!set.has(answer + fallback)) set.add(answer + fallback);
      fallback++;
    }

    // Fisher-Yates shuffle
    const arr = Array.from(set);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Interactive Tap-to-Count Helpers
  function clearHintTimers() {
    state.hintTimers.forEach((t) => clearTimeout(t));
    state.hintTimers = [];
  }

  function resetCountingState() {
    clearHintTimers();
    state.countedElements = [];
    state.crossedElements = [];

    document.querySelectorAll('#equation-stage .unit-cube, #equation-stage .ten-bar').forEach((el) => {
      el.classList.remove('counted', 'crossed', 'hint-pulse');
      const tag = el.querySelector('.cube-count-tag');
      if (tag) tag.remove();
    });

    updateHelperBanner();
  }

  function refreshCountTags() {
    // Clear existing tags
    document.querySelectorAll('#equation-stage .cube-count-tag').forEach((t) => t.remove());

    let running = 0;
    state.countedElements.forEach((item) => {
      running += item.value;
      const tag = document.createElement('span');
      tag.className = 'cube-count-tag';
      tag.textContent = String(running);
      item.el.appendChild(tag);
    });
    updateHelperBanner();
  }

  function updateHelperBanner() {
    const banner = $('helper-banner');
    const q = state.currentQ;
    if (!q) return;

    if (state.answered) {
      banner.textContent =
        q.op === 'add'
          ? `✨ รวมร่างสำเร็จ! ${q.a} + ${q.b} = ${q.answer}`
          : `✨ เยี่ยมเลย! ${q.a} - ${q.b} = ${q.answer}`;
      return;
    }

    if (q.op === 'add') {
      const total = state.countedElements.reduce((s, it) => s + it.value, 0);
      if (total > 0) {
        banner.textContent = `🔢 นับได้แล้ว ${total} ก้อน — แตะบล็อกเพื่อนับต่อได้เลย!`;
      } else {
        banner.textContent = '👆 แตะที่ก้อนบล็อกเพื่อนับรวมทีละก้อนได้เลย!';
      }
    } else {
      const crossedSum = state.crossedElements.reduce((s, it) => s + it.value, 0);
      if (crossedSum > 0) {
        const left = Math.max(0, q.a - crossedSum);
        banner.textContent = `✂️ เอาออกไปแล้ว ${crossedSum} (ต้องการลบ ${q.b}) — เหลืออยู่ ${left}`;
      } else {
        banner.textContent = `👆 แตะที่บล็อกฝั่งซ้ายเพื่อเอาออก ${q.b} ก้อน แล้วดูว่าเหลือกี่ก้อน!`;
      }
    }
  }

  function handleBlockTap(el, value, side) {
    if (state.answered) return;
    const q = state.currentQ;
    if (!q) return;

    if (q.op === 'sub' && side === 'a') {
      // Toggle cross-off on Buddy A for visual subtraction!
      const idx = state.crossedElements.findIndex((x) => x.el === el);
      if (idx >= 0) {
        state.crossedElements.splice(idx, 1);
        el.classList.remove('crossed');
        SoundFX.playClick();
      } else {
        state.crossedElements.push({ el, value });
        el.classList.add('crossed');
        SoundFX.playCross();
      }
      updateHelperBanner();
      return;
    }

    // Addition (or tapping Buddy B in subtraction): Tap-to-count!
    const existingIdx = state.countedElements.findIndex((x) => x.el === el);
    if (existingIdx >= 0) {
      state.countedElements.splice(existingIdx, 1);
      el.classList.remove('counted');
      SoundFX.playClick();
    } else {
      state.countedElements.push({ el, value });
      el.classList.add('counted');
      SoundFX.playPop(state.countedElements.length - 1);
    }
    refreshCountTags();
  }

  // Animated Step-by-Step Hint
  function runHint() {
    if (state.answered || !state.currentQ) return;
    resetCountingState();
    const q = state.currentQ;

    if (q.op === 'add') {
      const items = Array.from(
        document.querySelectorAll('#buddy-slot-a .ten-bar, #buddy-slot-a .unit-cube, #buddy-slot-b .ten-bar, #buddy-slot-b .unit-cube')
      );
      const stepDelay = items.length > 14 ? 170 : 310;
      items.forEach((el, i) => {
        const timer = setTimeout(() => {
          const val = Number(el.dataset.value || 1);
          el.classList.add('counted', 'hint-pulse');
          state.countedElements.push({ el, value: val });
          SoundFX.playPop(i);
          refreshCountTags();
        }, i * stepDelay);
        state.hintTimers.push(timer);
      });
    } else {
      // Subtraction hint: cross off units/tens from Buddy A up to q.b
      const tenBars = Array.from(document.querySelectorAll('#buddy-slot-a .ten-bar')).reverse();
      const unitCubes = Array.from(document.querySelectorAll('#buddy-slot-a .unit-cube')).reverse();

      let remainingToRemove = q.b;
      const targets = [];

      // Pick ten-bars first when remaining >= 10
      for (const bar of tenBars) {
        if (remainingToRemove >= 10) {
          targets.push({ el: bar, value: 10 });
          remainingToRemove -= 10;
        }
      }
      // Pick unit cubes
      for (const cube of unitCubes) {
        if (remainingToRemove >= 1) {
          targets.push({ el: cube, value: 1 });
          remainingToRemove -= 1;
        }
      }

      if (targets.length === 0) {
        // Fallback when borrowing from tens is needed (e.g., 21 - 5): show text tip
        $('helper-banner').textContent = `💡 คำใบ้: นับถอยหลังจาก ${q.a} ไป ${q.b} ครั้ง จะได้ ${q.answer} นะ!`;
        SoundFX.speakThai(`ลองนับถอยหลังจาก ${q.a} ไป ${q.b} ครั้งดูนะ`);
        return;
      }

      const stepDelay = targets.length > 10 ? 180 : 320;
      targets.forEach((item, i) => {
        const timer = setTimeout(() => {
          item.el.classList.add('crossed', 'hint-pulse');
          state.crossedElements.push(item);
          SoundFX.playCross();
          updateHelperBanner();
        }, i * stepDelay);
        state.hintTimers.push(timer);
      });

      if (remainingToRemove > 0) {
        const tipTimer = setTimeout(() => {
          $('helper-banner').textContent = `💡 เอาออกแล้ว ${q.b - remainingToRemove} เหลือเอาออกอีก ${remainingToRemove} จากแท่งสิบนะ!`;
        }, targets.length * stepDelay + 120);
        state.hintTimers.push(tipTimer);
      }
    }
  }

  function speakCurrentQuestion() {
    const q = state.currentQ;
    if (!q) return;
    const opWord = q.op === 'add' ? 'บวก' : 'ลบ';
    SoundFX.speakThai(`${q.a} ${opWord} ${q.b} เท่ากับเท่าไหร่`);
  }

  // Render Current Question
  function loadNextQuestion() {
    clearHintTimers();
    state.questionNumber += 1;
    state.answered = false;
    state.hadWrongThisRound = false;
    state.keypadValue = '';
    state.countedElements = [];
    state.crossedElements = [];

    const q = generateQuestion(state.level, state.operation);
    state.currentQ = q;

    $('game-level-label').textContent = LEVELS[state.level].label;
    $('question-counter').textContent = String(state.questionNumber);

    // Update numeric equation bar
    const opSymbol = q.op === 'add' ? '+' : '−';
    $('eq-a').textContent = String(q.a);
    $('eq-op').textContent = opSymbol;
    $('eq-b').textContent = String(q.b);
    const eqAns = $('eq-ans');
    eqAns.textContent = '?';
    eqAns.classList.remove('correct');

    // Hide feedback & next bar
    const fb = $('feedback-box');
    fb.className = 'feedback-box hidden';
    fb.textContent = '';
    $('next-bar').classList.add('hidden');

    // Render visual Block Buddies stage
    const stage = $('equation-stage');
    stage.innerHTML = '';

    const stageSize = q.a > 15 || q.b > 15 ? 'sm' : 'md';

    const buddyA = BlockBuddies.render(q.a, {
      size: stageSize,
      interactive: true,
      idleClass: 'idle',
      onCubeClick: (el, val) => handleBlockTap(el, val, 'a')
    });
    buddyA.id = 'buddy-slot-a';

    const opEl = document.createElement('div');
    opEl.className = 'stage-operator';
    opEl.textContent = opSymbol;

    const buddyB = BlockBuddies.render(q.b, {
      size: stageSize,
      interactive: true,
      idleClass: 'idle-alt',
      extraClass: q.op === 'sub' ? 'sub-buddy' : '',
      onCubeClick: (el, val) => handleBlockTap(el, val, 'b')
    });
    buddyB.id = 'buddy-slot-b';

    const eqEl = document.createElement('div');
    eqEl.className = 'stage-operator stage-equals';
    eqEl.textContent = '=';

    const mystery = document.createElement('div');
    mystery.id = 'result-slot';
    mystery.className = 'mystery-box';
    mystery.textContent = '?';

    stage.append(buddyA, opEl, buddyB, eqEl, mystery);
    updateHelperBanner();

    // Render Answer Controls (Choices vs Keypad)
    if (state.inputMode === 'choices') {
      $('choices-panel').classList.remove('hidden');
      $('keypad-panel').classList.add('hidden');
      renderChoices(q.answer);
    } else {
      $('choices-panel').classList.add('hidden');
      $('keypad-panel').classList.remove('hidden');
      $('keypad-display').textContent = '?';
    }

    // Read question aloud nicely
    setTimeout(() => {
      if (screens.game.classList.contains('active') && !state.answered) {
        speakCurrentQuestion();
      }
    }, 240);
  }

  function renderChoices(correctAnswer) {
    const panel = $('choices-panel');
    panel.innerHTML = '';
    const choices = generateChoices(correctAnswer, state.level);

    choices.forEach((val) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = String(val);
      btn.dataset.val = String(val);
      btn.addEventListener('click', () => handleAnswerSubmit(val, btn));
      panel.appendChild(btn);
    });
  }

  function getUnlockedCount(stars) {
    return BlockBuddies.getRosterList().filter((b) => stars >= b.unlockStars).length;
  }

  function handleAnswerSubmit(value, clickedBtn = null) {
    if (state.answered || !state.currentQ) return;
    const q = state.currentQ;

    if (value === q.answer) {
      // CORRECT!
      state.answered = true;
      clearHintTimers();

      const prevUnlocked = getUnlockedCount(state.stars);
      state.totalCorrect += 1;
      state.streak = state.hadWrongThisRound ? 1 : state.streak + 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;

      const bonus = state.streak > 0 && state.streak % 3 === 0 ? 1 : 0;
      const earned = 1 + bonus;
      state.stars += earned;
      saveProgress();
      updateStatsUI(true);

      const newUnlocked = getUnlockedCount(state.stars);
      let newlyUnlockedBuddy = null;
      if (newUnlocked > prevUnlocked) {
        newlyUnlockedBuddy = BlockBuddies.getRosterList()[newUnlocked - 1];
      }

      if (clickedBtn) {
        clickedBtn.classList.add('correct-picked');
      }
      document.querySelectorAll('#choices-panel .choice-btn').forEach((b) => {
        b.disabled = true;
      });

      const eqAns = $('eq-ans');
      eqAns.textContent = String(q.answer);
      eqAns.classList.add('correct');

      // Celebrate visually on stage!
      celebrateStageResult(q);
      Confetti.burst(bonus > 0 ? 110 : 75);

      const praise = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
      const fb = $('feedback-box');
      fb.className = 'feedback-box success';

      if (newlyUnlockedBuddy) {
        fb.textContent = `${praise} +${earned} ⭐ — 🎁 ปลดล็อกเพื่อนใหม่: ${newlyUnlockedBuddy.name}!`;
        SoundFX.playUnlock();
        SoundFX.speakThai(`เก่งมาก! ปลดล็อกเพื่อนใหม่ ${newlyUnlockedBuddy.name}`);
      } else if (bonus > 0) {
        fb.textContent = `${praise} คอมโบ ${state.streak} ข้อรวด! รับโบนัส +${earned} ⭐`;
        SoundFX.playCorrect();
        SoundFX.speakThai(`เก่งมาก! คำตอบคือ ${q.answer}`);
      } else {
        fb.textContent = `${praise} คำตอบคือ ${q.answer} (+1 ⭐)`;
        SoundFX.playCorrect();
        SoundFX.speakThai(`เก่งมาก! คำตอบคือ ${q.answer}`);
      }

      updateHelperBanner();
      $('next-bar').classList.remove('hidden');
    } else {
      // WRONG — gentle encouragement
      state.hadWrongThisRound = true;
      state.streak = 0;
      updateStatsUI(false);
      SoundFX.playWrong();

      if (clickedBtn) {
        clickedBtn.classList.add('wrong-picked');
        clickedBtn.disabled = true;
      }

      const tip = TRY_AGAIN_PHRASES[Math.floor(Math.random() * TRY_AGAIN_PHRASES.length)];
      const fb = $('feedback-box');
      fb.className = 'feedback-box try-again';
      fb.textContent = tip;

      if (state.inputMode === 'keypad') {
        state.keypadValue = '';
        $('keypad-display').textContent = '?';
      }
    }
  }

  function celebrateStageResult(q) {
    const buddyA = $('buddy-slot-a');
    const buddyB = $('buddy-slot-b');
    const resultSlot = $('result-slot');

    if (q.op === 'add') {
      if (buddyA) buddyA.classList.add('merge-right');
      if (buddyB) buddyB.classList.add('merge-left');
    } else if (buddyB) {
      buddyB.style.opacity = '0.28';
      buddyB.style.transform = 'scale(0.82)';
    }

    if (resultSlot) {
      const resultSize = q.answer > 15 ? 'sm' : 'md';
      const resultBuddy = BlockBuddies.render(q.answer, {
        size: resultSize,
        happy: true,
        idleClass: 'celebrate',
        extraClass: 'pop-in'
      });
      resultSlot.replaceWith(resultBuddy);
    }
  }

  // Gallery Modal
  function openGallery() {
    SoundFX.playClick();
    $('gallery-stars').textContent = String(state.stars);
    $('gallery-correct').textContent = String(state.totalCorrect);
    $('gallery-best-streak').textContent = String(state.bestStreak);

    const grid = $('gallery-grid');
    grid.innerHTML = '';

    BlockBuddies.getRosterList().forEach((spec) => {
      const unlocked = state.stars >= spec.unlockStars;
      const card = document.createElement('div');
      card.className = `gallery-item ${unlocked ? 'unlocked' : 'locked'}`;

      const buddyEl = BlockBuddies.render(spec.num, {
        size: 'xs',
        showBadge: true,
        happy: unlocked,
        idleClass: unlocked ? 'idle' : ''
      });

      const nameEl = document.createElement('div');
      nameEl.className = 'gallery-name';
      nameEl.textContent = unlocked ? spec.name : `เพื่อนบล็อกเลข ${spec.num}`;

      const reqEl = document.createElement('div');
      reqEl.className = 'gallery-req';
      reqEl.textContent = unlocked ? 'ปลดล็อกแล้ว ✓' : `🔒 ใช้ ${spec.unlockStars} ⭐`;

      card.append(buddyEl, nameEl, reqEl);

      if (unlocked) {
        card.addEventListener('click', () => {
          SoundFX.playPop(spec.num - 1);
          SoundFX.speakThai(`สวัสดี ฉันคือ${spec.name} เลข ${spec.num}`);
          buddyEl.classList.remove('celebrate');
          void buddyEl.offsetWidth;
          buddyEl.classList.add('celebrate');
        });
      }

      grid.appendChild(card);
    });

    $('gallery-modal').classList.remove('hidden');
  }

  function closeGallery() {
    SoundFX.playClick();
    $('gallery-modal').classList.add('hidden');
  }

  // Playground Screen (Free Build 0..100)
  function renderPlayground(speak = false) {
    const val = Math.max(0, Math.min(100, state.playgroundValue));
    state.playgroundValue = val;
    $('pg-number-badge').textContent = String(val);

    const slot = $('playground-buddy-slot');
    slot.innerHTML = '';
    const buddy = BlockBuddies.render(val, {
      size: val <= 10 ? 'lg' : 'md',
      happy: true,
      interactive: true,
      idleClass: 'pop-in',
      onCubeClick: (el) => {
        el.classList.toggle('counted');
        SoundFX.playPop(Math.floor(Math.random() * 8));
      }
    });
    slot.appendChild(buddy);

    if (speak) {
      SoundFX.speakThai(`${BlockBuddies.getBuddyName(val)} เลข ${val}`);
    }
  }

  function initPlaygroundQuickButtons() {
    const host = $('pg-quick-nums');
    host.innerHTML = '';
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 50, 100].forEach((n) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pg-quick-btn';
      btn.textContent = String(n);
      btn.addEventListener('click', () => {
        SoundFX.playPop((n - 1) % 10);
        state.playgroundValue = n;
        renderPlayground(true);
      });
      host.appendChild(btn);
    });
  }

  // Event Wiring
  function bindEvents() {
    // Top bar
    $('btn-home').addEventListener('click', () => {
      SoundFX.playClick();
      showScreen('home');
    });

    $('btn-sfx').addEventListener('click', () => {
      SoundFX.setSfxEnabled(!SoundFX.isSfxEnabled());
      $('btn-sfx').classList.toggle('active', SoundFX.isSfxEnabled());
      if (SoundFX.isSfxEnabled()) SoundFX.playClick();
      saveProgress();
    });

    $('btn-voice').addEventListener('click', () => {
      SoundFX.setVoiceEnabled(!SoundFX.isVoiceEnabled());
      $('btn-voice').classList.toggle('active', SoundFX.isVoiceEnabled());
      SoundFX.playClick();
      if (SoundFX.isVoiceEnabled()) SoundFX.speakThai('เปิดเสียงอ่านแล้วครับ');
      saveProgress();
    });

    $('btn-gallery').addEventListener('click', openGallery);
    $('btn-close-gallery').addEventListener('click', closeGallery);
    $('btn-close-gallery-bottom').addEventListener('click', closeGallery);
    $('gallery-modal').addEventListener('click', (e) => {
      if (e.target === $('gallery-modal')) closeGallery();
    });

    $('btn-reset-progress').addEventListener('click', () => {
      const ok = window.confirm('ต้องการล้างดาวและสมุดสะสมทั้งหมดเพื่อเริ่มเก็บใหม่หรือไม่?');
      if (!ok) return;
      state.stars = 0;
      state.totalCorrect = 0;
      state.streak = 0;
      state.bestStreak = 0;
      saveProgress();
      updateStatsUI(false);
      openGallery();
    });

    // Setup selectors
    document.querySelectorAll('#level-selector .level-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundFX.playClick();
        state.level = btn.dataset.level;
        syncSetupButtons();
        saveProgress();
      });
    });

    document.querySelectorAll('#op-selector .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundFX.playClick();
        state.operation = btn.dataset.op;
        syncSetupButtons();
        saveProgress();
      });
    });

    document.querySelectorAll('#input-selector .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundFX.playClick();
        state.inputMode = btn.dataset.input;
        syncSetupButtons();
        saveProgress();
      });
    });

    // Navigation CTAs
    $('btn-start-game').addEventListener('click', () => {
      SoundFX.playClick();
      state.questionNumber = 0;
      showScreen('game');
      loadNextQuestion();
    });

    $('btn-open-playground').addEventListener('click', () => {
      SoundFX.playClick();
      showScreen('playground');
      renderPlayground(true);
    });

    $('btn-playground-back').addEventListener('click', () => {
      SoundFX.playClick();
      showScreen('home');
    });

    // Game tools
    $('btn-read-aloud').addEventListener('click', () => {
      SoundFX.playClick();
      speakCurrentQuestion();
    });

    $('btn-hint').addEventListener('click', () => {
      SoundFX.playClick();
      runHint();
    });

    $('btn-reset-count').addEventListener('click', () => {
      SoundFX.playClick();
      resetCountingState();
    });

    $('btn-change-settings').addEventListener('click', () => {
      SoundFX.playClick();
      showScreen('home');
    });

    $('btn-next-question').addEventListener('click', () => {
      SoundFX.playClick();
      loadNextQuestion();
    });

    // Keypad controls
    document.querySelectorAll('#keypad-digits .kp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.answered) return;
        SoundFX.playClick();
        if (state.keypadValue.length >= 3) return;
        const digit = btn.dataset.digit;
        state.keypadValue = state.keypadValue === '0' ? digit : state.keypadValue + digit;
        $('keypad-display').textContent = state.keypadValue;
      });
    });

    $('btn-keypad-clear').addEventListener('click', () => {
      if (state.answered) return;
      SoundFX.playClick();
      state.keypadValue = '';
      $('keypad-display').textContent = '?';
    });

    $('btn-keypad-submit').addEventListener('click', () => {
      if (state.answered || state.keypadValue === '') return;
      handleAnswerSubmit(Number(state.keypadValue));
    });

    // Physical keyboard support for desktop/laptop kids
    window.addEventListener('keydown', (e) => {
      if (!screens.game.classList.contains('active')) return;
      if (!$('gallery-modal').classList.contains('hidden')) return;

      if (state.answered) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          loadNextQuestion();
        }
        return;
      }

      if (state.inputMode === 'keypad') {
        if (e.key >= '0' && e.key <= '9') {
          if (state.keypadValue.length < 3) {
            SoundFX.playClick();
            state.keypadValue = state.keypadValue === '0' ? e.key : state.keypadValue + e.key;
            $('keypad-display').textContent = state.keypadValue;
          }
        } else if (e.key === 'Backspace') {
          state.keypadValue = state.keypadValue.slice(0, -1);
          $('keypad-display').textContent = state.keypadValue || '?';
        } else if (e.key === 'Enter' && state.keypadValue !== '') {
          handleAnswerSubmit(Number(state.keypadValue));
        }
      }
    });

    // Playground +/- controls
    $('pg-add-1').addEventListener('click', () => {
      SoundFX.playPop(state.playgroundValue % 10);
      state.playgroundValue = Math.min(100, state.playgroundValue + 1);
      renderPlayground(true);
    });
    $('pg-sub-1').addEventListener('click', () => {
      SoundFX.playCross();
      state.playgroundValue = Math.max(0, state.playgroundValue - 1);
      renderPlayground(true);
    });
    $('pg-add-10').addEventListener('click', () => {
      SoundFX.playPop(5);
      state.playgroundValue = Math.min(100, state.playgroundValue + 10);
      renderPlayground(true);
    });
    $('pg-sub-10').addEventListener('click', () => {
      SoundFX.playCross();
      state.playgroundValue = Math.max(0, state.playgroundValue - 10);
      renderPlayground(true);
    });
  }

  // Boot
  function init() {
    loadProgress();
    syncSetupButtons();
    updateStatsUI(false);
    renderHeroBuddies();
    initPlaygroundQuickButtons();
    bindEvents();
  }

  init();
})();
