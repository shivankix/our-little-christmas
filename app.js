import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Hooks the 3D scene replaces once it is ready. */
const FX = {
  burst() {},
  letterBurst() {},
  openGift() {},
  shootStar() {},
  zoom() {},
  reset() {},
  setSnow() {},
  setPaused() {},
  addHearts() {},
};

const GIFTS = {
  promise: {
    theme: 'promise',
    accentClass: 'hotspot--red',
    icon: 'icon-promise',
    kicker: 'Gift 01 · For every day after today',
    title: 'A promise, tied in gold',
    tagline: 'For all the days after today — and every quiet, ordinary Tuesday in between.',
    message: 'I promise to keep choosing you — on the sparkling days and the quiet ones. I promise to listen, to laugh with you, to cheer for your dreams, and to be a soft place to land. If I ever get it wrong, I’ll keep learning how to love you better. You’ll never have to wonder where you stand with me.',
    closing: 'Always in your corner, Divya. ♡',
    palette: ['#ffe4aa', '#f3b06c', '#ffd9d0', '#fff6df'],
  },
  words: {
    theme: 'words',
    accentClass: 'hotspot--green',
    icon: 'icon-words',
    kicker: 'Gift 02 · For whenever you forget',
    title: 'A few reasons I adore you',
    tagline: 'A little collection of the ways you make my world softer and brighter.',
    message: 'Divya, you are the warm light I look for at the end of every day. I adore your laugh, your soft heart, and the way you make ordinary moments feel like something worth keeping. You are kind, clever, beautiful — and so easy to love. Being loved by you is my favorite part of every single day, and getting to love you back is the best gift I’ve ever been given.',
    closing: 'You are so deeply loved, Divya. ♡',
    palette: ['#ffd3d7', '#ffe7bb', '#b8f0d5', '#fff7e8'],
  },
  memory: {
    theme: 'memory',
    accentClass: 'hotspot--blue',
    icon: 'icon-memory',
    kicker: 'Gift 03 · For our first two months',
    title: 'Our little memory jar',
    tagline: 'A cozy place for every moment we’ve shared — and every one still to come.',
    message: 'Two months of you, Divya, and already my heart is full of favorite moments. The long talks, the silly jokes, the quiet comfort of simply being near you. I’m keeping every one of them safe in this little jar. These two months are only the opening page. I can’t wait to collect a whole lifetime of ordinary, wonderful memories with you.',
    closing: 'Here’s to everything still to come, Divya. ♡',
    palette: ['#cfe1ff', '#ffe6b8', '#f6c3d0', '#fff7e8'],
  },
  ordinary: {
    theme: 'ordinary',
    icon: 'icon-tea',
    kicker: 'Gift 04 · For every ordinary day',
    title: 'The terribly unremarkable things',
    tagline: 'Grocery lists, misplaced keys, and half-finished cups of tea.',
    message: 'Divya, I want the terribly unremarkable things with you. The grocery lists, the misplaced keys, the half-finished cups of tea that go cold because we became too busy talking. I want to know what you look like when you have just woken up, before the world has asked anything of you. I want to be there on the days when nothing particularly wonderful happens — because with you, even an uneventful Wednesday feels like a life worth writing poetry about.',
    closing: 'You have made a home out of the little things, Divya. ♡',
    palette: ['#ffd3dc', '#ffe6b8', '#cfe0ff', '#fff7e8'],
  },
  little: {
    theme: 'little',
    icon: 'icon-spark',
    kicker: 'Gift 05 · For when you wonder what I see in you',
    title: 'A thousand little things',
    tagline: 'It is never just one thing. It is all of them, together.',
    message: 'It isn’t one thing. It is the accumulation of a thousand little things. The way your voice changes when you are excited. The expression on your face when you are trying very hard not to laugh. The way your eyes light up when you speak about something you love. You needn’t perform loveliness for me. You could simply exist, and I would still spend my days wondering how I got so impossibly lucky.',
    closing: 'You are my favourite interruption, Divya. ♡',
    palette: ['#dcd4ff', '#ffd9e2', '#ffe8bf', '#fff7e8'],
  },
  forever: {
    theme: 'forever',
    icon: 'icon-moon',
    kicker: 'Gift 06 · For all the days I still want with you',
    title: 'One more ordinary day',
    tagline: 'A thousand years would not be enough. I would still ask for one more.',
    message: 'I think I could be given a thousand years and still find myself asking for one more day. Just one more ordinary, unremarkable day with you. I want to be there for your triumphs, and even more for your defeats. I want all the little lives hidden inside one lifetime — the mornings, the stories, the quiet afternoons of doing absolutely nothing. I cannot imagine a single version of forever that does not have you in it.',
    closing: 'Ridiculously, helplessly yours, Divya. ♡',
    palette: ['#ffe0ab', '#cfe0ff', '#ffd3dc', '#fff7e8'],
  },
};
const GIFT_ORDER = ['promise', 'words', 'memory'];
const GIFT_DIALOG_ORDER = ['promise', 'words', 'memory', 'ordinary', 'little', 'forever'];

/* ---------- Toast ---------- */
const toast = $('#toast');
const toastText = $('#toastText');
let toastTimer = 0;
function showToast(message, duration = 2800) {
  if (!toast || !toastText) return;
  toastText.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), duration);
}

/* ---------- Hearts and little love notes on the page ---------- */
const loveLayer = $('#loveLayer');
const heartColors = ['#f7b4be', '#ffd18a', '#fff0dc', '#f58ea4', '#f9c9d3', '#ffe1b0'];

function buildLoveStrip() {
  const track = $('#loveStrip');
  if (!track) return;
  const notes = ['I love you, Divya', 'my favorite person', 'two months & counting', 'I love you, Divya', 'Divya & me, always', 'merry Christmas, Divya', 'I love you, Divya', 'every day with you'];
  const makeGroup = () => {
    const group = document.createElement('div');
    group.className = 'love-strip-group';
    for (let round = 0; round < 2; round += 1) {
      notes.forEach((text, index) => {
        const item = document.createElement('span');
        item.textContent = text;
        const heart = document.createElement('i');
        heart.textContent = index % 2 === 0 ? '♥' : '✧';
        item.append(heart);
        group.append(item);
      });
    }
    return group;
  };
  track.replaceChildren(makeGroup(), makeGroup());
}

function buildFloatingHearts() {
  if (!loveLayer || reducedMotion) return;
  const count = window.innerWidth < 700 ? 9 : 15;
  const glyphs = ['♥', '♡', '❤'];
  for (let i = 0; i < count; i += 1) {
    const heart = document.createElement('span');
    heart.className = 'float-heart';
    heart.textContent = glyphs[i % 3];
    heart.style.setProperty('--x', (4 + Math.random() * 92).toFixed(1) + '%');
    heart.style.setProperty('--s', (11 + Math.random() * 15).toFixed(1) + 'px');
    heart.style.setProperty('--c', heartColors[i % heartColors.length]);
    heart.style.setProperty('--dur', (15 + Math.random() * 13).toFixed(1) + 's');
    heart.style.setProperty('--delay', (-Math.random() * 24).toFixed(1) + 's');
    heart.style.setProperty('--sway', (14 + Math.random() * 30).toFixed(0) + 'px');
    heart.style.setProperty('--o', (0.45 + Math.random() * 0.4).toFixed(2));
    loveLayer.append(heart);
  }
}

let popLayer = null;
function spawnHeartPop(clientX, clientY, count = 8) {
  if (reducedMotion || count <= 0) return;
  if (!popLayer || !popLayer.isConnected) {
    popLayer = document.createElement('div');
    popLayer.className = 'heart-pop-layer';
    popLayer.setAttribute('aria-hidden', 'true');
    document.body.append(popLayer);
  }
  if (popLayer.childElementCount > 60) return;
  const glyphs = ['♥', '♡', '❤', '✦'];
  for (let i = 0; i < count; i += 1) {
    const heart = document.createElement('span');
    heart.className = 'pop-heart';
    heart.textContent = glyphs[(i + Math.floor(Math.random() * 3)) % glyphs.length];
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.7;
    const reach = 38 + Math.random() * 62;
    heart.style.setProperty('--x', (clientX + (Math.random() - 0.5) * 16).toFixed(0) + 'px');
    heart.style.setProperty('--y', (clientY + (Math.random() - 0.5) * 14).toFixed(0) + 'px');
    heart.style.setProperty('--dx', (Math.cos(angle) * reach * (0.6 + Math.random() * 0.6)).toFixed(0) + 'px');
    heart.style.setProperty('--dy', (Math.sin(angle) * reach - 34).toFixed(0) + 'px');
    heart.style.setProperty('--rot', ((Math.random() - 0.5) * 50).toFixed(0) + 'deg');
    heart.style.setProperty('--s', (12 + Math.random() * 14).toFixed(0) + 'px');
    heart.style.setProperty('--c', heartColors[i % heartColors.length]);
    heart.style.setProperty('--dur', (0.8 + Math.random() * 0.5).toFixed(2) + 's');
    heart.addEventListener('animationend', () => heart.remove(), { once: true });
    popLayer.append(heart);
  }
}

/* ---------- Small snow falling over the whole page ---------- */
let pageSnowLayer = null;
function buildPageSnow() {
  if (!pageSnowLayer || !pageSnowLayer.isConnected) {
    pageSnowLayer = document.createElement('div');
    pageSnowLayer.className = 'page-snow';
    pageSnowLayer.setAttribute('aria-hidden', 'true');
    document.body.append(pageSnowLayer);
  }
  if (reducedMotion || pageSnowLayer.childElementCount) return;
  const count = window.innerWidth < 700 ? 24 : 44;
  const glyphs = ['❄', '✦'];
  for (let i = 0; i < count; i += 1) {
    const flake = document.createElement('span');
    const isGlyph = i % 4 === 3;
    flake.className = isGlyph ? 'snowflake snowflake--glyph' : 'snowflake';
    if (isGlyph) flake.textContent = glyphs[i % glyphs.length];
    flake.style.setProperty('--x', (Math.random() * 100).toFixed(2) + '%');
    flake.style.setProperty('--s', (isGlyph ? 8 + Math.random() * 7 : 2.5 + Math.random() * 4).toFixed(1) + 'px');
    flake.style.setProperty('--dur', (16 + Math.random() * 20).toFixed(1) + 's');
    flake.style.setProperty('--delay', (-Math.random() * 36).toFixed(1) + 's');
    flake.style.setProperty('--sway', (14 + Math.random() * 34).toFixed(0) + 'px');
    flake.style.setProperty('--o', (0.35 + Math.random() * 0.5).toFixed(2));
    pageSnowLayer.append(flake);
  }
}
function setPageSnow(value) {
  if (!pageSnowLayer) return;
  pageSnowLayer.classList.toggle('is-off', !value);
}

