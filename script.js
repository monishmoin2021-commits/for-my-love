function goToScreen(num) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + num).classList.add('active');
  window.scrollTo(0, 0);

  if (num === 3) drawGrowingBloomingTree();
  if (num === 5) dropPolaroids();
  if (num === 7) initScratchCard();
  if (num === 8) initPuzzle();
}

// ==========================================
// SCREEN 1: CORNER SLINGSHOT BOW & ARROW
// ==========================================
const bowCanvas = document.getElementById('bowCanvas');
const bCtx = bowCanvas.getContext('2d');
const targetHeart = document.getElementById('target-heart');

// Bow anchor in bottom-left canvas
const bowX = 110;
const bowY = 190;
let isDragging = false;
let pullX = 0;
let pullY = 0;
let arrowFlying = false;
let arrowPos = { x: bowX, y: bowY };
let arrowVel = { vx: 0, vy: 0 };
let arrowAngle = -Math.PI / 4; // Pointing toward top-right heart
let shotDone = false;

function drawSlingshot() {
  bCtx.clearRect(0, 0, bowCanvas.width, bowCanvas.height);

  // Bow limbs endpoints (tilted at -45 deg toward heart)
  const topLimb = { x: bowX - 38, y: bowY - 38 };
  const botLimb = { x: bowX + 38, y: bowY + 38 };
  const ctrlPt = { x: bowX + 36, y: bowY - 36 };

  // Draw Wooden Bow Arc
  bCtx.strokeStyle = '#6e473b';
  bCtx.lineWidth = 4.5;
  bCtx.lineCap = 'round';
  bCtx.beginPath();
  bCtx.moveTo(topLimb.x, topLimb.y);
  bCtx.quadraticCurveTo(ctrlPt.x, ctrlPt.y, botLimb.x, botLimb.y);
  bCtx.stroke();

  // String notch position
  const notchX = isDragging ? bowX + pullX : bowX;
  const notchY = isDragging ? bowY + pullY : bowY;

  // Draw Bow String
  bCtx.strokeStyle = '#b83358';
  bCtx.lineWidth = 1.8;
  bCtx.beginPath();
  bCtx.moveTo(topLimb.x, topLimb.y);
  bCtx.lineTo(notchX, notchY);
  bCtx.lineTo(botLimb.x, botLimb.y);
  bCtx.stroke();

  // Draw Arrow (either on bow or flying)
  if (!shotDone) {
    const ax = arrowFlying ? arrowPos.x : notchX;
    const ay = arrowFlying ? arrowPos.y : notchY;
    const ang = isDragging
      ? Math.atan2(-pullY, -pullX)
      : arrowAngle;

    bCtx.save();
    bCtx.translate(ax, ay);
    bCtx.rotate(ang);

    // Arrow shaft
    bCtx.strokeStyle = '#8d5524';
    bCtx.lineWidth = 2.5;
    bCtx.beginPath();
    bCtx.moveTo(-10, 0);
    bCtx.lineTo(52, 0);
    bCtx.stroke();

    // Pink Heart Arrowhead
    bCtx.fillStyle = '#e84374';
    bCtx.beginPath();
    bCtx.moveTo(62, 0);
    bCtx.lineTo(48, -6);
    bCtx.lineTo(51, 0);
    bCtx.lineTo(48, 6);
    bCtx.closePath();
    bCtx.fill();

    // Fletching feathers
    bCtx.strokeStyle = '#e84374';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(-10, 0); bCtx.lineTo(-17, -5);
    bCtx.moveTo(-10, 0); bCtx.lineTo(-17, 5);
    bCtx.stroke();

    bCtx.restore();
  }
}

drawSlingshot();

bowCanvas.addEventListener('pointerdown', (e) => {
  if (arrowFlying || shotDone) return;
  isDragging = true;
  bowCanvas.setPointerCapture(e.pointerId);
});

bowCanvas.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const rect = bowCanvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  // Limit pull radius
  let dx = mx - bowX;
  let dy = my - bowY;
  const dist = Math.hypot(dx, dy);
  if (dist > 65) {
    dx = (dx / dist) * 65;
    dy = (dy / dist) * 65;
  }
  pullX = dx;
  pullY = dy;
  drawSlingshot();
});

