(() => {
  'use strict';

  const PASSCODE = '3006';
  const screens = [...document.querySelectorAll('.screen')];
  const progress = document.getElementById('progress');
  const soundToggle = document.getElementById('soundToggle');
  let currentScreen = 0;
  let enteredPin = '';
  let audio = null;
  let isMuted = false;

  function goTo(index) {
    if (index < 0 || index >= screens.length || (currentScreen === 0 && index !== 1)) return;
    screens[currentScreen].classList.remove('active');
    screens[index].classList.add('active');
    screens[index].scrollTop = 0;
    currentScreen = index;
    progress.querySelectorAll('button').forEach((button, i) => button.classList.toggle('active', i === index - 1));
  }

  document.querySelectorAll('.next-btn').forEach(button => button.addEventListener('click', () => goTo(currentScreen + 1)));
  document.querySelectorAll('.prev-btn').forEach(button => button.addEventListener('click', () => goTo(currentScreen - 1)));
  progress.querySelectorAll('button').forEach(button => button.addEventListener('click', () => goTo(Number(button.dataset.go))));

  const pinDisplay = document.getElementById('pinDisplay');
  const pinMessage = document.getElementById('pinMessage');
  const pinCells = [...pinDisplay.children];

  function renderPin() {
    pinCells.forEach((cell, i) => cell.classList.toggle('filled', i < enteredPin.length));
    pinDisplay.setAttribute('aria-label', `Passcode, ${enteredPin.length} of 4 digits entered`);
  }

  function handleKey(key) {
    if (key === 'clear') enteredPin = '';
    else if (key === 'back') enteredPin = enteredPin.slice(0, -1);
    else if (/^\d$/.test(key) && enteredPin.length < 4) enteredPin += key;
    renderPin();
    // Keep validation in the click/keypress gesture so browsers allow audio to begin.
    if (enteredPin.length === 4) checkPin();
  }

  function checkPin() {
    if (enteredPin === PASSCODE) {
      pinMessage.textContent = 'That’s the one. Welcome in ♡';
      pinMessage.style.color = 'var(--mint)';
      startMusic();
      burstConfetti(170);
      progress.hidden = false;
      soundToggle.hidden = false;
      window.setTimeout(() => goTo(1), 700);
    } else {
      pinMessage.textContent = 'Not quite—try the date that matters.';
      pinDisplay.classList.add('error');
      enteredPin = '';
      window.setTimeout(() => { pinDisplay.classList.remove('error'); renderPin(); }, 420);
    }
  }

  document.querySelectorAll('[data-key]').forEach(button => button.addEventListener('click', () => handleKey(button.dataset.key)));
  window.addEventListener('keydown', event => {
    if (currentScreen !== 0) return;
    if (/^\d$/.test(event.key)) handleKey(event.key);
    else if (event.key === 'Backspace') handleKey('back');
    else if (event.key === 'Escape') handleKey('clear');
  });

  // A small, original generative lullaby. No external audio file is required.
  function createMusic() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = .075;
    master.connect(ctx.destination);
    const notes = [261.63, 329.63, 392, 493.88, 440, 392, 329.63, 293.66, 349.23, 440, 523.25, 392];
    let step = 0;
    let timer = null;

    const playNote = () => {
      if (isMuted || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notes[step++ % notes.length];
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(.32, now + .08);
      gain.gain.exponentialRampToValueAtTime(.001, now + 1.35);
      osc.connect(gain); gain.connect(master); osc.start(now); osc.stop(now + 1.4);
      if (step % 2 === 1) {
        const bass = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bass.type = 'triangle'; bass.frequency.value = osc.frequency.value / 2;
        bassGain.gain.setValueAtTime(.06, now); bassGain.gain.exponentialRampToValueAtTime(.001, now + 1.8);
        bass.connect(bassGain); bassGain.connect(master); bass.start(now); bass.stop(now + 1.9);
      }
    };
    return {
      start() { ctx.resume(); playNote(); if (!timer) timer = setInterval(playNote, 720); },
      mute(value) { master.gain.setTargetAtTime(value ? 0 : .075, ctx.currentTime, .08); },
      stop() { if (timer) clearInterval(timer); timer = null; ctx.close(); }
    };
  }

  function startMusic() { if (!audio) audio = createMusic(); if (audio) audio.start(); }
  soundToggle.addEventListener('click', () => {
    isMuted = !isMuted;
    if (audio) audio.mute(isMuted);
    soundToggle.classList.toggle('muted', isMuted);
    soundToggle.querySelector('.sound-label').textContent = isMuted ? 'Sound off' : 'Sound on';
    soundToggle.setAttribute('aria-label', isMuted ? 'Unmute music' : 'Mute music');
  });

  const gifts = [...document.querySelectorAll('.gift')];
  const giftReveal = document.getElementById('giftReveal');
  const giftsNext = document.querySelector('.gifts-next');
  gifts.forEach(gift => gift.addEventListener('click', () => {
    if (gift.classList.contains('open')) return;
    gift.classList.add('open');
    gift.setAttribute('aria-label', `Gift opened: ${gift.dataset.digit}`);
    const opened = gifts.filter(item => item.classList.contains('open'));
    giftReveal.textContent = opened.length === gifts.length ? '3 · 0 · 0 · 6 — the little code that unlocked all this.' : `${opened.length} of 4 gifts opened`;
    if (opened.length === gifts.length) { giftsNext.disabled = false; burstConfetti(80); }
  }));

  const cake = document.getElementById('cake');
  const cakeNext = document.querySelector('.cake-next');
  const micStatus = document.getElementById('micStatus');
  let micStream = null;

  function blowCandles() {
    if (cake.classList.contains('blown')) return;
    cake.classList.add('blown');
    cake.setAttribute('aria-label', 'Birthday cake with candles blown out');
    cakeNext.disabled = false;
    micStatus.textContent = 'Wish made. Keeping it safe ✦';
    burstConfetti(130);
    if (micStream) micStream.getTracks().forEach(track => track.stop());
  }

  cake.addEventListener('click', blowCandles);
  document.getElementById('blowButton').addEventListener('click', blowCandles);
  document.getElementById('micButton').addEventListener('click', async () => {
    if (!navigator.mediaDevices?.getUserMedia) { micStatus.textContent = 'Microphone mode isn’t available here—tap the cake instead.'; return; }
    try {
      micStatus.textContent = 'Listening… take a breath and blow!';
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser(); analyser.fftSize = 256;
      ctx.createMediaStreamSource(micStream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      let loudFrames = 0;
      const listen = () => {
        if (cake.classList.contains('blown')) { ctx.close(); return; }
        analyser.getByteFrequencyData(data);
        const level = data.reduce((a, b) => a + b, 0) / data.length;
        loudFrames = level > 42 ? loudFrames + 1 : Math.max(0, loudFrames - 1);
        if (loudFrames > 4) { blowCandles(); ctx.close(); return; }
        requestAnimationFrame(listen);
      };
      listen();
    } catch (_) { micStatus.textContent = 'Microphone permission wasn’t granted—tap the cake instead.'; }
  });

  document.getElementById('replayButton').addEventListener('click', () => {
    gifts.forEach(gift => gift.classList.remove('open'));
    giftsNext.disabled = true; giftReveal.textContent = 'A familiar number is hiding here…';
    cake.classList.remove('blown'); cakeNext.disabled = true; micStatus.textContent = '';
    goTo(1);
  });

  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  let pieces = [];
  function burstConfetti(count) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    canvas.style.width = `${innerWidth}px`; canvas.style.height = `${innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colors = ['#ec8d86', '#f7efd9', '#8fc6a8', '#f3c45d', '#ffffff'];
    pieces = Array.from({ length: count }, () => ({
      x: innerWidth / 2 + (Math.random() - .5) * 180, y: innerHeight * .42,
      vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 4,
      gravity: .18 + Math.random() * .12, rotation: Math.random() * Math.PI,
      spin: (Math.random() - .5) * .22, size: 5 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)], life: 1
    }));
    requestAnimationFrame(drawConfetti);
  }
  function drawConfetti() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    pieces.forEach(p => {
      p.x += p.vx; p.vy += p.gravity; p.y += p.vy; p.rotation += p.spin; p.life -= .006;
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
      ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * .66); ctx.restore();
    });
    pieces = pieces.filter(p => p.life > 0 && p.y < innerHeight + 40);
    if (pieces.length) requestAnimationFrame(drawConfetti); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  }
})();