/* ---------- Hearts that follow the cursor ---------- */
let cursorHeartLayer = null;
let lastCursorHeart = 0;
function spawnCursorHeart(x, y) {
  if (reducedMotion) return;
  const now = performance.now();
  if (now - lastCursorHeart < 64) return;
  lastCursorHeart = now;
  if (!cursorHeartLayer || !cursorHeartLayer.isConnected) {
    cursorHeartLayer = document.createElement('div');
    cursorHeartLayer.className = 'cursor-heart-layer';
    cursorHeartLayer.setAttribute('aria-hidden', 'true');
    document.body.append(cursorHeartLayer);
  }
  if (cursorHeartLayer.childElementCount > 26) return;
  const heart = document.createElement('span');
  heart.className = 'cursor-heart';
  heart.textContent = Math.random() > 0.35 ? '♥' : '♡';
  heart.style.setProperty('--x', (x + (Math.random() - 0.5) * 10).toFixed(0) + 'px');
  heart.style.setProperty('--y', (y + (Math.random() - 0.5) * 8).toFixed(0) + 'px');
  heart.style.setProperty('--dx', ((Math.random() - 0.5) * 34).toFixed(0) + 'px');
  heart.style.setProperty('--s', (9 + Math.random() * 7).toFixed(0) + 'px');
  heart.style.setProperty('--c', heartColors[Math.floor(Math.random() * heartColors.length)]);
  heart.style.setProperty('--dur', (0.85 + Math.random() * 0.5).toFixed(2) + 's');
  heart.addEventListener('animationend', () => heart.remove(), { once: true });
  cursorHeartLayer.append(heart);
}
document.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch') return;
  spawnCursorHeart(event.clientX, event.clientY);
}, { passive: true });

/* ---------- A little sparkle on every click ---------- */
let clickRingLayer = null;
document.addEventListener('pointerdown', (event) => {
  if (event.button > 0) return;
  spawnHeartPop(event.clientX, event.clientY, 5);
  if (reducedMotion) return;
  if (!clickRingLayer || !clickRingLayer.isConnected) {
    clickRingLayer = document.createElement('div');
    clickRingLayer.className = 'click-ring-layer';
    clickRingLayer.setAttribute('aria-hidden', 'true');
    document.body.append(clickRingLayer);
  }
  if (clickRingLayer.childElementCount > 12) return;
  const ring = document.createElement('span');
  ring.className = 'click-ring';
  ring.style.setProperty('--x', event.clientX.toFixed(0) + 'px');
  ring.style.setProperty('--y', event.clientY.toFixed(0) + 'px');
  ring.addEventListener('animationend', () => ring.remove(), { once: true });
  clickRingLayer.append(ring);
});

FX.addHearts = spawnHeartPop;
buildLoveStrip();
buildFloatingHearts();
buildPageSnow();

/* ---------- Dialogs ---------- */
const letterDialog = $('#letterDialog');
const giftDialog = $('#giftDialog');
const giftCard = $('#giftCard');
let activeGiftKey = 'promise';
let giftOpenTimer = 0;

function anyDialogOpen() {
  return Boolean(letterDialog?.open || giftDialog?.open);
}
function syncScenePause() {
  FX.setPaused(anyDialogOpen());
}
function openLetter() {
  if (!letterDialog || letterDialog.open) return;
  FX.letterBurst();
  FX.addHearts(window.innerWidth / 2, window.innerHeight * 0.3, 12);
  letterDialog.showModal();
  syncScenePause();
}
function closeLetter() {
  if (letterDialog?.open) letterDialog.close();
}
function populateGift(key, animateCard = false) {
  const gift = GIFTS[key];
  if (!gift || !giftCard) return;
  activeGiftKey = key;
  giftCard.dataset.theme = gift.theme;
  $('#giftKicker').textContent = gift.kicker;
  $('#giftTitle').textContent = gift.title;
  $('#giftTagline').textContent = gift.tagline;
  $('#giftMessage').textContent = gift.message;
  $('#giftClosing').textContent = gift.closing;
  const seal = $('#giftSeal');
  seal.replaceChildren();
  const template = document.getElementById(gift.icon);
  if (template) seal.appendChild(template.content.cloneNode(true));
  if (animateCard) {
    giftCard.classList.remove('is-swapping');
    void giftCard.offsetWidth;
    giftCard.classList.add('is-swapping');
  }
  giftDialog.scrollTop = 0;
}
function showGiftDialog(key, animateCard = false) {
  populateGift(key, animateCard);
  if (!giftDialog.open && giftDialog.isConnected && typeof giftDialog.showModal === 'function') {
    giftDialog.showModal();
    FX.addHearts(window.innerWidth / 2, window.innerHeight * 0.26, 10);
    syncScenePause();
  }
}
function openGift(key, delay = 430) {
  if (!GIFTS[key] || anyDialogOpen()) return;
  FX.openGift(key);
  window.clearTimeout(giftOpenTimer);
  giftOpenTimer = window.setTimeout(() => {
    if (!anyDialogOpen()) showGiftDialog(key);
  }, delay);
}
function nextGift() {
  const next = GIFT_DIALOG_ORDER[(GIFT_DIALOG_ORDER.indexOf(activeGiftKey) + 1) % GIFT_DIALOG_ORDER.length];
  FX.openGift(next);
  FX.addHearts(window.innerWidth / 2, window.innerHeight * 0.26, 8);
  showGiftDialog(next, true);
}

$('#openLetterHero')?.addEventListener('click', openLetter);
$('#closeLetter')?.addEventListener('click', closeLetter);
$('#closeLetterBtn')?.addEventListener('click', closeLetter);
$('#closeGift')?.addEventListener('click', () => giftDialog?.close());
$('#closeGiftBtn')?.addEventListener('click', () => giftDialog?.close());
$('#nextGift')?.addEventListener('click', nextGift);
letterDialog?.addEventListener('close', syncScenePause);
giftDialog?.addEventListener('close', syncScenePause);
letterDialog?.addEventListener('click', (event) => { if (event.target === letterDialog) closeLetter(); });
giftDialog?.addEventListener('click', (event) => { if (event.target === giftDialog) giftDialog.close(); });
$$('.gift-card[data-gift]').forEach((card) => {
  card.addEventListener('click', () => openGift(card.dataset.gift, 180));
});
/* ---------- Scene buttons ---------- */
let snowOn = true;
const snowBtn = $('#snowToggle');
const musicBtn = $('#musicToggle');
snowBtn?.addEventListener('click', () => {
  snowOn = !snowOn;
  snowBtn.classList.toggle('is-on', snowOn);
  snowBtn.setAttribute('aria-pressed', String(snowOn));
  snowBtn.setAttribute('aria-label', snowOn ? 'Turn snow off' : 'Turn snow on');
  FX.setSnow(snowOn);
  setPageSnow(snowOn);
  showToast(snowOn ? 'Let it snow ❄' : 'Snow paused');
});
$('#wishToggle')?.addEventListener('click', () => {
  FX.shootStar();
  showToast('Wish sent to the North Star ✦');
});
$('#zoomIn')?.addEventListener('click', () => FX.zoom(0.86));
$('#zoomOut')?.addEventListener('click', () => FX.zoom(1.16));
$('#resetView')?.addEventListener('click', () => FX.reset());