bowCanvas.addEventListener('pointerup', () => {
  if (!isDragging) return;
  isDragging = false;

  const pullStrength = Math.hypot(pullX, pullY);
  if (pullStrength > 18) {
    // Launch arrow toward top-right heart
    arrowFlying = true;
    arrowPos = { x: bowX + pullX, y: bowY + pullY };
    arrowAngle = Math.atan2(-pullY, -pullX);
    // Guide arrow toward center heart smoothly
    arrowVel = { vx: Math.cos(arrowAngle) * 16, vy: Math.sin(arrowAngle) * 16 };
    animateArrowFlight();
  } else {
    pullX = 0;
    pullY = 0;
    drawSlingshot();
  }
});

function animateArrowFlight() {
  arrowPos.x += arrowVel.vx;
  arrowPos.y += arrowVel.vy;
  drawSlingshot();

  // Hit heart after short flight
  if (arrowPos.x > 230 || arrowPos.y < 30) {
    arrowFlying = false;
    shotDone = true;
    drawSlingshot();
    triggerHeartBurst();
  } else {
    requestAnimationFrame(animateArrowFlight);
  }
}

function triggerHeartBurst() {
  const burst = document.getElementById('burst-container');
  const hearts = ['💗', '💖', '💕', '🌸'];
  for (let i = 0; i < 16; i++) {
    const span = document.createElement('span');
    span.className = 'burst-heart';
    span.innerText = hearts[i % hearts.length];
    const angle = (Math.PI * 2 * i) / 16;
    const dist = 50 + Math.random() * 60;
    span.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    span.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
    burst.appendChild(span);
  }

  targetHeart.style.transform = 'scale(0)';
  setTimeout(() => {
    targetHeart.classList.add('hidden');
    document.getElementById('s1-sub').classList.add('hidden');
    document.getElementById('s1-hint').classList.add('hidden');
    document.getElementById('arrow-result').classList.remove('hidden');
  }, 450);
}

// ==========================================
// SCREEN 3: GROWING BRANCHES + BLOOMING HEART TREE
// ==========================================
function drawGrowingBloomingTree() {
  const canvas = document.getElementById('treeCanvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Step 1: Grow trunk & branches smoothly
  let progress = 0;
  const growTimer = setInterval(() => {
    progress += 0.06;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#6b4238';
    ctx.lineCap = 'round';

    // Main Trunk
    const trunkTopY = 380 - Math.min(1, progress * 1.6) * 165;
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(180, 380); ctx.lineTo(180, trunkTopY); ctx.stroke();

    // Branches appear after trunk reaches mid-height
    if (progress > 0.45) {
      const bProg = Math.min(1, (progress - 0.45) / 0.55);
      ctx.lineWidth = 6;
      // Left branch
      ctx.beginPath(); ctx.moveTo(180, 260);
      ctx.lineTo(180 - 65 * bProg, 260 - 75 * bProg); ctx.stroke();
      // Right branch
      ctx.beginPath(); ctx.moveTo(180, 250);
      ctx.lineTo(180 + 68 * bProg, 250 - 78 * bProg); ctx.stroke();
      // Center-left & center-right twigs
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(180, 220);
      ctx.lineTo(180 - 30 * bProg, 220 - 68 * bProg); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(180, 220);
      ctx.lineTo(180 + 32 * bProg, 220 - 68 * bProg); ctx.stroke();
    }

    if (progress >= 1) {
      clearInterval(growTimer);
      bloomHeartCanopy(ctx);
    }
  }, 30);
}

function bloomHeartCanopy(ctx) {
  const colors = ['#ff4d79', '#ff85a1', '#ffb3c6', '#ffd6a5', '#ff758f', '#fff0f3'];
  let count = 0;
  const totalHearts = 220;

  const bloomInterval = setInterval(() => {
    for (let i = 0; i < 8; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));

      const px = 180 + x * 6.4 * r;
      const py = 165 + y * 6.4 * r;

      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      ctx.font = `${12 + Math.random() * 10}px serif`;
      ctx.fillText('❤', px, py);
      count++;
    }
    if (count >= totalHearts) {
      clearInterval(bloomInterval);
      document.getElementById('btn-after-tree').classList.remove('hidden');
    }
  }, 35);
}

