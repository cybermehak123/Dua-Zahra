/* ==========================================================
   MISS BEAUTIFUL – A Birthday Journey 💗
   script.js  (vanilla JavaScript, no libraries)

   Sections:
   1.  Helpers & data
   2.  Floating hearts / petals
   3.  Canvas engine: fireworks + confetti
   4.  Balloons & small pop effects
   5.  Music (generated with the Web Audio API – no mp3 needed)
   6.  Page navigation & progress bar
   7.  Page 1 – Calendar
   8.  Page 2 – Cake & candles
   9.  Page 3 – Quiz
   10. Page 4 – Gallery & lightbox
   11. Page 5 – Envelope & letter
   12. Page 6 – Gift & celebration
   13. Replay / reset
   14. Start-up
   ========================================================== */
(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. HELPERS & DATA
     ---------------------------------------------------------- */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const TOTAL_PAGES = 6;
  const pages = $$('.page');

  const HEARTS = ['💗', '💖', '💕', '✨', '🌸', '⭐', '💞'];
  const PETALS = ['🌸', '🌷', '💗', '🌺', '💮'];
  const CELEB_ICONS = ['💖', '⭐', '✨', '💗', '🌟', '🎀'];

  /* Quiz: every option has its own cute reaction. No answer is wrong. */
  const QUIZ = [
    {
      q: 'Jab tum sad hoti ho toh kya chahti ho main kya karun?',
      opts: [
        ['Tumhein hug karun 🤗', 'Aww! Ek tight hug toh har pareshani door kar deta hai 🤗💗'],
        ['Tumhari baat sunun', 'Tumhari har baat sunna mere liye bohat special hai 🥹'],
        ['Tumhein hasaaun', 'Tumhari hasi sab se pyari hai — hasaane ki poori koshish karunga 😄✨'],
        ['Bas tumhare paas rahun', 'Kabhi kabhi bas saath hona hi sab kuch hota hai 🌙💗']
      ]
    },
    {
      q: 'Agar main tumhein date par le jaun toh kahan jana pasand karogi?',
      opts: [
        ['Long drive 🚗', 'Khuli sadak, halki si music aur tum — perfect plan 🚗💗'],
        ['Candlelight dinner', 'Candles, soft music aur ek khoobsurat shaam 🕯️✨'],
        ['Coffee date ☕', 'Coffee ke saath aaram se baatein — yeh toh mujhe bhi pasand hai ☕💕'],
        ['Long walk 🌙', 'Chaand ki roshni mein saath chalna — bohat romantic 🌙💗']
      ]
    },
    {
      q: 'Agar main tumhein princess treat karun toh?',
      opts: [
        ['Mujhe acha lagega ❤️', 'Phir toh tumhein hamesha princess ki tarah rakhna banta hai 👑'],
        ['Already kartay ho', 'Hehe, pakda gaya! 🙈 Koshish aage bhi jaari rahegi 💗'],
        ['Aur special feel karungi', 'Tumhein special feel karwana hi toh meri sab se badi khushi hai 🥹✨'],
        ['Phir toh aadat ho jayegi 🙈', 'Yeh aadat mujhe bohat pasand aayegi 😍💞']
      ]
    },
    {
      q: 'Main tumhare liye kya hoon?',
      opts: [
        ['Best friend', 'Best friend hona sab se khoobsurat rishton mein se ek hai 🤝💗'],
        ['Favourite person', 'Favourite person… yeh sunke dil khush ho gaya 🥰'],
        ['Special someone', 'Special someone — bas yeh do alfaaz hi kaafi hain ✨💞'],
        ['Kuch alag hi ho ❤️', 'Kuch alag hi… aur yehi alag hona sab se khaas hai ❤️🌹']
      ]
    },
    {
      q: 'Agar tumhara mood off ho toh?',
      opts: [
        ['Mujhse baat karogi', 'Main hamesha sunne ke liye yahin hoon 🎧💗'],
        ['Akeli rehna pasand karogi', 'Theek hai, thoda space bhi zaroori hai — par main door nahi hoon 🌸'],
        ['Call karogi', 'Ek call aur sab theek — main hamesha available hoon 📞💕'],
        ['Hug chahiye hoga', 'Virtual hug bhej raha hoon, bilkul tight wala 🤗💗']
      ]
    },
    {
      q: 'Agar tum apni life ka ek moment mere saath dobara jee sako toh?',
      opts: [
        ['First conversation', 'Woh pehli baat… sach mein yaadgaar thi 💬✨'],
        ['First meeting', 'Pehli mulaqat — jahan se sab kuch shuru hua 🌹'],
        ['Koi funny moment', 'Woh hasi ke pal — yaad karke aaj bhi muskurahat aa jati hai 😂💗'],
        ['Hamari favourite memory', 'Hamari favourite memory — hamesha dil ke paas rahegi 💞']
      ]
    }
  ];

  /* ----------------------------------------------------------
     2. FLOATING HEARTS / PETALS
     ---------------------------------------------------------- */
  const floaters = $('#floaters');

  function spawnFloater(set) {
    const el = document.createElement('span');
    el.className = 'floater';
    el.textContent = pick(set || HEARTS);
    el.style.left = rand(0, 100) + '%';
    el.style.fontSize = rand(14, 34) + 'px';
    el.style.setProperty('--drift', rand(-70, 70) + 'px');
    el.style.setProperty('--rot', rand(-45, 45) + 'deg');
    el.style.animationDuration = rand(8, 15) + 's';
    floaters.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }

  // gentle, always-on background hearts
  setInterval(() => {
    if (!document.hidden && floaters.childElementCount < 28) spawnFloater();
  }, 650);

  /* ----------------------------------------------------------
     3. CANVAS ENGINE : FIREWORKS + CONFETTI
     ---------------------------------------------------------- */
  const fwCanvas = $('#fireworks');
  const cfCanvas = $('#confetti');
  const fwCtx = fwCanvas.getContext('2d');
  const cfCtx = cfCanvas.getContext('2d');
  let W = window.innerWidth, H = window.innerHeight;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvases() {
    W = window.innerWidth; H = window.innerHeight;
    [fwCanvas, cfCanvas].forEach((c) => {
      c.width = Math.floor(W * DPR);
      c.height = Math.floor(H * DPR);
      c.style.width = W + 'px';
      c.style.height = H + 'px';
      c.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0);
    });
  }
  window.addEventListener('resize', resizeCanvases);
  resizeCanvases();

  const FW_COLORS = ['255,120,170', '255,196,217', '242,215,161', '255,215,120', '255,255,255', '232,77,138', '255,160,200'];
  const CF_COLORS = ['#ff7eb3', '#ffc4d9', '#f2d7a1', '#e84d8a', '#ffe9a8', '#ffffff', '#ff9fc0', '#d4a85a'];

  const rockets = [];
  const sparks = [];
  const confettiPieces = [];
  let loopRunning = false;
  let confettiStreamUntil = 0;

  function startLoop() {
    if (!loopRunning) { loopRunning = true; requestAnimationFrame(tick); }
  }

  /* --- fireworks --- */
  function launchFirework(x, targetY) {
    rockets.push({
      x: x !== undefined ? x : rand(W * 0.12, W * 0.88),
      y: H + 10,
      vy: -rand(9, 12.5),
      ty: targetY !== undefined ? targetY : rand(H * 0.12, H * 0.48),
      color: pick(FW_COLORS)
    });
    startLoop();
  }

  function explode(x, y, color) {
    const heart = Math.random() < 0.28;
    const count = heart ? 64 : Math.floor(rand(60, 90));
    for (let i = 0; i < count; i++) {
      let vx, vy;
      if (heart) {
        const t = (i / count) * Math.PI * 2;
        vx = 16 * Math.pow(Math.sin(t), 3) * 0.2;
        vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.2;
      } else {
        const a = Math.random() * Math.PI * 2;
        const s = rand(1.2, 5.6);
        vx = Math.cos(a) * s; vy = Math.sin(a) * s;
      }
      sparks.push({
        x, y, vx, vy,
        alpha: 1, decay: rand(0.011, 0.022), size: rand(1.4, 2.8),
        color: Math.random() < 0.25 ? pick(FW_COLORS) : color
      });
    }
  }

  /* --- confetti --- */
  function makeConfetti(x, y, vx, vy) {
    confettiPieces.push({
      x, y, vx, vy,
      w: rand(6, 12), h: rand(4, 8),
      rot: rand(0, Math.PI * 2), vr: rand(-0.2, 0.2),
      tilt: rand(0, Math.PI * 2),
      color: pick(CF_COLORS),
      round: Math.random() < 0.2
    });
  }
  function confettiBurst(x, y, count) {
    for (let i = 0; i < count; i++) {
      const a = rand(-Math.PI * 0.95, -Math.PI * 0.05);
      const s = rand(4, 13);
      makeConfetti(x, y, Math.cos(a) * s, Math.sin(a) * s);
    }
    startLoop();
  }
  function confettiRain(count) {
    for (let i = 0; i < count; i++) makeConfetti(rand(0, W), -20, rand(-1.5, 1.5), rand(1.5, 4));
    startLoop();
  }
  function confettiStream(ms) {
    confettiStreamUntil = performance.now() + ms;
    startLoop();
  }

  function tick() {
    /* fireworks layer (fade trails but stay transparent) */
    fwCtx.globalCompositeOperation = 'destination-out';
    fwCtx.fillStyle = 'rgba(0,0,0,0.22)';
    fwCtx.fillRect(0, 0, W, H);
    fwCtx.globalCompositeOperation = 'lighter';

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy; r.vy *= 0.985;
      fwCtx.fillStyle = 'rgba(' + r.color + ',0.95)';
      fwCtx.beginPath(); fwCtx.arc(r.x, r.y, 2.2, 0, Math.PI * 2); fwCtx.fill();
      if (r.y <= r.ty || r.vy > -2.2) { explode(r.x, r.y, r.color); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy;
      s.vx *= 0.98; s.vy = s.vy * 0.98 + 0.045;
      s.alpha -= s.decay;
      if (s.alpha <= 0) { sparks.splice(i, 1); continue; }
      fwCtx.fillStyle = 'rgba(' + s.color + ',' + s.alpha.toFixed(2) + ')';
      fwCtx.beginPath(); fwCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2); fwCtx.fill();
    }

    /* confetti layer */
    cfCtx.clearRect(0, 0, W, H);
    if (performance.now() < confettiStreamUntil) {
      for (let k = 0; k < 2; k++) makeConfetti(rand(0, W), -15, rand(-1.5, 1.5), rand(1.5, 4));
    }
    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const p = confettiPieces[i];
      p.vy = Math.min(p.vy + 0.06, 4.2);
      p.vx *= 0.99;
      p.tilt += 0.06;
      p.x += p.vx + Math.sin(p.tilt) * 0.9;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.y > H + 30) { confettiPieces.splice(i, 1); continue; }
      cfCtx.save();
      cfCtx.translate(p.x, p.y);
      cfCtx.rotate(p.rot);
      cfCtx.fillStyle = p.color;
      if (p.round) { cfCtx.beginPath(); cfCtx.arc(0, 0, p.h * 0.7, 0, Math.PI * 2); cfCtx.fill(); }
      else { cfCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.tilt)) + 1); }
      cfCtx.restore();
    }

    if (rockets.length || sparks.length || confettiPieces.length || performance.now() < confettiStreamUntil) {
      requestAnimationFrame(tick);
    } else {
      loopRunning = false;
      fwCtx.clearRect(0, 0, W, H);
      cfCtx.clearRect(0, 0, W, H);
    }
  }

  /* a short fireworks show (used on the cake page) */
  let showTimer = null;
  function fireworksShow(durationMs, gapMs) {
    clearInterval(showTimer);
    const end = performance.now() + durationMs;
    launchFirework(); setTimeout(launchFirework, 250);
    showTimer = setInterval(() => {
      if (performance.now() > end) { clearInterval(showTimer); return; }
      launchFirework();
      if (Math.random() < 0.5) setTimeout(launchFirework, 180);
    }, gapMs);
  }

  /* ----------------------------------------------------------
     4. BALLOONS & SMALL POP EFFECTS
     ---------------------------------------------------------- */
  const balloonLayer = $('#balloons');
  const BALLOON_COLORS = ['#ff7eb3', '#ffc4d9', '#f2d7a1', '#e84d8a', '#ff9fc0', '#ffe3ec', '#d4a85a', '#ff5c9d', '#ffb3cd'];

  function spawnBalloon() {
    const b = document.createElement('div');
    b.className = 'balloon';
    const w = rand(38, 78);
    b.style.setProperty('--w', w + 'px');
    b.style.setProperty('--c', pick(BALLOON_COLORS));
    b.style.setProperty('--sway', rand(-50, 50) + 'px');
    b.style.setProperty('--dur', rand(7, 12) + 's');
    b.style.left = rand(-2, 98) + '%';
    balloonLayer.appendChild(b);
    b.addEventListener('animationend', () => b.remove());
  }

  function popHearts(x, y, n) {
    for (let i = 0; i < (n || 6); i++) {
      const s = document.createElement('span');
      s.className = 'pop-heart';
      s.textContent = pick(['💗', '💖', '✨', '💕', '🌸']);
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', rand(-80, 80) + 'px');
      s.style.setProperty('--dy', rand(-120, -40) + 'px');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1100);
    }
  }

  // every button gives a tiny heart pop
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2;
    const y = e.clientY || r.top + r.height / 2;
    popHearts(x, y, 5);
  });

  /* ----------------------------------------------------------
     5. MUSIC – soft romantic loop generated in the browser
        (starts only after the user taps a button)
     ---------------------------------------------------------- */
  const musicBtn = $('#musicBtn');
  const music = { ctx: null, bus: null, timer: null, nextTime: 0, step: 0, on: false, started: false };

  // C – Am – F – G  (warm, romantic progression)
  const CHORDS = [
    [261.63, 329.63, 392.0, 523.25],
    [220.0, 261.63, 329.63, 440.0],
    [174.61, 220.0, 261.63, 349.23],
    [196.0, 246.94, 293.66, 392.0]
  ];
  const PATTERN = [0, 1, 2, 3, 2, 1, 3, 2];
  const NOTE_LEN = 0.42;

  function playNote(freq, t, dur, vol, type) {
    const o = music.ctx.createOscillator();
    const g = music.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(music.bus);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function musicScheduler() {
    const c = music.ctx;
    while (music.nextTime < c.currentTime + 0.8) {
      const pos = music.step % 8;
      const chord = CHORDS[Math.floor(music.step / 8) % CHORDS.length];
      if (pos === 0) {
        [chord[0] / 2, chord[1] / 2, chord[2] / 2].forEach((f) => playNote(f, music.nextTime, NOTE_LEN * 8, 0.05, 'sine'));
      }
      const f = chord[PATTERN[pos]];
      playNote(f, music.nextTime, NOTE_LEN * 3, 0.09, 'triangle');
      if (pos % 4 === 0) playNote(f * 2, music.nextTime + 0.01, NOTE_LEN * 2, 0.025, 'sine');
      music.nextTime += NOTE_LEN;
      music.step++;
    }
  }

  function updateMusicBtn() {
    musicBtn.textContent = music.on ? '🎵' : '🔇';
    musicBtn.classList.toggle('on', music.on);
  }

  function startMusic() {
    if (music.started) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      music.ctx = ctx;

      const master = ctx.createGain(); master.gain.value = 0.35; master.connect(ctx.destination);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.connect(master);
      music.bus = ctx.createGain(); music.bus.gain.value = 0.6; music.bus.connect(lp);

      // soft echo
      const delay = ctx.createDelay(1.0); delay.delayTime.value = 0.38;
      const fb = ctx.createGain(); fb.gain.value = 0.34;
      const wet = ctx.createGain(); wet.gain.value = 0.45;
      music.bus.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(lp);

      music.nextTime = ctx.currentTime + 0.1;
      music.timer = setInterval(musicScheduler, 200);
      music.started = true;
      music.on = true;
      if (ctx.state === 'suspended') ctx.resume();
      updateMusicBtn();
    } catch (err) { /* audio not supported – the site still works */ }
  }

  function toggleMusic() {
    if (!music.started) { startMusic(); return; }
    if (music.on) { music.ctx.suspend(); music.on = false; }
    else { music.ctx.resume(); music.on = true; }
    updateMusicBtn();
  }
  musicBtn.addEventListener('click', toggleMusic);

  /* ----------------------------------------------------------
     6. PAGE NAVIGATION & PROGRESS BAR
     ---------------------------------------------------------- */
  const progressFill = $('#progressFill');
  const progressLabel = $('#progressLabel');
  const veil = $('#veil');
  let current = 1;
  let busy = false;
  let petalTimer = null;

  function updateProgress() {
    progressFill.style.width = (current / TOTAL_PAGES) * 100 + '%';
    progressLabel.textContent = 'Step ' + current + ' of ' + TOTAL_PAGES;
  }

  function onLeave(n) {
    if (n === 5) { clearInterval(petalTimer); petalTimer = null; }
    if (n === 6) stopCelebration();
  }
  function onEnter(n) {
    if (n === 5 && !petalTimer) petalTimer = setInterval(() => spawnFloater(PETALS), 380);
    if (n === 6) resetGift();
  }

  function goTo(n) {
    if (busy || n === current || n < 1 || n > TOTAL_PAGES) return;
    busy = true;
    const from = pages[current - 1];
    const to = pages[n - 1];
    const prev = current;

    veil.classList.remove('flash'); void veil.offsetWidth; veil.classList.add('flash');
    from.classList.add('leaving');
    onLeave(prev);

    setTimeout(() => {
      from.classList.remove('active', 'leaving');
      to.classList.add('active', 'entering');
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      current = n;
      updateProgress();
      onEnter(n);
      setTimeout(() => { to.classList.remove('entering'); busy = false; }, 1000);
    }, 450);
  }

  // delegated navigation buttons
  document.addEventListener('click', (e) => {
    const next = e.target.closest('[data-next]');
    const back = e.target.closest('[data-back]');
    if (next) {
      if (next.id === 'startBtn') startMusic();   // music only after user interaction
      goTo(current + 1);
    } else if (back) {
      goTo(current - 1);
    }
  });

  /* ----------------------------------------------------------
     7. PAGE 1 – CALENDAR (December 2026)
     ---------------------------------------------------------- */
  function buildCalendar() {
    const grid = $('#calGrid');
    const year = 2026, month = 11;                       // month index 11 = December
    const firstWeekday = new Date(year, month, 1).getDay(); // 0 = Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let html = '';
    for (let i = 0; i < firstWeekday; i++) html += '<div class="cal-day empty"></div>';
    for (let d = 1; d <= daysInMonth; d++) {
      const isSunday = new Date(year, month, d).getDay() === 0;
      const cls = 'cal-day' + (isSunday ? ' sun' : '');
      if (d === 19) {
        html += '<div class="' + cls + ' special" aria-label="19 December – your special day">' +
                '<b class="special-label">YOUR SPECIAL DAY ✨</b><span class="special-num">19</span></div>';
      } else {
        html += '<div class="' + cls + '" style="--i:' + d + '">' + d + '</div>';
      }
    }
    grid.innerHTML = html;
  }

  /* ----------------------------------------------------------
     8. PAGE 2 – CAKE & CANDLES
     ---------------------------------------------------------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const CANDLE_X = [122, 146, 170, 194, 218];
  const blowBtn = $('#blowBtn');
  const cakeNext = $('#cakeNext');
  const wishMsg = $('#wishMsg');
  const cakeWrap = $('.cake-wrap');
  let blown = false;

  function svgEl(name, attrs) {
    const el = document.createElementNS(SVG_NS, name);
    Object.keys(attrs).forEach((k) => el.setAttribute(k, attrs[k]));
    return el;
  }

  /* piped-cream scallops + little drips along an elliptical tier edge */
  function buildScallops(groupId, cx, cy, rx, ry, count, r, fill) {
    const g = $(groupId);
    g.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const x = cx - rx + (2 * rx * i) / (count - 1);
      const y = cy + ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / rx, 2)));
      if (i % 2 === 0) g.appendChild(svgEl('ellipse', { cx: x, cy: y + r + 2, rx: r * 0.45, ry: r * 1.25, fill: fill }));
      g.appendChild(svgEl('circle', { cx: x, cy: y + 1, r: r, fill: fill }));
    }
  }

  function buildCandles() {
    const g = $('#candles');
    g.innerHTML = '';
    CANDLE_X.forEach((x, i) => {
      g.insertAdjacentHTML('beforeend',
        '<g class="candle">' +
          '<rect x="' + (x - 3.5) + '" y="84" width="7" height="34" rx="2" fill="url(#candleGrad)"/>' +
          '<path d="M' + (x - 3.5) + ' 93 l7 4 M' + (x - 3.5) + ' 102 l7 4 M' + (x - 3.5) + ' 111 l7 4" stroke="#ff7fa8" stroke-width="2" opacity=".85"/>' +
          '<line x1="' + x + '" y1="84" x2="' + x + '" y2="79" stroke="#4a2a2a" stroke-width="1.2"/>' +
          '<g class="flame" data-x="' + x + '">' +
            '<circle class="flame-glow" cx="' + x + '" cy="68" r="17" fill="url(#glowGrad)" style="animation-delay:' + (i * 0.17) + 's"/>' +
            '<path class="flame-body" d="M' + x + ' 79 C ' + (x + 6) + ' 71 ' + (x + 4) + ' 64 ' + x + ' 55 C ' + (x - 4) + ' 64 ' + (x - 6) + ' 71 ' + x + ' 79 Z" fill="url(#flameGrad)" style="animation-delay:' + (i * 0.05) + 's"/>' +
          '</g>' +
        '</g>');
    });
  }

  function makeSmoke(x) {
    const layer = $('#smokeLayer');
    for (let i = 0; i < 3; i++) {
      const c = svgEl('circle', { class: 'smoke', cx: x + rand(-2, 2), cy: 62, r: rand(4, 6.5) });
      c.style.setProperty('--sx', rand(-14, 14) + 'px');
      c.style.animationDelay = i * 0.28 + 's';
      layer.appendChild(c);
      setTimeout(() => c.remove(), 3400);
    }
  }

  function blowCandles() {
    if (blown) return;
    blown = true;
    blowBtn.disabled = true;
    cakeWrap.classList.add('wobble');

    const flames = $$('.flame');
    flames.forEach((f, i) => {
      setTimeout(() => { f.classList.add('out'); makeSmoke(Number(f.dataset.x)); }, i * 170);
    });

    setTimeout(() => {
      const r = cakeWrap.getBoundingClientRect();
      confettiBurst(r.left + r.width / 2, r.top + r.height * 0.35, 120);
      fireworksShow(5200, 520);
      wishMsg.classList.add('show');
      blowBtn.classList.add('hidden');
      cakeNext.classList.remove('hidden');
      cakeNext.classList.add('pop-in');
    }, flames.length * 170 + 600);
  }
  blowBtn.addEventListener('click', blowCandles);

  function resetCake() {
    blown = false;
    cakeWrap.classList.remove('wobble');
    buildCandles();
    $('#smokeLayer').innerHTML = '';
    blowBtn.disabled = false;
    blowBtn.classList.remove('hidden');
    cakeNext.classList.add('hidden');
    cakeNext.classList.remove('pop-in');
    wishMsg.classList.remove('show');
  }

  /* ----------------------------------------------------------
     9. PAGE 3 – QUIZ (6 questions, no wrong answers)
     ---------------------------------------------------------- */
  const qCount = $('#qCount');
  const qDots = $('#qDots');
  const qSwap = $('#qSwap');
  const qText = $('#qText');
  const qOptions = $('#qOptions');
  const qFeedback = $('#qFeedback');
  const quizBody = $('#quizBody');
  const quizDone = $('#quizDone');
  let qIndex = 0;
  let qLocked = false;

  function buildDots() {
    qDots.innerHTML = '';
    QUIZ.forEach(() => { const d = document.createElement('span'); d.className = 'q-dot'; qDots.appendChild(d); });
  }

  function renderQuestion() {
    const item = QUIZ[qIndex];
    qCount.textContent = 'Question ' + (qIndex + 1) + ' of ' + QUIZ.length;
    $$('.q-dot', qDots).forEach((d, i) => {
      d.classList.toggle('done', i < qIndex);
      d.classList.toggle('now', i === qIndex);
    });
    qText.textContent = item.q;
    qOptions.innerHTML = '';
    item.opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.textContent = o[0];
      b.style.setProperty('--i', i);
      b.addEventListener('click', (e) => chooseOption(i, b, e));
      qOptions.appendChild(b);
    });
    qFeedback.classList.remove('show');
    qFeedback.textContent = '';
    qLocked = false;
    qSwap.classList.remove('swap-out');
    qSwap.classList.add('swap-in');
  }

  function chooseOption(i, btn, e) {
    if (qLocked) return;
    qLocked = true;
    btn.classList.add('picked');
    $$('.opt', qOptions).forEach((o) => { o.disabled = true; if (o !== btn) o.classList.add('dim'); });
    qFeedback.textContent = QUIZ[qIndex].opts[i][1];
    qFeedback.classList.add('show');
    const r = btn.getBoundingClientRect();
    popHearts(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, 8);

    setTimeout(() => {
      if (qIndex < QUIZ.length - 1) {
        qSwap.classList.remove('swap-in');
        qSwap.classList.add('swap-out');
        setTimeout(() => { qIndex++; renderQuestion(); }, 400);
      } else {
        finishQuiz();
      }
    }, 2100);
  }

  function finishQuiz() {
    $$('.q-dot', qDots).forEach((d) => { d.classList.remove('now'); d.classList.add('done'); });
    qSwap.classList.remove('swap-in');
    qSwap.classList.add('swap-out');
    setTimeout(() => {
      quizBody.classList.add('hidden');
      quizDone.classList.remove('hidden');
      const r = quizDone.getBoundingClientRect();
      confettiBurst(r.left + r.width / 2, r.top + 60, 70);
    }, 400);
  }

  function resetQuiz() {
    qIndex = 0;
    quizBody.classList.remove('hidden');
    quizDone.classList.add('hidden');
    renderQuestion();
  }

  /* ----------------------------------------------------------
     10. PAGE 4 – GALLERY & LIGHTBOX
     Image files go in the "images" folder: 1.jpg … 5.jpg
     ---------------------------------------------------------- */
  const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG', 'WEBP'];
  const photos = $$('.photo');
  const lightbox = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbCap = $('#lbCap');
  let lbIndex = 0;

  function placeholderFor(n) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="600" viewBox="0 0 480 600">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc4d9"/><stop offset="1" stop-color="#e84d8a"/></linearGradient></defs>' +
      '<rect width="480" height="600" fill="url(#g)"/>' +
      '<text x="240" y="290" font-size="110" text-anchor="middle">💗</text>' +
      '<text x="240" y="380" font-size="34" text-anchor="middle" fill="#fff" font-family="Georgia,serif">Photo ' + n + '</text>' +
      '<text x="240" y="425" font-size="20" text-anchor="middle" fill="#fff" opacity=".85" font-family="Georgia,serif">images/' + n + '.jpg</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function initGalleryImages() {
    photos.forEach((fig) => {
      const img = $('img', fig);
      const base = img.dataset.base;
      img.dataset.try = '0';
      const fallback = () => {
        const n = Number(img.dataset.try) + 1;
        img.dataset.try = String(n);
        if (n < EXTENSIONS.length) img.src = 'images/' + base + '.' + EXTENSIONS[n];
        else { img.onerror = null; img.src = placeholderFor(base); }
      };
      img.addEventListener('error', fallback);
      if (img.complete && img.naturalWidth === 0) fallback();
    });
  }

  function showLightbox(i) {
    lbIndex = (i + photos.length) % photos.length;
    const fig = photos[lbIndex];
    lbImg.src = $('img', fig).currentSrc || $('img', fig).src;
    lbImg.alt = $('img', fig).alt;
    lbCap.textContent = $('figcaption', fig).textContent;
  }
  function openLightbox(i) {
    showLightbox(i);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
  }
  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
  }

  photos.forEach((fig, i) => {
    fig.addEventListener('click', () => openLightbox(i));
    fig.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); } });
  });
  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbPrev').addEventListener('click', () => showLightbox(lbIndex - 1));
  $('#lbNext').addEventListener('click', () => showLightbox(lbIndex + 1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showLightbox(lbIndex - 1);
    if (e.key === 'ArrowRight') showLightbox(lbIndex + 1);
  });
  // swipe on phones
  let touchX = null;
  lightbox.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showLightbox(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });

  /* ----------------------------------------------------------
     11. PAGE 5 – ENVELOPE & LETTER
     ---------------------------------------------------------- */
  const envelope = $('#envelope');
  const envStage = $('#envStage');
  const openLetterBtn = $('#openLetterBtn');
  const letterCard = $('#letterCard');
  const lastBtn = $('#lastBtn');
  let letterOpened = false;
  let letterTimers = [];

  function openLetter() {
    if (letterOpened) return;
    letterOpened = true;
    openLetterBtn.classList.add('hidden');
    envelope.classList.add('open');
    for (let i = 0; i < 16; i++) setTimeout(() => spawnFloater(PETALS), i * 90);

    letterTimers.push(setTimeout(() => envStage.classList.add('collapsed'), 2400));
    letterTimers.push(setTimeout(() => {
      letterCard.classList.remove('hidden');
      letterCard.classList.add('show');
      letterCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      revealLetterLines();
    }, 3000));
  }

  function revealLetterLines() {
    const lines = $$('.l-line', letterCard);
    lines.forEach((l, i) => letterTimers.push(setTimeout(() => l.classList.add('in'), i * 480 + 300)));
    letterTimers.push(setTimeout(() => {
      lastBtn.classList.remove('hidden');
      lastBtn.classList.add('pop-in');
    }, lines.length * 480 + 900));
  }
  openLetterBtn.addEventListener('click', openLetter);

  function resetLetter() {
    letterOpened = false;
    letterTimers.forEach(clearTimeout); letterTimers = [];
    envelope.classList.remove('open');
    envStage.classList.remove('collapsed');
    openLetterBtn.classList.remove('hidden');
    letterCard.classList.add('hidden');
    letterCard.classList.remove('show');
    $$('.l-line', letterCard).forEach((l) => l.classList.remove('in'));
    lastBtn.classList.add('hidden');
    lastBtn.classList.remove('pop-in');
  }

  /* ----------------------------------------------------------
     12. PAGE 6 – GIFT & GRAND CELEBRATION
     ---------------------------------------------------------- */
  const gift = $('#gift');
  const giftStage = $('#giftStage');
  const revealBtn = $('#revealBtn');
  const celebration = $('#celebration');
  const hbTitle = $('#hbTitle');
  let revealed = false;
  let celeb = { active: false, timers: [], fwTimer: null, floatTimer: null, start: 0 };
  let giftTimers = [];

  function splitLetters(el) {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    let n = 0;
    $$('.line', el).forEach((line) => {
      const words = line.textContent.trim().split(' ');
      line.textContent = '';
      words.forEach((w, wi) => {
        const word = document.createElement('span');
        word.className = 'word';
        Array.from(w).forEach((ch) => {
          const s = document.createElement('span');
          s.className = 'ch';
          s.textContent = ch;
          s.style.setProperty('--n', n++);
          word.appendChild(s);
        });
        line.appendChild(word);
        if (wi < words.length - 1) line.appendChild(document.createTextNode(' '));
      });
    });
  }

  function sparkleBurst() {
    const r = gift.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + 40;
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('span');
      s.className = 'spark-fly';
      s.textContent = pick(['✨', '💖', '⭐', '🎉', '💗', '🌟']);
      s.style.left = cx + 'px';
      s.style.top = cy + 'px';
      const a = rand(Math.PI * 1.05, Math.PI * 1.95);
      const d = rand(90, 230);
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1400);
    }
  }

  function revealSurprise() {
    if (revealed) return;
    revealed = true;
    revealBtn.classList.add('hidden');
    gift.classList.add('shake');

    giftTimers.push(setTimeout(() => {
      gift.classList.remove('shake');
      gift.classList.add('open');
      sparkleBurst();
      const r = gift.getBoundingClientRect();
      confettiBurst(r.left + r.width / 2, r.top + 40, 90);
    }, 700));

    giftTimers.push(setTimeout(() => giftStage.classList.add('fade-out'), 1800));

    giftTimers.push(setTimeout(() => {
      giftStage.classList.add('hidden');
      celebration.classList.remove('hidden');
      celebration.classList.add('show');
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      startCelebration();
    }, 2400));
  }
  revealBtn.addEventListener('click', revealSurprise);

  function startCelebration() {
    celeb.active = true;
    celeb.start = performance.now();
    splitLetters(hbTitle);

    // confetti: burst + falling pink & gold for a while
    confettiBurst(W / 2, H * 0.65, 170);
    confettiStream(10000);

    // hundreds of balloons rising up
    let launched = 0;
    const balloonTimer = setInterval(() => {
      for (let i = 0; i < 5; i++) spawnBalloon();
      launched += 5;
      if (launched >= 200) clearInterval(balloonTimer);
    }, 170);
    celeb.timers.push(balloonTimer);
    celeb.timers.push(setTimeout(() => {
      const steady = setInterval(spawnBalloon, 1100);
      celeb.timers.push(steady);
    }, 30000));

    // fireworks in the background (fast at first, calmer later)
    const loopFw = () => {
      if (!celeb.active) return;
      launchFirework();
      if (Math.random() < 0.55) setTimeout(launchFirework, 220);
      const gap = performance.now() - celeb.start < 14000 ? 700 : 2200;
      celeb.fwTimer = setTimeout(loopFw, gap);
    };
    loopFw();

    // glowing hearts & stars all around
    celeb.floatTimer = setInterval(() => spawnFloater(CELEB_ICONS), 230);

    // a few more confetti showers later on
    celeb.timers.push(setInterval(() => { if (celeb.active) confettiStream(4000); }, 20000));
  }

  function stopCelebration() {
    celeb.active = false;
    celeb.timers.forEach((t) => { clearInterval(t); clearTimeout(t); });
    celeb.timers = [];
    clearTimeout(celeb.fwTimer);
    clearInterval(celeb.floatTimer);
    confettiStreamUntil = 0;
    $$('.balloon', balloonLayer).forEach((b) => b.remove());
  }

  function resetGift() {
    giftTimers.forEach(clearTimeout); giftTimers = [];
    revealed = false;
    gift.classList.remove('shake', 'open');
    giftStage.classList.remove('fade-out', 'hidden');
    revealBtn.classList.remove('hidden');
    celebration.classList.add('hidden');
    celebration.classList.remove('show');
  }

  /* ----------------------------------------------------------
     13. REPLAY / RESET
     ---------------------------------------------------------- */
  function resetAll() {
    resetCake();
    resetQuiz();
    resetLetter();
    resetGift();
    closeLightbox();
  }

  $('#replayBtn').addEventListener('click', () => {
    stopCelebration();
    goTo(1);
    setTimeout(resetAll, 800);
  });

  /* ----------------------------------------------------------
     14. START-UP
     ---------------------------------------------------------- */
  buildCalendar();
  buildScallops('#scallopsBottom', 170, 195, 125, 18, 19, 9, '#ffd9e6');
  buildScallops('#scallopsTop', 170, 120, 75, 12, 13, 7, '#ffffff');
  buildCandles();
  buildDots();
  renderQuestion();
  initGalleryImages();
  updateProgress();

  let appStarted = false;
  function startApp() {
    if (appStarted) return;
    appStarted = true;
    const loader = $('#loader');
    loader.classList.add('done');
    setTimeout(() => loader.remove(), 900);
    pages[0].classList.add('active', 'entering');
    setTimeout(() => pages[0].classList.remove('entering'), 1100);
  }
  window.addEventListener('load', () => setTimeout(startApp, 2200));
  setTimeout(startApp, 4500);   // safety net if some resource is slow
})();