/* ---------- Music box (Jingle Bells, public domain) ---------- */
const SCORE = [
  [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
  [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
  [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
  [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
];
const music = { ctx: null, master: null, delay: null, timer: 0, step: 0, next: 0, on: false, beat: 0.4 };
const noteFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

function initAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const master = ctx.createGain();
  master.gain.value = 0.0001;
  master.connect(ctx.destination);
  const delay = ctx.createDelay(1.2);
  delay.delayTime.value = 0.28;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.24;
  const wet = ctx.createGain();
  wet.gain.value = 0.2;
  master.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(ctx.destination);
  music.ctx = ctx;
  music.master = master;
  music.delay = delay;
  return ctx;
}
function scheduleNote(midi, when, duration, volume) {
  const ctx = music.ctx;
  const base = noteFreq(midi - 12);
  const osc = ctx.createOscillator();
  const shimmer = ctx.createOscillator();
  const gain = ctx.createGain();
  const shine = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = base;
  shimmer.type = 'triangle';
  shimmer.frequency.value = base * 2.003;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(volume, when + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  shine.gain.setValueAtTime(0, when);
  shine.gain.linearRampToValueAtTime(volume * 0.2, when + 0.008);
  shine.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.45);
  osc.connect(gain).connect(music.master);
  shimmer.connect(shine).connect(music.master);
  osc.start(when);
  shimmer.start(when);
  osc.stop(when + duration + 0.05);
  shimmer.stop(when + duration + 0.05);
}
function tickMusic() {
  if (!music.on || !music.ctx) return;
  const ctx = music.ctx;
  while (music.next < ctx.currentTime + 0.3) {
    const [midi, beats] = SCORE[music.step];
    if (midi) scheduleNote(midi, music.next, Math.max(0.85, beats * music.beat * 1.8), 0.09);
    music.next += beats * music.beat;
    music.step = (music.step + 1) % SCORE.length;
  }
}
musicBtn?.addEventListener('click', () => {
  if (!music.on) {
    const ctx = music.ctx || initAudio();
    if (!ctx) { showToast('Music is not supported in this browser'); return; }
    ctx.resume();
    music.on = true;
    music.step = 0;
    music.next = ctx.currentTime + 0.12;
    const now = ctx.currentTime;
    music.master.gain.cancelScheduledValues(now);
    music.master.gain.setValueAtTime(Math.max(0.0001, music.master.gain.value), now);
    music.master.gain.linearRampToValueAtTime(0.9, now + 0.35);
    clearInterval(music.timer);
    music.timer = window.setInterval(tickMusic, 80);
    tickMusic();
    showToast('A little Christmas melody, just for you');
  } else {
    music.on = false;
    clearInterval(music.timer);
    if (music.ctx && music.master) {
      const now = music.ctx.currentTime;
      music.master.gain.cancelScheduledValues(now);
      music.master.gain.setTargetAtTime(0.0001, now, 0.09);
    }
    showToast('Music paused');
  }
  musicBtn.classList.toggle('is-on', music.on);
  musicBtn.setAttribute('aria-pressed', String(music.on));
  musicBtn.setAttribute('aria-label', music.on ? 'Pause music' : 'Play music');
});

/* ============================================================
   3D Christmas wonderland
   ============================================================ */
const compactQuery = window.matchMedia('(max-width: 1000px), (max-aspect-ratio: 6/5)');
let renderer, scene, camera, controls;
let canvas, wrap, hero;
let isCompact = compactQuery.matches;
let sceneReady = false;
let timeNow = 0;
let lastFrame = performance.now();
let paused = false;
let cameraTween = null;
let autoRotateEnabled = !reducedMotion;
let autoResumeAt = 0;
let forcedHover = null;
let lastHover = null;
let activePointers = new Map();
let pointerDownInfo = null;
const pickables = [];
const hotspotItems = [];
const gifts = {};
const reindeerFleet = [];
const wordSprites = [];
const floatingLove = [];
const heartBurstPool = [];
let heartBurstCursor = 0;
const snowLayers = [];
const glowTweens = [];
let starModel, starHover = 0;
let sparkPool, sparkGeo, sparkPositions, sparkColors;
const particles = [];
const MAX_PARTICLES = 360;
let shootingStar = null;
let nextWishAt = 0;
let nextAutoWishAt = 6;
let glowTexture, dotTexture;
const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();

function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.22, 'rgba(255,255,255,.82)');
  grad.addColorStop(0.55, 'rgba(255,255,255,.22)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function makeDotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.5, 'rgba(255,255,255,.8)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function makeGlowSprite(color, scale, opacity) {
  const material = new THREE.SpriteMaterial({
    map: glowTexture,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.setScalar(scale);
  return sprite;
}
function cylinderBetween(a, b, rTop, rBottom, material, radial = 7) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, len, radial), material);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}
function terrainY(x, z) {
  const r = Math.hypot(x, z);
  const base = 0.16 * Math.exp(-(r * r) / 2.6);
  const ripple = 0.22 * Math.sin(x * 0.33 + 1.2) * Math.cos(z * 0.27) * clamp((r - 1.5) / 4, 0, 1);
  return base + ripple - 0.02;
}
function cameraPreset() {
  return isCompact
    ? { pos: new THREE.Vector3(0.45, 5.15, 18.8), target: new THREE.Vector3(0, 3.6, 0) }
    : { pos: new THREE.Vector3(0.3, 5.55, 17.0), target: new THREE.Vector3(0, 3.55, 0), offsetX: -0.195 };
}

function buildSkyTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  const rand = makeRng(2412);
  const sky = g.createLinearGradient(0, 0, 0, 1024);
  sky.addColorStop(0, '#01040f');
  sky.addColorStop(0.32, '#040d28');
  sky.addColorStop(0.58, '#0a1f4a');
  sky.addColorStop(0.78, '#14366f');
  sky.addColorStop(0.92, '#0b2150');
  sky.addColorStop(1, '#060f28');
  g.fillStyle = sky;
  g.fillRect(0, 0, 1024, 1024);
  let neb = g.createRadialGradient(640, 600, 10, 640, 600, 470);
  neb.addColorStop(0, 'rgba(64, 104, 214, .34)');
  neb.addColorStop(0.5, 'rgba(34, 62, 150, .16)');
  neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = neb;
  g.fillRect(0, 0, 1024, 1024);
  neb = g.createRadialGradient(200, 120, 10, 200, 120, 360);
  neb.addColorStop(0, 'rgba(40, 62, 148, .28)');
  neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = neb;
  g.fillRect(0, 0, 1024, 1024);
  neb = g.createRadialGradient(820, 780, 10, 820, 780, 300);
  neb.addColorStop(0, 'rgba(120, 88, 190, .16)');
  neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = neb;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 300; i += 1) {
    const x = rand() * 1024;
    const y = rand() * 640;
    const r = 0.45 + rand() * rand() * 1.7;
    g.globalAlpha = 0.16 + rand() * 0.58;
    g.fillStyle = rand() > 0.82 ? '#ffe8c8' : rand() > 0.5 ? '#e4f2ff' : '#bcd6ff';
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}
function buildSkyAndLights() {
  scene.background = buildSkyTexture();
  const hemi = new THREE.HemisphereLight(0xa6c4ff, 0x17264c, 1.15);
  scene.add(hemi);
  const moonLight = new THREE.DirectionalLight(0xd4e6ff, 2.35);
  moonLight.position.set(5.5, 10, 7);
  moonLight.target.position.set(0, 2, 0);
  moonLight.castShadow = true;
  const size = isCompact ? 1024 : 2048;
  moonLight.shadow.mapSize.set(size, size);
  moonLight.shadow.camera.left = -7;
  moonLight.shadow.camera.right = 7;
  moonLight.shadow.camera.top = 11;
  moonLight.shadow.camera.bottom = -3;
  moonLight.shadow.camera.near = 1;
  moonLight.shadow.camera.far = 30;
  moonLight.shadow.bias = -0.0004;
  moonLight.shadow.normalBias = 0.035;
  moonLight.shadow.radius = 3;
  scene.add(moonLight, moonLight.target);
  const warmFill = new THREE.PointLight(0xffc98a, 50, 17, 2);
  warmFill.position.set(0.2, 3.4, 5.2);
  scene.add(warmFill);
  const giftGlowLight = new THREE.PointLight(0xffbe7d, 14, 7.5, 2);
  giftGlowLight.position.set(-0.1, 1.15, 3.9);
  scene.add(giftGlowLight);
  const starLight = new THREE.PointLight(0xffd28a, 26, 9, 2);
  starLight.position.set(0, 7.15, 1.2);
  scene.add(starLight);

  const stars = new Float32Array(720 * 3);
  const rand = makeRng(88);
  for (let i = 0; i < 720; i += 1) {
    const az = rand() * Math.PI * 2;
    const el = 0.1 + rand() * 1.35;
    const radius = 44 + rand() * 16;
    stars[i * 3] = Math.cos(el) * Math.cos(az) * radius;
    stars[i * 3 + 1] = Math.sin(el) * radius + 1;
    stars[i * 3 + 2] = Math.cos(el) * Math.sin(az) * radius;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(stars, 3));
  const starPoints = new THREE.Points(starGeo, new THREE.PointsMaterial({
    map: glowTexture, color: 0xe8f1ff, size: 0.5, sizeAttenuation: true,
    transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }));
  starPoints.frustumCulled = false;
  scene.add(starPoints);

  const moonCanvas = document.createElement('canvas');
  moonCanvas.width = moonCanvas.height = 256;
  const mg = moonCanvas.getContext('2d');
  const moonGrad = mg.createRadialGradient(88, 82, 8, 128, 128, 150);
  moonGrad.addColorStop(0, '#fffdf2');
  moonGrad.addColorStop(0.55, '#f6e8c8');
  moonGrad.addColorStop(1, '#d8c29c');
  mg.fillStyle = moonGrad;
  mg.fillRect(0, 0, 256, 256);
  mg.fillStyle = 'rgba(150, 130, 104, .13)';
  [[84, 92, 22], [154, 118, 30], [112, 166, 18], [182, 178, 15], [62, 142, 12]].forEach(([x, y, r]) => {
    mg.beginPath(); mg.ellipse(x, y, r, r * 0.8, 0.4, 0, Math.PI * 2); mg.fill();
  });
  const moonTex = new THREE.CanvasTexture(moonCanvas);
  moonTex.colorSpace = THREE.SRGBColorSpace;
  const moonGroup = new THREE.Group();
  moonGroup.position.set(4.85, 8.25, -17.5);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.08, 32, 24), new THREE.MeshBasicMaterial({ map: moonTex, fog: false, toneMapped: false }));
  moonGroup.add(moon);
  const haloBig = makeGlowSprite(0xffe2ae, 8.0, 0.27);
  const haloSmall = makeGlowSprite(0xffedcb, 3.5, 0.38);
  haloBig.position.z = -0.2;
  haloSmall.position.z = -0.1;
  moonGroup.add(haloBig, haloSmall);
  scene.add(moonGroup);
}

function buildGround() {
  const geo = new THREE.CircleGeometry(36, 96);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, Math.hypot(x, z) < 34 ? terrainY(x, z) : terrainY(x, z) - 0.15);
  }
  geo.computeVertexNormals();
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xdce8e9, roughness: 0.93, metalness: 0 });
  const ground = new THREE.Mesh(geo, snowMat);
  ground.receiveShadow = true;
  scene.add(ground);

  const moundMat = new THREE.MeshStandardMaterial({ color: 0xeaf2ef, roughness: 0.95 });
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 18), moundMat);
  mound.scale.set(2.55, 0.32, 2.2);
  mound.position.set(0, 0.03, 0);
  mound.receiveShadow = true;
  scene.add(mound);
  const drifts = [
    [3.25, -0.03, 1.5, 1.45, 0.17, 0.85], [-2.95, -0.03, 1.7, 1.2, 0.2, 0.8],
    [0.1, 0.02, 4.9, 2.4, 0.15, 0.85], [4.4, -0.04, 2.6, 1.3, 0.22, 1.0], [-4.0, -0.04, 2.4, 1.5, 0.2, 0.9],
  ];
  drifts.forEach(([x, y, z, sx, sy, sz]) => {
    const drift = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 12), moundMat);
    drift.position.set(x, y, z);
    drift.scale.set(sx, sy, sz);
    drift.receiveShadow = true;
    scene.add(drift);
  });

  const count = 220;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rand = makeRng(515);
  const sparkColor = new THREE.Color();
  for (let i = 0; i < count; i += 1) {
    const angle = rand() * Math.PI * 2;
    const radius = 1.1 + rand() * 8.5;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    positions[i * 3] = x;
    positions[i * 3 + 1] = terrainY(x, z) + 0.05;
    positions[i * 3 + 2] = z;
    sparkColor.set(rand() > 0.5 ? 0xfff0c7 : 0xdbeeff);
    colors[i * 3] = sparkColor.r;
    colors[i * 3 + 1] = sparkColor.g;
    colors[i * 3 + 2] = sparkColor.b;
  }
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  sgeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const snowGlints = new THREE.Points(sgeo, new THREE.PointsMaterial({
    map: glowTexture, size: 0.09, vertexColors: true, transparent: true, opacity: 0.7,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false,
  }));
  snowGlints.frustumCulled = false;
  scene.add(snowGlints);
  glowTweens.push({ type: 'glints', material: snowGlints.material, base: 0.7 });
}
/* ---------- The fir tree ---------- */
const TIER_RADII = [2.15, 1.88, 1.62, 1.36, 1.1, 0.84, 0.58, 0.32];
const TIER_HEIGHTS = [1.7, 1.6, 1.5, 1.4, 1.3, 1.2, 1.08, 0.92];
const TIER_SPACING = 0.77;
const TIER_BASE_Y = 0.25;
const TIER_COLS = 11;