// ==========================================
// SCREEN 4: GIFT BOX -> FULL SCREEN ROSES
// ==========================================
function triggerRoses() {
  const container = document.getElementById('rose-container');
  const roses = ['🌹', '🌷', '🌸', '🌺', '💮'];
  let spawned = 0;

  const interval = setInterval(() => {
    const rose = document.createElement('div');
    rose.className = 'rose-petal';
    rose.innerText = roses[Math.floor(Math.random() * roses.length)];
    rose.style.left = (Math.random() * 96 - 2) + 'vw';
    rose.style.top = (Math.random() * 94 - 2) + 'vh';
    rose.style.setProperty('--r', `${Math.random() * 40 - 20}deg`);
    container.appendChild(rose);
    spawned++;

    if (spawned > 85) {
      clearInterval(interval);
      setTimeout(() => {
        container.innerHTML = '';
        goToScreen(5);
      }, 950);
    }
  }, 20);
}

// ==========================================
// SCREEN 5: 8 POLAROIDS (4 LEFT, 4 RIGHT - NO TEXT OVERLAP)
// ==========================================
function dropPolaroids() {
  const ring = document.getElementById('polaroid-ring');
  if (ring.innerHTML !== '') return;

  const positions = [
    // Left Side 4 Photos
    { top: '4%', left: '3%', rot: '-7deg', img: 'photo1.jpeg' },
    { top: '12%', left: '18%', rot: '5deg', img: 'photo2.jpeg' },
    { bottom: '12%', left: '3%', rot: '6deg', img: 'photo3.jpeg' },
    { bottom: '4%', left: '18%', rot: '-6deg', img: 'photo4.jpeg' },

    // Right Side 4 Photos
    { top: '4%', right: '3%', rot: '7deg', img: 'photo5.jpeg' },
    { top: '12%', right: '18%', rot: '-5deg', img: 'photo6.jpeg' },
    { bottom: '12%', right: '3%', rot: '-6deg', img: 'photo7.jpeg' },
    { bottom: '4%', right: '18%', rot: '6deg', img: 'photo8.jpeg' }
  ];

  positions.forEach((pos, i) => {
    const card = document.createElement('div');
    card.className = 'polaroid-card';
    card.style.setProperty('--rot', pos.rot);
    if (pos.top) card.style.top = pos.top;
    if (pos.bottom) card.style.bottom = pos.bottom;
    if (pos.left) card.style.left = pos.left;
    if (pos.right) card.style.right = pos.right;

    card.innerHTML = `<img src="${pos.img}" alt="Memory">`;
    ring.appendChild(card);

    setTimeout(() => card.classList.add('show'), i * 180);
  });
}
// ==========================================
// SCREEN 6: SECRET DOOR
// ==========================================
function openSecretDoor() {
  document.getElementById('door-panel').classList.add('open');
  setTimeout(() => goToScreen(7), 1300);
}

// ==========================================
// SCREEN 7: SINGLE SCRATCH CARD (photo1.jpeg)
// ==========================================
function initScratchCard() {
  const canvas = document.getElementById('scratchCanvas');
  const ctx = canvas.getContext('2d');
  const imgEl = document.getElementById('scratch-img');

  imgEl.src = 'photo1.jpeg';

  ctx.globalCompositeOperation = 'source-over';
  const grad = ctx.createLinearGradient(0, 0, 270, 270);
  grad.addColorStop(0, '#e6c27a');
  grad.addColorStop(0.5, '#cfa04c');
  grad.addColorStop(1, '#b5842e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 270, 270);

  ctx.fillStyle = '#fff';
  ctx.font = '600 15px Poppins';
  ctx.textAlign = 'center';
  ctx.fillText('Scratch to see it', 135, 132);
  ctx.font = '11px Poppins';
  ctx.fillText('DRAG YOUR FINGER ACROSS', 135, 152);

  let isDrawing = false;
  const scratch = (e) => {
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(e.clientX - rect.left, e.clientY - rect.top, 26, 0, Math.PI * 2);
    ctx.fill();
  };

  canvas.onpointerdown = (e) => { isDrawing = true; canvas.setPointerCapture(e.pointerId); scratch(e); };
  canvas.onpointerup = () => isDrawing = false;
  canvas.onpointermove = scratch;
}
// ==========================================
// SCREEN 8: 3x3 SLIDING PUZZLE
// ==========================================
let tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
let moves = 0;
let seconds = 0;
let timerInterval = null;

function initPuzzle() {
  moves = 0;
  seconds = 0;
  document.getElementById('move-count').innerText = moves;
  document.getElementById('puzzle-timer').innerText = seconds;
  document.getElementById('puzzle-solved-msg').classList.add('hidden');

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    seconds++;
    document.getElementById('puzzle-timer').innerText = seconds;
  }, 1000);

  tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = 0; i < 18; i++) {
    const emptyIdx = tiles.indexOf(8);
    const neighbors = getNeighbors(emptyIdx);
    const rand = neighbors[Math.floor(Math.random() * neighbors.length)];
    [tiles[emptyIdx], tiles[rand]] = [tiles[rand], tiles[emptyIdx]];
  }
  renderPuzzle();
}