function tierSurface(tierIndex, v, angle) {
  const radius = TIER_RADII[tierIndex];
  const height = TIER_HEIGHTS[tierIndex];
  const wave = Math.cos(angle * TIER_COLS);
  const grow = Math.pow(v, 1.04);
  const rr = radius * grow * (1 + 0.075 * wave * Math.pow(v, 1.5));
  const droop = (-0.15 * Math.pow(v, 2.2) - 0.11 * wave * Math.pow(v, 2.0)) * (radius / 2.15);
  const y = height * (1 - v) + droop;
  return { r: rr, y };
}
function createTierGeometry(radius, height) {
  const radial = 72;
  const rings = 7;
  const positions = [];
  const colors = [];
  const indices = [];
  const cTop = new THREE.Color('#0a2f28');
  const cBottom = new THREE.Color('#1b5a47');
  const cTip = new THREE.Color('#4d9774');
  const c = new THREE.Color();
  for (let iy = 0; iy <= rings; iy += 1) {
    const v = iy / rings;
    for (let ia = 0; ia <= radial; ia += 1) {
      const angle = (ia / radial) * Math.PI * 2;
      const wave = Math.cos(angle * TIER_COLS);
      const grow = Math.pow(v, 1.04);
      const rr = radius * grow * (1 + 0.075 * wave * Math.pow(v, 1.5));
      const droop = (-0.15 * Math.pow(v, 2.2) - 0.11 * wave * Math.pow(v, 2.0)) * (radius / 2.15);
      positions.push(Math.cos(angle) * rr, height * (1 - v) + droop, Math.sin(angle) * rr);
      c.copy(cTop).lerp(cBottom, Math.pow(v, 1.25));
      if (v > 0.55) c.lerp(cTip, (v - 0.55) * 0.72 * (0.35 + 0.65 * Math.max(0, wave)));
      colors.push(c.r, c.g, c.b);
    }
  }
  for (let iy = 0; iy < rings; iy += 1) {
    for (let ia = 0; ia < radial; ia += 1) {
      const a = iy * (radial + 1) + ia;
      const d = iy * (radial + 1) + ia + 1;
      const b = (iy + 1) * (radial + 1) + ia;
      const c2 = (iy + 1) * (radial + 1) + ia + 1;
      indices.push(a, d, b, d, c2, b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildTree() {
  const tree = new THREE.Group();
  tree.name = 'fir-tree';
  tree.position.y = 0.08;
  scene.add(tree);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6f4631, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.36, 1.25, 12), trunkMat);
  trunk.position.y = 0.5;
  trunk.castShadow = true;
  tree.add(trunk);

  const tierMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0.02, side: THREE.DoubleSide });
  for (let i = 0; i < TIER_RADII.length; i += 1) {
    const geo = createTierGeometry(TIER_RADII[i], TIER_HEIGHTS[i]);
    const tier = new THREE.Mesh(geo, tierMat);
    tier.position.y = TIER_BASE_Y + i * TIER_SPACING;
    tier.rotation.y = i * 0.63;
    tier.castShadow = true;
    tier.receiveShadow = true;
    tree.add(tier);
  }

  /* Words woven into the tree: I love you, over and over. */
  const palette = [
    { glow: '#ffb957', core: '#fff3cd' },
    { glow: '#ff7f98', core: '#ffe4e7' },
    { glow: '#5ed8ac', core: '#e5fff2' },
  ];
  const wordTex = palette.map(({ glow, core }) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 144;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 144);
    g.font = 'italic 600 82px "Cormorant Garamond", Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = glow;
    g.shadowBlur = 25;
    g.fillStyle = glow;
    g.fillText('I love you', 256, 76);
    g.fillText('I love you', 256, 76);
    g.shadowBlur = 8;
    g.fillStyle = core;
    g.fillText('I love you', 256, 77);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  });
  const counts = [8, 8, 7, 7, 6, 5, 4, 3];
  const golden = 2.39996;
  const rand = makeRng(1202);
  let wordIndex = 0;
  for (let i = 0; i < TIER_RADII.length; i += 1) {
    const skirtY = TIER_BASE_Y + i * TIER_SPACING;
    for (let k = 0; k < counts[i]; k += 1) {
      const v = 0.84 - (k / counts[i]) * 0.3 + rand() * 0.06;
      const angle = wordIndex * golden + i * 0.37 + 0.35;
      const sur = tierSurface(i, v, angle);
      const r = sur.r * 1.085 + 0.115;
      const material = new THREE.SpriteMaterial({
        map: wordTex[wordIndex % 3],
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        opacity: 0.96,
      });
      const sprite = new THREE.Sprite(material);
      const width = Math.max(0.92, 1.28 - i * 0.06);
      sprite.scale.set(width, width * 0.285, 1);
      const wx = Math.cos(angle) * r;
      const wy = skirtY + sur.y + 0.055;
      const wz = Math.sin(angle) * r;
      sprite.position.set(wx, wy, wz);
      sprite.renderOrder = 4;
      tree.add(sprite);
      wordSprites.push({
        sprite, material, base: 0.86 + rand() * 0.14, phase: rand() * Math.PI * 2,
        x: wx, y: wy + 0.08, z: wz, nx: Math.cos(angle), nz: Math.sin(angle),
      });
      wordIndex += 1;
    }
  }

  /* Fairy-light dots along the branch tips. */
  const lp = [];
  const lc = [];
  const colors = [new THREE.Color('#ffd17a'), new THREE.Color('#fff2cf'), new THREE.Color('#ff9eab')];
  for (let i = 0; i < TIER_RADII.length; i += 1) {
    const skirtY = TIER_BASE_Y + i * TIER_SPACING;
    const count = 17 - i;
    for (let k = 0; k < count; k += 1) {
      const angle = (k / count) * Math.PI * 2 + i * 1.17;
      const v = 0.88 + 0.07 * Math.sin(k * 2.2 + i);
      const sur = tierSurface(i, v, angle);
      const r = sur.r * 1.03 + 0.025;
      lp.push(Math.cos(angle) * r, skirtY + sur.y + 0.025, Math.sin(angle) * r);
      const col = colors[(k + i) % 5 === 4 ? 2 : (k + i) % 2];
      lc.push(col.r, col.g, col.b);
    }
  }
  const lightGeo = new THREE.BufferGeometry();
  lightGeo.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  lightGeo.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
  const fairyLights = new THREE.Points(lightGeo, new THREE.PointsMaterial({
    map: glowTexture, size: 0.19, vertexColors: true, transparent: true, opacity: 0.96,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false,
  }));
  fairyLights.frustumCulled = false;
  tree.add(fairyLights);
  glowTweens.push({ type: 'fairy', material: fairyLights.material });

  /* A few glass baubles for sparkle. */
  const baubleGeos = [new THREE.SphereGeometry(0.088, 16, 12), new THREE.CylinderGeometry(0.028, 0.03, 0.045, 8)];
  const baubleMats = [
    new THREE.MeshStandardMaterial({ color: 0xffc36a, metalness: 0.82, roughness: 0.22, emissive: 0x6e3b0c, emissiveIntensity: 0.35 }),
    new THREE.MeshStandardMaterial({ color: 0xd64e54, metalness: 0.45, roughness: 0.24, emissive: 0x4a0a0e, emissiveIntensity: 0.4 }),
    new THREE.MeshStandardMaterial({ color: 0xffe6d2, metalness: 0.4, roughness: 0.2, emissive: 0x4f3a2e, emissiveIntensity: 0.25 }),
  ];
  for (let i = 0; i < 6; i += 1) {
    const skirtY = TIER_BASE_Y + i * TIER_SPACING;
    for (let k = 0; k < 2; k += 1) {
      const angle = i * 2.2 + k * 3.15 + 0.8;
      const v = 0.9;
      const sur = tierSurface(i, v, angle);
      const r = sur.r * 1.015;
      const bauble = new THREE.Mesh(baubleGeos[0], baubleMats[(i + k) % 3]);
      bauble.position.set(Math.cos(angle) * r, skirtY + sur.y - 0.06, Math.sin(angle) * r);
      bauble.castShadow = true;
      tree.add(bauble);
      const cap = new THREE.Mesh(baubleGeos[1], baubleMats[0]);
      cap.position.set(bauble.position.x, bauble.position.y + 0.092, bauble.position.z);
      tree.add(cap);
    }
  }
}

function buildStar() {
  const tree = scene.getObjectByName('fir-tree');
  const shape = new THREE.Shape();
  const outer = 0.575;
  const inner = 0.26;
  for (let i = 0; i < 10; i += 1) {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? outer : inner;
    const x = Math.cos(angle) * rr;
    const y = Math.sin(angle) * rr;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.05, bevelSegments: 3, curveSegments: 1,
  });
  geo.center();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffbd45, emissive: 0xff901c, emissiveIntensity: 0.95, metalness: 0.55, roughness: 0.25,
  });
  starModel = new THREE.Group();
  starModel.position.set(0, 6.94, 0.05);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.z = 0.02;
  starModel.add(mesh);
  const haloBig = makeGlowSprite(0xffc66f, 3.35, 0.42);
  const haloSmall = makeGlowSprite(0xffdf9c, 1.6, 0.55);
  haloBig.position.z = -0.25;
  haloSmall.position.z = -0.12;
  starModel.add(haloBig, haloSmall);
  starModel.userData = { mesh, haloBig, haloSmall, baseMedia: mat.emissiveIntensity };
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(0.84, 14, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  hit.userData.target = { kind: 'star' };
  starModel.add(hit);
  pickables.push(hit);
  tree.add(starModel);
}
/* ---------- Presents ---------- */
const GIFT_MODELS = {
  promise: { x: -1.26, z: 2.2, rotY: 0.24, w: 1.12, h: 0.92, d: 1.12, color: 0xb63340, ribbon: 0xf2cf86, metal: 0.55, rough: 0.3 },
  words: { x: 0.04, z: 3.02, rotY: 0.08, w: 0.94, h: 0.82, d: 0.94, color: 0x1e6b55, ribbon: 0xf4bcc0, metal: 0.28, rough: 0.36 },
  memory: { x: 1.28, z: 2.22, rotY: -0.27, w: 1.02, h: 0.86, d: 1.0, color: 0x304e8b, ribbon: 0xf3dfb8, metal: 0.42, rough: 0.32 },
};

function buildGift(key) {
  const def = GIFT_MODELS[key];
  const { w, h, d, color, ribbon } = def;
  const group = new THREE.Group();
  group.name = `gift-${key}`;
  group.position.set(def.x, terrainY(def.x, def.z) + 0.015, def.z);
  group.rotation.y = def.rotY;
  scene.add(group);

  const wrapMat = new THREE.MeshStandardMaterial({ color, roughness: 0.52, metalness: 0.06 });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbon, roughness: def.rough, metalness: def.metal,
    emissive: new THREE.Color(ribbon).multiplyScalar(0.07),
  });
  const ribW = 0.148;
  const add = (mesh, parent = group) => { parent.add(mesh); return mesh; };
  const box = (bw, bh, bd, mat, radius = 0.024) => new THREE.Mesh(new RoundedBoxGeometry(bw, bh, bd, 2, radius), mat);

  const base = add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, 0.055), wrapMat));
  base.position.y = h / 2;
  base.castShadow = true;
  base.receiveShadow = true;

  /* Ribbons wrapped around the base. */
  [[0, h / 2, d / 2 + 0.003, ribW, h + 0.012, 0.028], [0, h / 2, -d / 2 - 0.003, ribW, h + 0.012, 0.028],
   [-w / 2 - 0.003, h / 2, 0, 0.028, h + 0.012, ribW], [w / 2 + 0.003, h / 2, 0, 0.028, h + 0.012, ribW],
   [0, h + 0.007, 0, w + 0.018, 0.026, ribW], [0, h + 0.009, 0, ribW, 0.026, d + 0.018]
  ].forEach(([x, y, z, bw, bh, bd]) => {
    const strip = add(box(bw, bh, bd, ribbonMat, 0.011));
    strip.position.set(x, y, z);
  });

  /* The lid lifts off when the present is opened. */
  const lid = new THREE.Group();
  lid.position.y = h;
  group.add(lid);
  const lidW = w + 0.11;
  const lidD = d + 0.11;
  const lidH = 0.18;
  const lidBox = add(new THREE.Mesh(new RoundedBoxGeometry(lidW, lidH, lidD, 4, 0.048), wrapMat), lid);
  lidBox.position.y = lidH / 2;
  lidBox.castShadow = true;
  lidBox.receiveShadow = true;
  [[0, lidH / 2, lidD / 2 + 0.003, ribW, lidH + 0.008, 0.028], [0, lidH / 2, -lidD / 2 - 0.003, ribW, lidH + 0.008, 0.028],
   [-lidW / 2 - 0.003, lidH / 2, 0, 0.028, lidH + 0.008, ribW], [lidW / 2 + 0.003, lidH / 2, 0, 0.028, lidH + 0.008, ribW],
   [0, lidH + 0.006, 0, lidW + 0.016, 0.026, ribW], [0, lidH + 0.008, 0, ribW, 0.026, lidD + 0.016]
  ].forEach(([x, y, z, bw, bh, bd]) => {
    const strip = add(box(bw, bh, bd, ribbonMat, 0.011), lid);
    strip.position.set(x, y, z);
  });

  /* A satin bow on top. */
  const bow = new THREE.Group();
  bow.position.y = lidH + 0.012;
  lid.add(bow);
  const loopGeo = new THREE.TorusGeometry(0.155, 0.05, 10, 26);
  const leftLoop = new THREE.Mesh(loopGeo, ribbonMat);
  leftLoop.position.set(-0.155, 0.13, 0);
  leftLoop.scale.set(1.18, 0.78, 1);
  leftLoop.rotation.set(0, 0.52, 0.24);
  const rightLoop = new THREE.Mesh(loopGeo, ribbonMat);
  rightLoop.position.set(0.155, 0.13, 0);
  rightLoop.scale.set(1.18, 0.78, 1);
  rightLoop.rotation.set(0, -0.52, -0.24);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), ribbonMat);
  knot.position.y = 0.11;
  knot.scale.set(1, 1.1, 0.92);
  bow.add(leftLoop, rightLoop, knot);
  [-1, 1].forEach((side) => {
    const tail = box(0.1, 0.035, 0.3, ribbonMat, 0.014);
    tail.position.set(side * 0.12, 0.018, -0.17);
    tail.rotation.y = side * 0.3;
    bow.add(tail);
  });
  bow.traverse((child) => { if (child.isMesh) child.castShadow = true; });

  const glow = makeGlowSprite(0xffdf9f, 0.7, 0);
  glow.position.set(0, h + 0.09, 0);
  group.add(glow);

  const hit = new THREE.Mesh(
    new RoundedBoxGeometry(w + 0.36, h + 0.74, d + 0.36, 2, 0.08),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  hit.position.y = (h + 0.3) / 2;
  hit.userData.target = { kind: 'gift', key };
  group.add(hit);
  pickables.push(hit);
  group.updateMatrixWorld(true);
  const topWorld = group.localToWorld(new THREE.Vector3(0, h + 0.32, 0.08));
  gifts[key] = {
    group, lid, lidBaseY: h, glow, h, def,
    open: false, openProgress: 0, hoverK: 0, trail: 0,
    topWorld, palette: GIFTS[key].palette,
    localAnchor: new THREE.Vector3(0.06, h + 0.96, d * 0.2),
  };
}

/* ---------- Snowman, little pines, and distant lantern glow ---------- */
function buildSnowman() {
  const g = new THREE.Group();
  g.position.set(2.86, terrainY(2.86, 0.12) - 0.015, 0.12);
  g.scale.setScalar(0.86);
  g.rotation.y = -0.14;
  const snow = new THREE.MeshStandardMaterial({ color: 0xeff5f2, roughness: 0.86 });
  const coal = new THREE.MeshStandardMaterial({ color: 0x202827, roughness: 0.6 });
  const carrot = new THREE.MeshStandardMaterial({ color: 0xf18c3d, roughness: 0.55 });
  const stick = new THREE.MeshStandardMaterial({ color: 0x6a4632, roughness: 0.85 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xc9575c, roughness: 0.74 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x9a3b46, roughness: 0.72 });
  const bodyMat = snow;
  [[0, 0.34, 0.38], [0, 0.86, 0.28], [0, 1.28, 0.21]].forEach(([x, y, r]) => {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 26, 18), bodyMat);
    ball.position.set(x, y, 0);
    ball.castShadow = true;
    ball.receiveShadow = true;
    g.add(ball);
  });
  [-0.075, 0.075].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 8), coal);
    eye.position.set(x, 1.34, 0.185);
    g.add(eye);
  });
  [[-0.115, 1.245, 0.158, 0.016], [0.115, 1.245, 0.158, 0.016], [0, 1.205, 0.19, 0.014]].forEach(([x, y, z, r]) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), coal);
    dot.position.set(x, y, z);
    dot.rotation.z = Math.sign(x) * 0.45;
    g.add(dot);
  });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 10), carrot);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.275, 0.33);
  g.add(nose);
  [[0.76, 0.248], [0.86, 0.282], [0.96, 0.252]].forEach(([y, z]) => {
    const button = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), coal);
    button.position.set(0, y, z);
    g.add(button);
  });
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.046, 8, 24), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.set(0, 1.08, 0);
  g.add(scarf);
  const tail = new THREE.Mesh(new RoundedBoxGeometry(0.095, 0.32, 0.05, 2, 0.02), scarfMat);
  tail.position.set(0.15, 0.89, 0.17);
  tail.rotation.z = -0.14;
  g.add(tail);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 8, 22), hatMat);
  brim.rotation.x = Math.PI / 2;
  brim.position.set(0.02, 1.47, 0);
  g.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.14, 0.24, 16), hatMat);
  crown.position.set(0.03, 1.59, 0);
  crown.rotation.z = -0.12;
  crown.castShadow = true;
  g.add(crown);
  [-1, 1].forEach((side) => {
    g.add(cylinderBetween(
      new THREE.Vector3(side * 0.23, 0.94, 0.02), new THREE.Vector3(side * 0.6, 1.13, 0.04), 0.022, 0.034, stick, 6
    ));
    g.add(cylinderBetween(
      new THREE.Vector3(side * 0.42, 1.05, 0.03), new THREE.Vector3(side * 0.5, 1.21, 0.05), 0.014, 0.022, stick, 6
    ));
  });
  scene.add(g);
}

function buildMiniPines() {
  const pines = [
    [-4.4, -3.4, 1.0], [-5.6, -5.5, 1.45], [-3.4, -6.6, 1.25], [-6.8, -2.2, 0.9],
    [4.8, -4.0, 1.15], [5.6, -6.3, 1.45], [3.9, -7.3, 1.2], [7.4, -2.8, 1.0],
    [-7.6, -0.6, 0.82], [7.9, -0.8, 0.95], [-2.5, -8.5, 1.1], [2.8, -9.0, 1.45], [0, -9.8, 1.3], [4.45, 0.25, 0.76],
  ];
  const coneGeo = [new THREE.ConeGeometry(0.62, 0.95, 9), new THREE.ConeGeometry(0.48, 0.85, 9), new THREE.ConeGeometry(0.33, 0.72, 9)];
  const mats = [
    new THREE.MeshStandardMaterial({ color: 0x0e3931, roughness: 0.86, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x14473a, roughness: 0.86, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x1c5644, roughness: 0.84, flatShading: true }),
  ];
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4f382b, roughness: 0.9 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xdde9e8, roughness: 0.95 });
  const trunkGeo = new THREE.CylinderGeometry(0.055, 0.085, 0.5, 7);
  const capGeo = new THREE.SphereGeometry(1, 12, 8);
  const group = new THREE.Group();
  pines.forEach(([x, z, s], index) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.24;
    tree.add(trunk);
    [[0.64, 0], [1.12, 1], [1.56, 2]].forEach(([y, tier], ti) => {
      const cone = new THREE.Mesh(coneGeo[tier], mats[ti]);
      cone.position.y = y;
      cone.rotation.y = index * 0.7 + ti;
      tree.add(cone);
    });
    const cap = new THREE.Mesh(capGeo, snowMat);
    cap.scale.set(0.17, 0.05, 0.14);
    cap.position.set(0.15, 0.79, 0.12);
    tree.add(cap);
    const cap2 = new THREE.Mesh(capGeo, snowMat);
    cap2.scale.set(0.13, 0.045, 0.11);
    cap2.position.set(-0.13, 1.19, 0.12);
    tree.add(cap2);
    tree.scale.setScalar(s);
    tree.position.set(x, terrainY(x, z) - 0.01, z);
    tree.rotation.y = index * 1.3;
    group.add(tree);
  });
  scene.add(group);

  const bokeh = [
    [-4.5, 2.2, -7, 1.15, 0xffd18a, 0.25], [-3.2, 1.5, -6, 1.6, 0xffc17a, 0.2],
    [4.8, 2.4, -5.6, 1.05, 0xffd6a1, 0.22], [3.9, 1.2, -6.6, 1.45, 0xffb691, 0.16],
    [-6.2, 3.3, -8, 1.8, 0xffdeac, 0.14], [6.4, 3.7, -7.5, 1.7, 0xffd0a0, 0.14],
    [-2.1, 1.0, -5.4, 0.8, 0xffd6a1, 0.18], [5.3, 1.0, -3.8, 0.75, 0xffc596, 0.2],
  ];
  bokeh.forEach(([x, y, z, scale, color, opacity]) => {
    const glow = makeGlowSprite(color, scale, opacity);
    glow.position.set(x, y, z);
    scene.add(glow);
  });
}
/* ---------- Reindeer ---------- */
function createReindeerModel() {
  const group = new THREE.Group();
  const brown = new THREE.MeshStandardMaterial({ color: 0x8d5c3e, roughness: 0.78 });
  const brownDark = new THREE.MeshStandardMaterial({ color: 0x70472f, roughness: 0.82 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xd9b994, roughness: 0.85 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0xe0c79f, roughness: 0.66 });
  const coal = new THREE.MeshStandardMaterial({ color: 0x1d2523, roughness: 0.5 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xff5a5e, emissive: 0xff2626, emissiveIntensity: 2.3, roughness: 0.32 });
  const ellipsoid = (radius, mat, x, y, z, sx, sy, sz) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 12), mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    group.add(mesh);
    return mesh;
  };
  ellipsoid(0.5, brown, 0, 0, 0, 0.7, 0.78, 1.4);
  ellipsoid(0.5, brown, 0, 0.04, 0.38, 0.73, 0.79, 0.82);
  ellipsoid(0.5, brown, 0, 0.02, -0.42, 0.68, 0.73, 0.72);
  ellipsoid(0.5, cream, 0, -0.15, 0.1, 0.52, 0.4, 1.06);
  ellipsoid(0.5, cream, 0, 0.24, -0.69, 0.27, 0.26, 0.3);

  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.46, 6, 12), brown);
  neck.position.set(0, 0.44, 0.56);
  neck.rotation.x = 0.62;
  group.add(neck);
  ellipsoid(0.5, brown, 0, 0.85, 0.88, 0.46, 0.5, 0.68);
  ellipsoid(0.5, cream, 0, 0.76, 1.11, 0.34, 0.31, 0.4);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.19, 6), brown);
    ear.position.set(side * 0.2, 0.97, 0.82);
    ear.rotation.z = side * -0.68;
    ear.rotation.x = -0.25;
    group.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), coal);
    eye.position.set(side * 0.178, 0.905, 1.0);
    group.add(eye);
    const base = new THREE.Vector3(side * 0.1, 0.96, 0.82);
    const mid = new THREE.Vector3(side * 0.23, 1.27, 0.76);
    const top = new THREE.Vector3(side * 0.28, 1.52, 0.66);
    group.add(cylinderBetween(base, mid, 0.025, 0.036, antlerMat, 6));
    group.add(cylinderBetween(mid, top, 0.018, 0.027, antlerMat, 6));
    group.add(cylinderBetween(mid, new THREE.Vector3(side * 0.44, 1.43, 0.95), 0.013, 0.022, antlerMat, 6));
    group.add(cylinderBetween(top, new THREE.Vector3(side * 0.18, 1.65, 0.8), 0.012, 0.019, antlerMat, 6));
    group.add(cylinderBetween(top, new THREE.Vector3(side * 0.39, 1.62, 0.73), 0.012, 0.018, antlerMat, 6));
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.079, 14, 10), noseMat);
  nose.position.set(0, 0.79, 1.29);
  group.add(nose);
  const noseGlow = makeGlowSprite(0xff5555, 0.72, 0.86);
  noseGlow.position.set(0, 0.79, 1.35);
  group.add(noseGlow);

  const legs = [];
  const legDefs = [
    { x: 0.2, z: 0.42, base: -0.22, off: 0 },
    { x: -0.2, z: 0.42, base: -0.22, off: Math.PI },
    { x: 0.2, z: -0.42, base: 0.32, off: Math.PI * 0.9 },
    { x: -0.2, z: -0.42, base: 0.32, off: Math.PI * 1.9 },
  ];
  legDefs.forEach((def) => {
    const leg = new THREE.Group();
    leg.position.set(def.x, -0.2, def.z);
    const knee = new THREE.Vector3(0, -0.34, def.base < 0 ? 0.07 : -0.08);
    const hoofPoint = new THREE.Vector3(0, -0.64, def.base < 0 ? 0.15 : -0.17);
    leg.add(cylinderBetween(new THREE.Vector3(0, 0, 0), knee, 0.08, 0.065, brown, 8));
    leg.add(cylinderBetween(knee, hoofPoint, 0.06, 0.046, brownDark, 7));
    const hoof = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), coal);
    hoof.position.copy(hoofPoint);
    hoof.scale.set(0.95, 0.76, 1.28);
    leg.add(hoof);
    leg.rotation.x = def.base;
    group.add(leg);
    legs.push({ group: leg, base: def.base, off: def.off });
  });
  group.traverse((child) => { if (child.isMesh) child.castShadow = true; });
  group.userData = { legs, noseGlow };
  return group;
}