function getNeighbors(idx) {
  const res = [];
  if (idx % 3 !== 0) res.push(idx - 1);
  if (idx % 3 !== 2) res.push(idx + 1);
  if (idx >= 3) res.push(idx - 3);
  if (idx < 6) res.push(idx + 3);
  return res;
}

function renderPuzzle() {
  const board = document.getElementById('puzzle-board');
  board.innerHTML = '';
  tiles.forEach((val, idx) => {
    const div = document.createElement('div');
    div.className = val === 8 ? 'tile empty' : 'tile';
    if (val !== 8) {
      const row = Math.floor(val / 3);
      const col = val % 3;
      div.style.backgroundImage = "url('photo2.jpeg')";
      div.style.backgroundPosition = `-${col * 90}px -${row * 90}px`;
      div.onclick = () => moveTile(idx);
    }
    board.appendChild(div);
  });
}

function moveTile(idx) {
  const emptyIdx = tiles.indexOf(8);
  if (getNeighbors(emptyIdx).includes(idx)) {
    [tiles[emptyIdx], tiles[idx]] = [tiles[idx], tiles[emptyIdx]];
    moves++;
    document.getElementById('move-count').innerText = moves;
    renderPuzzle();
    checkPuzzleSolved();
  }
}

function checkPuzzleSolved() {
  const solved = tiles.every((val, idx) => val === idx);
  if (solved) {
    clearInterval(timerInterval);
    const msg = document.getElementById('puzzle-solved-msg');
    msg.innerText = `Fixed it in ${moves} moves and ${seconds}s — never doubted you for a second ❤️`;
    msg.classList.remove('hidden');
  }
}

// ==========================================
// SCREEN 9: ANIMATED ENVELOPE & LOVE LETTER
// ==========================================
function openLetter() {
  document.getElementById('wax-seal').style.opacity = '0';
  document.getElementById('env-flap').classList.add('open');

  setTimeout(() => {
    document.getElementById('envelope-wrapper').classList.add('hidden');
    document.getElementById('letter-heading').innerHTML = 'Monish wrote this for <span>you</span>';
    document.getElementById('letter-paper').classList.remove('hidden');
  }, 650);
}

// ==========================================
// SCREEN 10: PROMISES & CONFETTI
// ==========================================
function updatePromises() {
  const checked = document.querySelectorAll('.promise-item input:checked').length;
  const btn = document.getElementById('official-btn');
  btn.innerText = checked === 5 ? 'Make it official' : `Tick every promise (${checked}/5)`;
}

function makeOfficial() {
  const checked = document.querySelectorAll('.promise-item input:checked').length;
  if (checked < 5) {
    alert('Pehle saare 5 promises tick karein! ❤️');
    return;
  }
  document.getElementById('official-stamp').classList.remove('hidden');
  document.getElementById('official-btn').innerText = 'Sealed ❤️';
  document.getElementById('final-next-btn').classList.remove('hidden');
  launchConfetti();
}

function launchConfetti() {
  const container = document.getElementById('confetti-container');
  const colors = ['#ff4d79', '#ffd166', '#ff85a1', '#c9184a', '#ffb3c6'];
  for (let i = 0; i < 65; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = Math.random() * 0.8 + 's';
    container.appendChild(c);
  }
}