function reindeerPoint(cfg, angle, target) {
  return target.set(
    Math.sin(angle) * cfg.R,
    cfg.yBase + cfg.yAmp * Math.sin(angle),
    Math.cos(angle) * cfg.R * 0.8 + 0.15
  );
}
function buildReindeer() {
  const configs = [
    { scale: 0.64, R: 3.1, phase: 0.45, speed: 0.15, yBase: 5.35, yAmp: 1.3, run: 7.4 },
    { scale: 0.54, R: 3.34, phase: 2.65, speed: 0.128, yBase: 5.4, yAmp: 1.28, run: 8.0 },
    { scale: 0.59, R: 2.98, phase: 4.85, speed: 0.172, yBase: 5.28, yAmp: 1.3, run: 7.0 },
  ];
  configs.forEach((cfg) => {
    const model = createReindeerModel();
    model.scale.setScalar(cfg.scale);
    scene.add(model);
    reindeerFleet.push({
      model, cfg, legs: model.userData.legs,
      pos: new THREE.Vector3(), next: new THREE.Vector3(), forward: new THREE.Vector3(),
      trailTimer: 0.3 + Math.random() * 0.5,
    });
  });
}

/* ---------- Snowfall ---------- */
function buildSnow() {
  const rand = makeRng(771);
  const makeLayer = (count, size, opacity, speedMin, speedMax, spreadX, height, zMin, zMax, driftAmp) => {
    const positions = new Float32Array(count * 3);
    const flakes = [];
    for (let i = 0; i < count; i += 1) {
      const flake = {
        x: (rand() - 0.5) * spreadX,
        y: rand() * height,
        z: zMin + rand() * (zMax - zMin),
        speed: speedMin + rand() * (speedMax - speedMin),
        phase: rand() * Math.PI * 2,
        drift: (0.18 + rand() * 0.5) * driftAmp,
      };
      flakes.push(flake);
      positions[i * 3] = flake.x;
      positions[i * 3 + 1] = flake.y;
      positions[i * 3 + 2] = flake.z;
    }
    const geo = new THREE.BufferGeometry();
    const attr = new THREE.BufferAttribute(positions, 3);
    attr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', attr);
    const mat = new THREE.PointsMaterial({
      map: dotTexture, color: 0xffffff, size, sizeAttenuation: true, transparent: true, opacity, depthWrite: false, toneMapped: false,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.visible = snowOn;
    scene.add(points);
    snowLayers.push({ points, geo, positions, flakes, count, spreadX, height });
  };
  makeLayer(isCompact ? 720 : 1050, isCompact ? 0.125 : 0.11, 0.82, 0.5, 1.25, 28, 18, -6, 10, 0.28);
  makeLayer(isCompact ? 70 : 100, 0.21, 0.55, 0.35, 0.8, 15, 10, 2, 8.5, 0.42);
}
function updateSnow(dt) {
  for (const layer of snowLayers) {
    if (!layer.points.visible) continue;
    const { flakes, positions, count, spreadX, height } = layer;
    for (let i = 0; i < count; i += 1) {
      const f = flakes[i];
      f.y -= f.speed * dt;
      f.x += Math.sin(timeNow * 0.55 + f.phase) * f.drift * dt;
      if (f.y < -0.25) { f.y = height + Math.random() * 1.5; f.x = (Math.random() - 0.5) * spreadX; }
      positions[i * 3] = f.x;
      positions[i * 3 + 1] = f.y;
      positions[i * 3 + 2] = f.z;
    }
    layer.geo.attributes.position.needsUpdate = true;
  }
}

/* ---------- Sparkle particles ---------- */
function buildSparks() {
  sparkPositions = new Float32Array(MAX_PARTICLES * 3);
  sparkColors = new Float32Array(MAX_PARTICLES * 3);
  for (let i = 0; i < MAX_PARTICLES; i += 1) sparkPositions[i * 3 + 1] = -100;
  sparkGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(sparkPositions, 3);
  const colAttr = new THREE.BufferAttribute(sparkColors, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  sparkGeo.setAttribute('position', posAttr);
  sparkGeo.setAttribute('color', colAttr);
  const mat = new THREE.PointsMaterial({
    map: glowTexture, size: 0.23, vertexColors: true, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false,
  });
  sparkPool = new THREE.Points(sparkGeo, mat);
  sparkPool.frustumCulled = false;
  scene.add(sparkPool);
}
function spawnParticle(pos, color, vx, vy, vz, life, gravity = 1.1, drag = 1.5) {
  particles.push({ x: pos.x, y: pos.y, z: pos.z, vx, vy, vz, life, maxLife: life, gravity, drag, color: new THREE.Color(color) });
  if (particles.length > MAX_PARTICLES) particles.shift();
}
function spawnBurst(pos, palette, count = 55, speed = 2.4, life = 1.7, gravity = 1.0) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const up = Math.random() * 1.25 + 0.05;
    const horizontal = Math.sqrt(Math.max(0, 1 - Math.min(1, up * up))) * (0.35 + Math.random() * 0.65);
    const sp = speed * (0.35 + Math.random() * 0.8);
    spawnParticle(
      pos, palette[i % palette.length],
      Math.cos(angle) * horizontal * sp, up * sp + 0.35, Math.sin(angle) * horizontal * sp,
      life * (0.55 + Math.random() * 0.6), gravity, 1.4
    );
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.vy -= p.gravity * dt;
    const damp = Math.max(0, 1 - p.drag * dt);
    p.vx *= damp;
    p.vy *= damp;
    p.vz *= damp;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
  }
  for (let i = 0; i < MAX_PARTICLES; i += 1) {
    if (i < particles.length) {
      const p = particles[i];
      sparkPositions[i * 3] = p.x;
      sparkPositions[i * 3 + 1] = p.y;
      sparkPositions[i * 3 + 2] = p.z;
      const fade = Math.max(0, p.life / p.maxLife);
      const twinkle = fade * (0.68 + 0.32 * Math.sin(timeNow * 21 + i * 3.1));
      sparkColors[i * 3] = p.color.r * twinkle;
      sparkColors[i * 3 + 1] = p.color.g * twinkle;
      sparkColors[i * 3 + 2] = p.color.b * twinkle;
    } else {
      sparkPositions[i * 3 + 1] = -100;
      sparkColors[i * 3] = sparkColors[i * 3 + 1] = sparkColors[i * 3 + 2] = 0;
    }
  }
  sparkGeo.attributes.position.needsUpdate = true;
  sparkGeo.attributes.color.needsUpdate = true;
}

/* ---------- Hearts that float in the night air ---------- */
function makeHeartTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.translate(64, 68);
  g.shadowColor = 'rgba(255,255,255,.9)';
  g.shadowBlur = 14;
  g.fillStyle = '#ffffff';
  const draw = () => {
    g.beginPath();
    g.moveTo(0, 42);
    g.bezierCurveTo(-20, 24, -56, 2, -46, -26);
    g.bezierCurveTo(-38, -48, -8, -46, 0, -22);
    g.bezierCurveTo(8, -46, 38, -48, 46, -26);
    g.bezierCurveTo(56, 2, 20, 24, 0, 42);
    g.closePath();
    g.fill();
  };
  draw();
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function buildFloatingLove() {
  const heartTex = makeHeartTexture();

  /* A few glowing “I love you” and “I love you, Divya” notes rising like little lanterns. */
  const wordTex = [['I love you', 82], ['I love you, Divya', 62]].map(([label, size]) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 144;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 512, 144);
    g.font = `italic 600 ${size}px "Cormorant Garamond", Georgia, serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = '#ff8fab';
    g.shadowBlur = 25;
    g.fillStyle = '#ff8fab';
    g.fillText(label, 256, 76);
    g.fillText(label, 256, 76);
    g.shadowBlur = 8;
    g.fillStyle = '#ffe9ee';
    g.fillText(label, 256, 77);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  });

  const rand = makeRng(9091);
  const colors = [0xffa3ba, 0xffc4d0, 0xffdf9c, 0xfff2e4, 0xf78fae];
  const heartCount = isCompact ? 9 : 16;
  for (let i = 0; i < heartCount; i += 1) {
    const material = new THREE.SpriteMaterial({
      map: heartTex, color: colors[i % colors.length], transparent: true, opacity: 0, depthWrite: false, toneMapped: false,
    });
    const sprite = new THREE.Sprite(material);
    const item = {
      sprite, material, x: (rand() - 0.5) * 10, z: -3.5 + rand() * 8.5,
      baseY: rand() * 8.4, height: 8.4, speed: 0.22 + rand() * 0.34, sway: 0.25 + rand() * 0.5,
      phase: rand() * Math.PI * 2, size: 0.2 + rand() * 0.2, aspect: 1,
      baseOpacity: 0.55 + rand() * 0.35, spin: 0.2 + rand() * 0.35,
    };
    sprite.scale.setScalar(item.size);
    scene.add(sprite);
    floatingLove.push(item);
  }
  const wordCount = isCompact ? 3 : 5;
  for (let i = 0; i < wordCount; i += 1) {
    const material = new THREE.SpriteMaterial({ map: wordTex[i % wordTex.length], transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const sprite = new THREE.Sprite(material);
    const width = 0.95 + rand() * 0.35;
    const item = {
      sprite, material, x: (rand() - 0.5) * 9, z: -2.5 + rand() * 7,
      baseY: rand() * 8.6, height: 8.6, speed: 0.18 + rand() * 0.2, sway: 0.3 + rand() * 0.45,
      phase: rand() * Math.PI * 2, size: width, aspect: 0.285,
      baseOpacity: 0.72 + rand() * 0.24, spin: 0.08 + rand() * 0.1,
    };
    sprite.scale.set(width, width * 0.285, 1);
    scene.add(sprite);
    floatingLove.push(item);
  }
}
function updateFloatingLove() {
  if (!floatingLove.length) return;
  const still = reducedMotion;
  for (const item of floatingLove) {
    const y = still ? item.height * 0.5 : (item.baseY + timeNow * item.speed) % item.height;
    const h = clamp((y + 0.5) / item.height, 0, 1);
    const fadeIn = clamp(h / 0.14, 0, 1);
    const fadeOut = clamp((1 - h) / 0.18, 0, 1);
    const x = item.x + (still ? 0 : Math.sin(timeNow * 0.55 + item.phase) * item.sway);
    item.sprite.position.set(x, -0.2 + y, item.z);
    const twinkle = still ? 0.85 : 0.82 + 0.18 * Math.sin(timeNow * 1.7 + item.phase);
    item.material.opacity = item.baseOpacity * fadeIn * fadeOut * twinkle;
    item.sprite.visible = item.material.opacity > 0.02;
    item.material.rotation = still ? 0 : Math.sin(timeNow * item.spin + item.phase) * 0.28;
    const pulse = 1 + (still ? 0 : 0.08 * Math.sin(timeNow * 1.9 + item.phase));
    item.sprite.scale.set(item.size * pulse, item.size * pulse * item.aspect, 1);
  }
}

/* ---------- Heart bursts for gifts, wishes and the letter ---------- */
function buildHeartBurstPool() {
  const tex = makeHeartTexture();
  const colors = [0xff9db4, 0xffc5d0, 0xffd98f, 0xfff1e6, 0xf78fae, 0xffe4aa];
  for (let i = 0; i < 48; i += 1) {
    const material = new THREE.SpriteMaterial({
      map: tex, color: colors[i % colors.length], transparent: true, opacity: 0, depthWrite: false, toneMapped: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.visible = false;
    scene.add(sprite);
    heartBurstPool.push({ sprite, material, active: false, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, size: 0.2, spin: 0, angle: 0 });
  }
}
function heartBurst(pos, count = 16, speed = 1.9) {
  if (reducedMotion || !heartBurstPool.length) return;
  for (let i = 0; i < count; i += 1) {
    const h = heartBurstPool[heartBurstCursor];
    heartBurstCursor = (heartBurstCursor + 1) % heartBurstPool.length;
    const angle = Math.random() * Math.PI * 2;
    const spread = 0.3 + Math.random() * 0.7;
    const sp = speed * (0.55 + Math.random() * 0.75);
    h.active = true;
    h.life = h.maxLife = 1.15 + Math.random() * 0.85;
    h.vx = Math.cos(angle) * spread * sp;
    h.vz = Math.sin(angle) * spread * sp;
    h.vy = (0.55 + Math.random() * 0.75) * sp;
    h.size = 0.17 + Math.random() * 0.17;
    h.angle = (Math.random() - 0.5) * 0.9;
    h.spin = (Math.random() - 0.5) * 3;
    h.sprite.position.set(pos.x + Math.cos(angle) * 0.25, pos.y + Math.random() * 0.2, pos.z + Math.sin(angle) * 0.25);
    h.sprite.visible = true;
  }
}
function updateHeartBursts(dt) {
  for (const h of heartBurstPool) {
    if (!h.active) continue;
    h.life -= dt;
    if (h.life <= 0) {
      h.active = false;
      h.sprite.visible = false;
      h.material.opacity = 0;
      continue;
    }
    h.vy -= 0.9 * dt;
    const damp = Math.max(0, 1 - 1.1 * dt);
    h.vx *= damp;
    h.vy *= damp;
    h.vz *= damp;
    h.sprite.position.x += h.vx * dt;
    h.sprite.position.y += h.vy * dt;
    h.sprite.position.z += h.vz * dt;
    h.angle += h.spin * dt;
    h.material.rotation = h.angle;
    const fade = h.life / h.maxLife;
    const pop = 1 - Math.pow(1 - clamp((1 - fade) / 0.22, 0, 1), 3);
    h.material.opacity = Math.min(1, fade * 1.9) * (0.25 + 0.75 * pop);
    h.sprite.scale.setScalar(h.size * (0.55 + 0.55 * pop));
  }
}

/* ---------- A shooting star for wishes ---------- */
function shootStar(force = false) {
  const now = performance.now();
  if (!force && now < nextWishAt) return;
  nextWishAt = now + 500;
  if (shootingStar) {
    scene.remove(shootingStar.sprite);
    shootingStar.sprite.material.dispose();
  }
  const sprite = makeGlowSprite(0xfff2cf, 1.1, 1);
  scene.add(sprite);
  shootingStar = { sprite, t: 0, pos: new THREE.Vector3(), lastTrail: new THREE.Vector3() };
}
function updateShootingStar(dt) {
  if (!shootingStar) return;
  const s = shootingStar;
  s.t += dt / 1.45;
  const t = clamp(s.t, 0, 1);
  s.pos.set(lerp(-3.0, 3.9, t), 7.95 + 0.55 * Math.sin(Math.PI * t) - t * 0.35, lerp(-1.6, -4.6, t));
  s.sprite.position.copy(s.pos);
  const fade = t < 0.82 ? 1 : Math.max(0, (1 - t) / 0.18);
  s.sprite.material.opacity = fade;
  s.sprite.scale.setScalar(Math.max(0.02, lerp(1.06, 0.68, t) * fade));
  if (timeNow - (s.lastSpawn || 0) > 0.028) {
    s.lastSpawn = timeNow;
    spawnParticle(
      new THREE.Vector3(s.pos.x + (Math.random() - 0.5) * 0.1, s.pos.y + (Math.random() - 0.5) * 0.1, s.pos.z),
      Math.random() > 0.5 ? '#fff1c9' : '#ffd078',
      (Math.random() - 0.5) * 0.25, -0.05 + Math.random() * 0.25, (Math.random() - 0.5) * 0.2,
      0.55 + Math.random() * 0.35, 0.25, 1.0
    );
  }
  if (s.t >= 1) {
    scene.remove(s.sprite);
    s.sprite.material.dispose();
    shootingStar = null;
  }
}
/* ---------- Scene hotspots ---------- */
const GIFT_SHORT = { promise: 'A promise', words: 'Sweet words', memory: 'A memory' };
let rayHover = null;
let starPulse = 0;
function setupHotspots() {
  const host = $('#hotspots');
  if (!host) return;
  host.replaceChildren();
  const starBtn = document.createElement('button');
  starBtn.type = 'button';
  starBtn.className = 'hotspot hotspot-star';
  starBtn.setAttribute('aria-label', 'Open your Christmas letter from the star');
  starBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.6c.7 5.9 4 9.4 10.4 10.4C16 13 12.7 16.5 12 22.4 11.3 16.5 8 13 1.6 12 8 11 11.3 7.5 12 1.6Z"/></svg><span>A letter for you</span>';
  starBtn.addEventListener('click', openLetter);
  starBtn.addEventListener('pointerenter', () => { forcedHover = { kind: 'star' }; });
  starBtn.addEventListener('pointerleave', () => { forcedHover = null; });
  host.appendChild(starBtn);
  hotspotItems.push({
    el: starBtn, kind: 'star',
    world: () => new THREE.Vector3(isCompact ? 2.2 : 1.27, isCompact ? 7.0 : 7.05, 0.22),
  });
  GIFT_ORDER.forEach((key) => {
    const gift = GIFTS[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hotspot ${gift.accentClass}`;
    btn.dataset.gift = key;
    btn.setAttribute('aria-label', `Open gift: ${gift.title}`);
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = `<span class="hotspot-num">${key === 'promise' ? '01' : key === 'words' ? '02' : '03'}</span><span>${GIFT_SHORT[key]}</span>`;
    btn.addEventListener('click', () => openGift(key, 470));
    btn.addEventListener('pointerenter', () => { forcedHover = { kind: 'gift', key }; });
    btn.addEventListener('pointerleave', () => { forcedHover = null; });
    host.appendChild(btn);
    hotspotItems.push({
      el: btn, kind: 'gift', key,
      world: () => gifts[key].group.localToWorld(gifts[key].localAnchor.clone()),
    });
  });
}
function updateHotspots() {
  if (!sceneReady) return;
  const w = wrap.clientWidth;
  const h = wrap.clientHeight;
  const v = new THREE.Vector3();
  for (const item of hotspotItems) {
    v.copy(item.world()).project(camera);
    const x = (v.x * 0.5 + 0.5) * w;
    const y = (-v.y * 0.5 + 0.5) * h;
    const visible = v.z > -1 && v.z < 1 && x > -20 && x < w + 20 && y > -10 && y < h + 10;
    item.el.style.left = `${clamp(x, 50, w - 50)}px`;
    item.el.style.top = `${clamp(y, 28, h - 28)}px`;
    item.el.style.visibility = visible ? 'visible' : 'hidden';
  }
}

/* ---------- Pointer picking ---------- */
function setPointerFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}
function pickTarget() {
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickables, false);
  return hits.length ? hits[0].object.userData.target : null;
}
function setupInteraction() {
  canvas.addEventListener('pointermove', (event) => {
    if (paused || event.pointerType === 'touch' || activePointers.size > 0) return;
    setPointerFromEvent(event);
    rayHover = pickTarget();
    canvas.style.cursor = rayHover ? 'pointer' : 'grab';
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => {
    rayHover = null;
    if (!paused) canvas.style.cursor = 'grab';
  });
  canvas.addEventListener('pointerdown', (event) => {
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY, t: performance.now() });
    rayHover = null;
  });
  canvas.addEventListener('pointerup', (event) => {
    const info = activePointers.get(event.pointerId);
    activePointers.delete(event.pointerId);
    if (!info || activePointers.size > 0 || paused) return;
    const dx = event.clientX - info.x;
    const dy = event.clientY - info.y;
    const elapsed = performance.now() - info.t;
    if (Math.hypot(dx, dy) < 8 && elapsed < 650) {
      setPointerFromEvent(event);
      const target = pickTarget();
      if (target) {
        if (target.kind === 'star') openLetter();
        else openGift(target.key, 470);
      }
    }
    canvas.style.cursor = rayHover ? 'pointer' : 'grab';
  });
  canvas.addEventListener('pointercancel', (event) => activePointers.delete(event.pointerId));
  canvas.addEventListener('wheel', () => {
    autoResumeAt = performance.now() + 8000;
  }, { passive: true });
  controls.addEventListener('start', () => {
    controls.autoRotate = false;
    autoResumeAt = performance.now() + 9000;
  });
}

/* ---------- Camera & layout ---------- */
function resizeScene() {
  if (!renderer || !camera || !wrap) return;
  const w = Math.max(1, wrap.clientWidth);
  const h = Math.max(1, wrap.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompact ? 1.75 : 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  if (isCompact) camera.clearViewOffset();
  else camera.setViewOffset(w, h, -0.195 * w, 0, w, h);
  camera.updateProjectionMatrix();
}
function applyLayout(resetCamera = false) {
  if (!renderer || !camera || !controls) return;
  const compact = compactQuery.matches;
  const changed = compact !== isCompact;
  isCompact = compact;
  resizeScene();
  if (resetCamera || changed) {
    const preset = cameraPreset();
    camera.position.copy(preset.pos);
    controls.target.copy(preset.target);
    controls.minDistance = isCompact ? 12.5 : 10.2;
    controls.maxDistance = isCompact ? 26 : 21.5;
    controls.autoRotate = autoRotateEnabled;
    autoResumeAt = performance.now() + 7000;
    cameraTween = null;
    controls.update();
  }
}
function zoomScene(factor) {
  if (!controls || !camera) return;
  const offset = camera.position.clone().sub(controls.target);
  const length = offset.length();
  const next = clamp(length * factor, controls.minDistance, controls.maxDistance);
  camera.position.copy(controls.target).addScaledVector(offset.normalize(), next);
  cameraTween = null;
  controls.update();
}
function resetSceneCamera() {
  if (!controls || !camera) return;
  const preset = cameraPreset();
  cameraTween = {
    start: performance.now(), duration: reducedMotion ? 1 : 950,
    fromPos: camera.position.clone(), toPos: preset.pos.clone(),
    fromTarget: controls.target.clone(), toTarget: preset.target.clone(),
  };
  controls.autoRotate = false;
}

/* ---------- Hooks used by the page UI ---------- */
function connectFX() {
  FX.burst = (pos, palette, count, speed, life, gravity) => spawnBurst(pos, palette || GIFTS.promise.palette, count, speed, life, gravity);
  FX.letterBurst = () => {
    starPulse = 1;
    spawnBurst(new THREE.Vector3(0, 7.1, 0.35), ['#ffe7b0', '#ffd27a', '#fff8e7', '#ffc1ca'], 88, 3.0, 2.0, 0.8);
    heartBurst(new THREE.Vector3(0, 7.0, 0.5), 22, 2.2);
  };
  FX.openGift = (key) => {
    const gift = gifts[key];
    if (!gift) return;
    gift.open = true;
    spawnBurst(gift.topWorld, gift.palette, 70, 2.7, 1.8, 0.95);
    heartBurst(gift.topWorld, 18, 2.0);
    const item = hotspotItems.find((entry) => entry.kind === 'gift' && entry.key === key);
    if (item) {
      item.el.classList.add('is-open');
      item.el.setAttribute('aria-expanded', 'true');
    }
  };
  FX.shootStar = shootStar;
  FX.zoom = zoomScene;
  FX.reset = resetSceneCamera;
  FX.setSnow = (value) => { snowLayers.forEach((layer) => { layer.points.visible = value; }); };
  FX.setPaused = (value) => {
    paused = value;
    if (controls) {
      controls.enabled = !value;
      if (value) {
        controls.autoRotate = false;
      } else {
        controls.autoRotate = false;
        autoResumeAt = performance.now() + 5000;
        controls.update();
      }
    }
    if (value) {
      forcedHover = null;
      rayHover = null;
      canvas.style.cursor = 'grab';
    }
  };
}
/* ---------- Animation loop ---------- */
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
  lastFrame = now;
  timeNow += dt;

  if (cameraTween) {
    const t = clamp((now - cameraTween.start) / cameraTween.duration, 0, 1);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    camera.position.lerpVectors(cameraTween.fromPos, cameraTween.toPos, ease);
    controls.target.lerpVectors(cameraTween.fromTarget, cameraTween.toTarget, ease);
    controls.update();
    if (t >= 1) {
      cameraTween = null;
      controls.autoRotate = autoRotateEnabled && !reducedMotion;
      autoResumeAt = performance.now() + 7000;
    }
  } else {
    if (!paused && controls && autoRotateEnabled && !reducedMotion && sceneReady && !controls.autoRotate && now > autoResumeAt) {
      controls.autoRotate = true;
    }
    controls.update();
  }

  const activeHover = paused ? null : (forcedHover || rayHover);

  if (starModel) {
    const u = starModel.userData;
    starPulse = Math.max(0, starPulse - dt * 1.7);
    const hoverTarget = activeHover?.kind === 'star' ? 1 : 0;
    starHover += (hoverTarget - starHover) * (1 - Math.exp(-dt * 10));
    const scale = 1 + starHover * 0.09 + starPulse * 0.14 + (reducedMotion ? 0 : Math.sin(timeNow * 1.8) * 0.012);
    starModel.scale.setScalar(scale);
    starModel.position.y = 6.94 + (reducedMotion ? 0 : Math.sin(timeNow * 1.2) * 0.022);
    u.mesh.rotation.y = reducedMotion ? 0 : Math.sin(timeNow * 0.8) * 0.3;
    u.mesh.rotation.z = reducedMotion ? 0 : Math.sin(timeNow * 1.1) * 0.06;
    u.mesh.material.emissiveIntensity = u.baseMedia + starHover * 0.7 + starPulse * 1.6 + Math.sin(timeNow * 2.2) * 0.15;
    u.haloBig.scale.setScalar(3.35 + starHover * 0.7 + starPulse * 1.1);
    u.haloBig.material.opacity = 0.38 + starHover * 0.2 + starPulse * 0.3 + Math.sin(timeNow * 2.1) * 0.035;
    u.haloSmall.material.opacity = 0.5 + starHover * 0.2 + starPulse * 0.25;
  }

  for (const w of wordSprites) {
    const dx = camera.position.x - w.x;
    const dz = camera.position.z - w.z;
    const len = Math.hypot(dx, dz) || 1;
    const facing = (dx * w.nx + dz * w.nz) / len;
    const vis = clamp((facing - 0.24) / 0.3, 0, 1);
    w.material.opacity = w.base * (0.8 + 0.2 * Math.sin(timeNow * 1.45 + w.phase)) * vis;
    w.sprite.visible = vis > 0.03;
  }
  for (const tween of glowTweens) {
    if (tween.type === 'fairy') tween.material.opacity = 0.88 + 0.1 * Math.sin(timeNow * 1.8);
    else if (tween.type === 'glints') tween.material.opacity = tween.base * (0.62 + 0.32 * Math.sin(timeNow * 1.25));
  }

  for (const key of GIFT_ORDER) {
    const g = gifts[key];
    if (!g) continue;
    const hoverTarget = activeHover?.kind === 'gift' && activeHover.key === key ? 1 : 0;
    g.hoverK += (hoverTarget - g.hoverK) * (1 - Math.exp(-dt * 10));
    g.openProgress += ((g.open ? 1 : 0) - g.openProgress) * (1 - Math.exp(-dt * 5.2));
    const p = clamp(g.openProgress, 0, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    g.group.scale.setScalar(1 + ease * 0.022 + g.hoverK * 0.045);
    const bob = reducedMotion ? 0 : Math.sin(timeNow * 1.8 + g.lidBaseY * 4) * 0.035 * ease;
    g.lid.position.set(-0.16 * ease, g.lidBaseY + ease * 1.06 + bob, 0);
    g.lid.rotation.set(0.15 * ease, 0, -0.28 * ease);
    g.glow.material.opacity = 0.8 * ease;
    g.glow.scale.setScalar(0.6 + 1.5 * ease);
    g.glow.position.y = g.h + 0.08 + ease * 0.75;
  }

  for (const r of reindeerFleet) {
    const cfg = r.cfg;
    r.angle = cfg.phase + timeNow * cfg.speed;
    reindeerPoint(cfg, r.angle, r.pos);
    reindeerPoint(cfg, r.angle + 0.035, r.next);
    r.model.position.copy(r.pos);
    r.model.lookAt(r.next);
    r.model.rotateZ(Math.sin(r.angle * 2 + cfg.phase) * 0.14);
    const runPhase = timeNow * cfg.run + cfg.phase;
    for (const leg of r.legs) leg.group.rotation.x = leg.base + Math.sin(runPhase + leg.off) * 0.58;
    r.trailTimer -= dt;
    if (r.trailTimer <= 0 && !reducedMotion) {
      r.trailTimer = 0.11;
      r.forward.subVectors(r.next, r.pos).normalize();
      spawnParticle(
        new THREE.Vector3(
          r.pos.x - r.forward.x * 0.72 + (Math.random() - 0.5) * 0.16,
          r.pos.y - 0.04 + (Math.random() - 0.5) * 0.14,
          r.pos.z - r.forward.z * 0.72
        ),
        Math.random() > 0.45 ? '#ffd88a' : '#fff0cc',
        -r.forward.x * 0.16 + (Math.random() - 0.5) * 0.12,
        0.12 + (Math.random() - 0.5) * 0.24,
        -r.forward.z * 0.16,
        0.55 + Math.random() * 0.55, 0.2, 1.0
      );
    }
  }

  if (!paused && !reducedMotion && !shootingStar && timeNow > nextAutoWishAt) {
    shootStar(true);
    nextAutoWishAt = timeNow + 12 + Math.random() * 8;
  }
  updateSnow(dt);
  updateShootingStar(dt);
  updateParticles(dt);
  updateFloatingLove();
  updateHeartBursts(dt);
  renderer.render(scene, camera);
  if (!sceneReady) {
    sceneReady = true;
    if (hero) hero.classList.add('is-ready');
  }
  updateHotspots();
}

/* ---------- Start the scene ---------- */
function initScene() {
  canvas = $('#scene');
  wrap = $('#sceneWrap');
  hero = $('.hero');
  if (!canvas || !wrap) throw new Error('Scene canvas is missing');
  isCompact = compactQuery.matches;
  glowTexture = makeGlowTexture();
  dotTexture = makeDotTexture();

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x071433, 0.019);
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 160);

  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.rotateSpeed = 0.52;
  controls.zoomSpeed = 0.72;
  controls.minPolarAngle = 0.62;
  controls.maxPolarAngle = 1.535;
  controls.autoRotate = autoRotateEnabled;
  controls.autoRotateSpeed = 0.5;

  buildSkyAndLights();
  buildGround();
  buildTree();
  buildStar();
  GIFT_ORDER.forEach((key) => buildGift(key));
  buildSnowman();
  buildMiniPines();
  buildReindeer();
  buildSnow();
  buildSparks();
  buildFloatingLove();
  buildHeartBurstPool();
  nextAutoWishAt = 6;
  setupHotspots();
  setupInteraction();
  connectFX();
  applyLayout(true);

  window.addEventListener('resize', () => applyLayout(false));
  if (typeof compactQuery.addEventListener === 'function') {
    compactQuery.addEventListener('change', () => applyLayout(false));
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) lastFrame = performance.now();
  });

  lastFrame = performance.now();
  requestAnimationFrame(animate);
}

async function boot() {
  const fontRequests = [
    '600 82px "Cormorant Garamond"',
    'italic 600 82px "Cormorant Garamond"',
    '400 16px "DM Sans"',
    '600 16px "DM Sans"',
  ];
  try {
    await Promise.race([
      Promise.allSettled(fontRequests.map((font) => document.fonts.load(font))),
      new Promise((resolve) => window.setTimeout(resolve, 2500)),
    ]);
  } catch (error) { /* fall back to Georgia */ }
  try {
    initScene();
  } catch (error) {
    console.error('3D scene unavailable:', error);
    const heroEl = $('.hero');
    heroEl?.classList.add('no-webgl');
    const fallback = $('#sceneFallback');
    if (fallback) fallback.hidden = false;
  }
}
boot();
