export function buildStandaloneHtml(betyarPhotoDataUrl = '', bgPhotoDataUrl = ''): string {
  const closeScript = '</' + 'script>';
  return `<!doctype html>
<html lang="hu">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Betyár Kondi — Labdapattogtató Játék</title>
  <style>
    * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #FFF8EE;
      color: #1E293B;
      font-family: ui-rounded, 'SF Pro Rounded', 'Nunito', 'Segoe UI', system-ui, sans-serif;
      touch-action: manipulation;
    }
    .game-root {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }
    .hud {
      position: absolute;
      inset: 0;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 14px;
    }
    .hud-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .hud-panel {
      background: rgba(255, 251, 245, 0.95);
      border: 2.5px solid #1E293B;
      border-radius: 14px;
      box-shadow: 0 4px 0 #1E293B;
      padding: 8px 14px;
      display: flex;
      align-items: center;
      gap: 14px;
      font-variant-numeric: tabular-nums;
    }
    .stat-group {
      display: flex;
      flex-direction: column;
      line-height: 1.15;
    }
    .stat-label {
      font-size: 11px;
      font-weight: 700;
      color: #64748B;
    }
    .stat-value {
      font-size: 20px;
      font-weight: 800;
      color: #1E293B;
    }
    .stat-value.accent { color: #EA580C; }
    .hud-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      pointer-events: auto;
    }
    .lives-box {
      background: rgba(255, 251, 245, 0.95);
      border: 2.5px solid #1E293B;
      border-radius: 14px;
      box-shadow: 0 4px 0 #1E293B;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 6px;
      pointer-events: none;
    }
    .heart { width: 22px; height: 22px; transition: transform 0.18s ease, opacity 0.18s ease; }
    .heart.lost { opacity: 0.25; transform: scale(0.85); }
    .icon-btn {
      min-width: 44px;
      min-height: 44px;
      padding: 0 12px;
      border-radius: 12px;
      border: 2.5px solid #1E293B;
      background: #FFFBF5;
      color: #1E293B;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      box-shadow: 0 4px 0 #1E293B;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: transform 0.1s ease;
    }
    .icon-btn:active { transform: translateY(3px); box-shadow: 0 1px 0 #1E293B; }
    .modal-wrap {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      background: rgba(30, 41, 59, 0.28);
    }
    .hidden { display: none !important; }
    .modal-card {
      width: 100%;
      max-width: 440px;
      background: #FFFBF5;
      border: 3px solid #1E293B;
      border-radius: 22px;
      box-shadow: 0 10px 0 #1E293B;
      padding: 24px;
      text-align: center;
    }
    .title {
      margin: 8px 0 6px;
      font-size: 32px;
      font-weight: 900;
      color: #1E293B;
      line-height: 1.1;
    }
    .subtitle {
      margin: 0 0 18px;
      font-size: 14px;
      font-weight: 600;
      color: #475569;
    }
    .rules {
      text-align: left;
      background: #FFF5E6;
      border: 2px solid #E2D5C1;
      border-radius: 14px;
      padding: 12px 14px;
      margin-bottom: 18px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 13.5px;
      font-weight: 600;
      color: #334155;
    }
    .rule-row { display: flex; align-items: center; gap: 10px; }
    .dot { width: 12px; height: 12px; border-radius: 99px; flex-shrink: 0; border: 2px solid #1E293B; }
    .btn-primary {
      width: 100%;
      min-height: 48px;
      border-radius: 14px;
      border: 3px solid #1E293B;
      background: #F97316;
      color: #FFFFFF;
      font-size: 18px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 5px 0 #1E293B;
      transition: transform 0.1s ease, background 0.15s ease;
    }
    .btn-primary:hover { background: #EA580C; }
    .btn-primary:active { transform: translateY(3px); box-shadow: 0 2px 0 #1E293B; }
    .btn-row {
      display: flex;
      gap: 10px;
      margin-top: 10px;
    }
    .btn-secondary {
      flex: 1;
      min-height: 44px;
      border-radius: 12px;
      border: 2.5px solid #1E293B;
      background: #FFFFFF;
      color: #1E293B;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 0 #1E293B;
    }
    .btn-secondary:active { transform: translateY(2px); box-shadow: 0 2px 0 #1E293B; }
    .hint-line {
      margin-top: 14px;
      font-size: 12px;
      font-weight: 600;
      color: #64748B;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin: 14px 0 18px;
      font-variant-numeric: tabular-nums;
    }
    .stat-tile {
      background: #FFF5E6;
      border: 2px solid #E2D5C1;
      border-radius: 12px;
      padding: 10px;
    }
    .record-banner {
      display: inline-block;
      margin-bottom: 8px;
      font-size: 13px;
      font-weight: 800;
      color: #059669;
    }
  </style>
</head>
<body>
  <div class="game-root" id="gameRoot">
    <canvas id="gameCanvas"></canvas>

    <div class="hud hidden" id="hudLayer">
      <div class="hud-top">
        <div class="hud-panel">
          <div class="stat-group">
            <span class="stat-label">Pontszám</span>
            <span class="stat-value accent" id="hudScore">0</span>
          </div>
          <div class="stat-group">
            <span class="stat-label">Rekord</span>
            <span class="stat-value" id="hudBest">0</span>
          </div>
          <div class="stat-group">
            <span class="stat-label">Szint</span>
            <span class="stat-value" id="hudLevel">1</span>
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <div class="lives-box" id="hudLives" aria-label="Életek"></div>
          <div class="hud-actions">
            <button class="icon-btn" id="btnMute" type="button" title="Hang ki/be">Hang: Be</button>
            <button class="icon-btn" id="btnPause" type="button" title="Szünet">Szünet</button>
            <button class="icon-btn" id="btnQuickRestart" type="button" title="Újraindítás">Újra</button>
          </div>
        </div>
      </div>
    </div>

    <div class="modal-wrap" id="menuModal">
      <div class="modal-card">
        ${
          betyarPhotoDataUrl
            ? `<img src="${betyarPhotoDataUrl}" alt="Betyár, a mopsz" style="width:112px;height:84px;object-fit:cover;border-radius:16px;border:3px solid #1E293B;box-shadow:0 4px 0 #1E293B;margin:0 auto 4px;display:block;" />`
            : `<svg width="72" height="58" viewBox="0 0 80 64" aria-hidden="true">
          <ellipse cx="14" cy="24" rx="8" ry="13" fill="#3F2E26" stroke="#1E293B" stroke-width="3" transform="rotate(-18 14 24)" />
          <ellipse cx="66" cy="24" rx="8" ry="13" fill="#3F2E26" stroke="#1E293B" stroke-width="3" transform="rotate(18 66 24)" />
          <ellipse cx="40" cy="30" rx="28" ry="22" fill="#F2D2A9" stroke="#1E293B" stroke-width="3" />
          <ellipse cx="40" cy="38" rx="13" ry="10" fill="#3F2E26" stroke="#1E293B" stroke-width="2.5" />
          <ellipse cx="40" cy="34" rx="5" ry="3.5" fill="#111827" />
          <circle cx="27" cy="28" r="5" fill="#FFF" stroke="#1E293B" stroke-width="2" />
          <circle cx="28" cy="28" r="2.7" fill="#111827" />
          <circle cx="53" cy="28" r="5" fill="#FFF" stroke="#1E293B" stroke-width="2" />
          <circle cx="52" cy="28" r="2.7" fill="#111827" />
          <ellipse cx="43" cy="46" rx="4" ry="6" fill="#FB7185" stroke="#1E293B" stroke-width="2" />
        </svg>`
        }
        <h1 class="title">Betyár Kondi</h1>
        <p class="subtitle">Segíts Betyárnak, a menő mopsznak a levegőben tartani a labdát!</p>
        <div class="rules">
          <div class="rule-row"><span class="dot" style="background:#F97316"></span><span>Labda fejelése: +10 pont (középen +15!)</span></div>
          <div class="rule-row"><span class="dot" style="background:#10B981"></span><span>Csont elkapása: +25 bónusz pont</span></div>
          <div class="rule-row"><span class="dot" style="background:#EF4444"></span><span>Súlyzó vagy földre eső labda: -1 élet (3 élet)</span></div>
        </div>
        <button class="btn-primary" id="btnStart" type="button">Játék indítása</button>
        <div class="btn-row">
          <button class="btn-secondary" id="btnMenuMute" type="button">Hang: Be</button>
        </div>
        <p class="hint-line" id="menuRecordLine">Rekord: 0 pont</p>
        <p class="hint-line">Nyilak / A-D · Egér vagy Érintés · Esc Szünet</p>
      </div>
    </div>

    <div class="modal-wrap hidden" id="pauseModal">
      <div class="modal-card">
        <h2 class="title" style="font-size:28px;">Szünet</h2>
        <p class="subtitle">Betyár épp kifújja magát a törölközőjével.</p>
        <button class="btn-primary" id="btnResume" type="button">Folytatás</button>
        <div class="btn-row">
          <button class="btn-secondary" id="btnPauseRestart" type="button">Újraindítás</button>
          <button class="btn-secondary" id="btnPauseMenu" type="button">Főmenü</button>
        </div>
      </div>
    </div>

    <div class="modal-wrap hidden" id="gameOverModal">
      <div class="modal-card">
        <div class="record-banner hidden" id="newRecordBanner">Új egyéni rekord!</div>
        <h2 class="title" style="font-size:28px;">Játék vége!</h2>
        <p class="subtitle">Szép edzés volt! Betyár készen áll a következő körre.</p>
        <div class="stats-grid">
          <div class="stat-tile">
            <div class="stat-label">Elért pont</div>
            <div class="stat-value accent" id="overScore">0</div>
          </div>
          <div class="stat-tile">
            <div class="stat-label">Rekord</div>
            <div class="stat-value" id="overBest">0</div>
          </div>
          <div class="stat-tile">
            <div class="stat-label">Fejelések</div>
            <div class="stat-value" id="overBounces">0</div>
          </div>
          <div class="stat-tile">
            <div class="stat-label">Csontok</div>
            <div class="stat-value" id="overBones">0</div>
          </div>
        </div>
        <button class="btn-primary" id="btnRestart" type="button">Újraindítás</button>
        <div class="btn-row">
          <button class="btn-secondary" id="btnOverMenu" type="button">Főmenü</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      var HIGH_KEY = 'mopsz_kondi_highscore_v1';
      var MUTE_KEY = 'mopsz_kondi_muted_v1';
      var LOGICAL_H = 680;
      var FLOOR_H = 86;
      var BETYAR_DATA_URI = ${JSON.stringify(betyarPhotoDataUrl)};
      var betyarImg = null;
      if (BETYAR_DATA_URI) {
        betyarImg = new Image();
        betyarImg.src = BETYAR_DATA_URI;
      }
      var BG_DATA_URI = ${JSON.stringify(bgPhotoDataUrl)};
      var bgImg = null;
      if (BG_DATA_URI) {
        bgImg = new Image();
        bgImg.src = BG_DATA_URI;
      }

      function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

      // Web Audio Sound Synthesizer
      var audioCtx = null;
      var muted = false;
      try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) {}

      function unlockAudio() {
        if (muted) return;
        if (!audioCtx) {
          var Ctx = window.AudioContext || window.webkitAudioContext;
          if (Ctx) audioCtx = new Ctx();
        }
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
      }

      function getCtx() {
        if (muted) return null;
        if (!audioCtx) unlockAudio();
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
        return audioCtx;
      }

      function playTone(type, f1, f2, dur, vol, delay) {
        var ctx = getCtx();
        if (!ctx) return;
        var t = ctx.currentTime + (delay || 0);
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f1, t);
        if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.01);
      }

      function playBounce(center) {
        playTone('sine', center ? 310 : 240, center ? 680 : 490, 0.14, 0.22, 0);
        if (center) playTone('triangle', 880, 1180, 0.12, 0.1, 0.03);
      }
      function playWall() { playTone('triangle', 180, 110, 0.06, 0.11, 0); }
      function playBone() {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          playTone('triangle', f, f, 0.12, 0.14, i * 0.045);
        });
      }
      function playHurt() { playTone('sawtooth', 220, 75, 0.28, 0.18, 0); }
      function playLevelUp() {
        [440, 554.37, 659.25, 880].forEach(function (f, i) {
          playTone('sine', f, f, 0.16, 0.13, i * 0.065);
        });
      }
      function playGameOver() {
        [392, 349.23, 329.63, 261.63].forEach(function (f, i) {
          playTone('triangle', f, f * 0.94, 0.18, 0.18, i * 0.16);
        });
      }

      // DOM References
      var root = document.getElementById('gameRoot');
      var canvas = document.getElementById('gameCanvas');
      var ctx = canvas.getContext('2d');
      var hudLayer = document.getElementById('hudLayer');
      var menuModal = document.getElementById('menuModal');
      var pauseModal = document.getElementById('pauseModal');
      var gameOverModal = document.getElementById('gameOverModal');
      var hudScore = document.getElementById('hudScore');
      var hudBest = document.getElementById('hudBest');
      var hudLevel = document.getElementById('hudLevel');
      var hudLives = document.getElementById('hudLives');
      var menuRecordLine = document.getElementById('menuRecordLine');
      var btnMute = document.getElementById('btnMute');
      var btnMenuMute = document.getElementById('btnMenuMute');

      var logicalW = 960;
      var floorY = LOGICAL_H - FLOOR_H;
      var phase = 'MENU';
      var score = 0;
      var highScore = 0;
      try { highScore = Number(localStorage.getItem(HIGH_KEY) || '0') || 0; } catch (e) {}
      var lives = 3;
      var maxLives = 3;
      var level = 1;
      var bounces = 0;
      var bonesCaught = 0;
      var isNewRecord = false;
      var elapsedTime = 0;
      var menuTime = 0;
      var hitstop = 0;
      var shakeTime = 0;
      var shakeMag = 0;

      var pug = {
        x: 480, y: floorY + 12, vx: 0, targetX: null, facing: 1,
        runCycle: 0, squashY: 1, squashVel: 0, towelSwing: 0,
        invuln: 0, happy: 0, dizzy: 0
      };
      var ball = {
        x: 480, y: 150, vx: 90, vy: 0, radius: 21, rotation: 0, spin: 2.2,
        squash: 1, serveTimer: 0, headCooldown: 0
      };
      var items = [];
      var boneTimer = 2.8;
      var dumbbellTimer = 4.8;
      var particles = [];
      var texts = [];
      var held = { left: false, right: false };
      var pointerActive = false;

      function updateMuteLabels() {
        var label = muted ? 'Hang: Ki' : 'Hang: Be';
        btnMute.textContent = label;
        btnMenuMute.textContent = label;
      }

      function toggleMute() {
        muted = !muted;
        try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
        updateMuteLabels();
        if (!muted) { unlockAudio(); playTone('sine', 520, 760, 0.06, 0.12, 0); }
      }

      function syncUi() {
        hudScore.textContent = String(score);
        hudBest.textContent = String(highScore);
        hudLevel.textContent = String(level);
        menuRecordLine.textContent = 'Rekord: ' + highScore + ' pont';

        var heartsHtml = '';
        for (var i = 0; i < maxLives; i++) {
          var lost = i >= lives;
          heartsHtml += '<svg class="heart ' + (lost ? 'lost' : '') + '" viewBox="0 0 24 24" fill="' + (lost ? '#CBD5E1' : '#EF4444') + '" stroke="#1E293B" stroke-width="2"><path d="M12 21s-7.5-4.8-9.6-9.2C.9 8.6 2.6 5 6.2 5c2.1 0 3.7 1.1 4.8 2.6C12.1 6.1 13.7 5 15.8 5c3.6 0 5.3 3.6 3.8 6.8C19.5 16.2 12 21 12 21z"/></svg>';
        }
        hudLives.innerHTML = heartsHtml;

        hudLayer.classList.toggle('hidden', phase === 'MENU');
        menuModal.classList.toggle('hidden', phase !== 'MENU');
        pauseModal.classList.toggle('hidden', phase !== 'PAUSED');
        gameOverModal.classList.toggle('hidden', phase !== 'GAME_OVER');

        if (phase === 'GAME_OVER') {
          document.getElementById('overScore').textContent = String(score);
          document.getElementById('overBest').textContent = String(highScore);
          document.getElementById('overBounces').textContent = String(bounces);
          document.getElementById('overBones').textContent = String(bonesCaught);
          document.getElementById('newRecordBanner').classList.toggle('hidden', !isNewRecord);
        }
      }

      function resize() {
        var w = root.clientWidth || window.innerWidth;
        var h = root.clientHeight || window.innerHeight;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        var prev = logicalW;
        logicalW = clamp(Math.round(LOGICAL_H * (w / h)), 320, 1320);
        if (prev > 0 && prev !== logicalW) {
          var r = logicalW / prev;
          pug.x = clamp(pug.x * r, 48, logicalW - 48);
          ball.x = clamp(ball.x * r, ball.radius, logicalW - ball.radius);
        }
      }

      function spawnBall(gentle) {
        var dir = Math.random() < 0.5 ? -1 : 1;
        ball.x = logicalW * 0.5 + (Math.random() - 0.5) * Math.min(80, logicalW * 0.14);
        ball.y = 115;
        ball.vx = dir * (gentle ? 30 : 45);
        ball.vy = -35;
        ball.rotation = 0;
        ball.spin = dir * 1.2;
        ball.squash = 1;
        ball.serveTimer = gentle ? 0.9 : 1.35;
        ball.headCooldown = 0;
      }

      function startGame() {
        unlockAudio();
        playTone('sine', 520, 760, 0.06, 0.12, 0);
        score = 0;
        lives = maxLives;
        level = 1;
        bounces = 0;
        bonesCaught = 0;
        isNewRecord = false;
        elapsedTime = 0;
        hitstop = 0;
        shakeTime = 0;
        pug.x = logicalW * 0.5;
        pug.vx = 0;
        pug.targetX = null;
        pug.invuln = 0;
        pug.happy = 0;
        pug.dizzy = 0;
        items = [];
        particles = [];
        texts = [];
        boneTimer = 2.6;
        dumbbellTimer = 10.0;
        spawnBall(true);
        phase = 'PLAYING';
        syncUi();
      }

      function addScore(pts) {
        score += pts;
        if (score > highScore) {
          highScore = score;
          isNewRecord = true;
          try { localStorage.setItem(HIGH_KEY, String(highScore)); } catch (e) {}
        }
      }

      function spawnBurst(x, y, color, count, shape) {
        for (var i = 0; i < count; i++) {
          var a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
          var sp = 90 + Math.random() * 190;
          var ml = 0.35 + Math.random() * 0.25;
          particles.push({
            x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
            r: 3 + Math.random() * 4, color: color, life: ml, maxLife: ml, shape: shape
          });
        }
      }

      function addText(x, y, text, color, scale) {
        texts.push({
          x: clamp(x, 85, logicalW - 85), y: y, vy: -54, text: text,
          color: color, life: 0.95, maxLife: 0.95, scale: scale || 1
        });
      }

      function loseLife(reason, fx, fy) {
        lives = Math.max(0, lives - 1);
        hitstop = 0.055;
        shakeTime = 0.28;
        shakeMag = 9;
        playHurt();
        spawnBurst(fx, fy, '#EF4444', 12, 'circle');
        addText(fx, Math.min(fy - 24, floorY - 40), '-1 ÉLET · ' + reason, '#DC2626', 1.1);
        if (lives <= 0) {
          phase = 'GAME_OVER';
          held.left = false;
          held.right = false;
          pointerActive = false;
          playGameOver();
        }
        syncUi();
      }

      function getSpeedMult() { return clamp(1 + (level - 1) * 0.04, 1, 1.24); }

      function spawnItem(kind) {
        var sm = getSpeedMult();
        var margin = 48;
        var x = margin + Math.random() * Math.max(40, logicalW - margin * 2);
        var base = kind === 'bone' ? 115 : 125;
        items.push({
          kind: kind, x: x, y: 36,
          vy: (base + Math.random() * 25) * (1 + (sm - 1) * 0.45),
          rot: Math.random() * Math.PI * 2,
          rotSp: (Math.random() < 0.5 ? -1 : 1) * (kind === 'bone' ? 1.4 : 1.7),
          tele: kind === 'dumbbell' ? 1.25 : 0.45,
          sway: Math.random() * Math.PI * 2
        });
      }

      function update(dt) {
        if (phase === 'MENU') {
          menuTime += dt;
          pug.x = logicalW * 0.5 + Math.sin(menuTime * 1.3) * Math.min(90, logicalW * 0.18);
          pug.vx = Math.cos(menuTime * 1.3) * 110;
          pug.facing = pug.vx >= 0 ? 1 : -1;
          pug.runCycle += dt * 7;
          pug.towelSwing += (clamp(-pug.vx * 0.04, -14, 14) - pug.towelSwing) * Math.min(1, dt * 10);
          var wave = Math.abs(Math.sin(menuTime * 3.1));
          ball.x = pug.x + Math.sin(menuTime * 2.2) * 8;
          ball.y = pug.y - 108 - wave * 145;
          ball.rotation += dt * 2.6;
          pug.squashY = wave < 0.12 ? 0.84 : 1 + (1 - pug.squashY) * 0.1;
          return;
        }
        if (phase !== 'PLAYING') return;
        if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
        if (hitstop > 0) { hitstop = Math.max(0, hitstop - dt); return; }

        elapsedTime += dt;
        var nextLvl = clamp(1 + Math.floor(Math.min(elapsedTime / 30, 3) + Math.floor(score / 240)), 1, 5);
        if (nextLvl > level) {
          level = nextLvl;
          playLevelUp();
          addText(logicalW * 0.5, 150, 'SZUPER! ' + level + '. szint', '#F97316', 1.25);
          syncUi();
        }
        var sm = getSpeedMult();
        if (pug.invuln > 0) pug.invuln = Math.max(0, pug.invuln - dt);
        if (pug.happy > 0) pug.happy = Math.max(0, pug.happy - dt);
        if (pug.dizzy > 0) pug.dizzy = Math.max(0, pug.dizzy - dt);

        var maxSp = Math.max(540, logicalW * 0.78) * (1 + (sm - 1) * 0.35);
        var keyDir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
        if (keyDir !== 0) {
          pug.vx = clamp(pug.vx + keyDir * maxSp * 9.5 * dt, -maxSp, maxSp);
        } else if (pug.targetX !== null) {
          var diff = pug.targetX - pug.x;
          var maxFollow = Math.max(820, logicalW * 1.35);
          var des = clamp(diff * 15, -maxFollow, maxFollow);
          pug.vx += (des - pug.vx) * Math.min(1, dt * 18);
          if (Math.abs(diff) < 2) pug.vx *= 0.6;
        } else {
          pug.vx *= Math.pow(0.001, dt);
          if (Math.abs(pug.vx) < 8) pug.vx = 0;
        }

        pug.x = clamp(pug.x + pug.vx * dt, 48, logicalW - 48);
        if (Math.abs(pug.vx) > 25) {
          pug.facing = pug.vx > 0 ? 1 : -1;
          pug.runCycle += dt * Math.abs(pug.vx) * 0.032;
        } else {
          pug.runCycle *= 0.9;
        }
        pug.towelSwing += (clamp(-pug.vx * 0.035, -18, 18) - pug.towelSwing) * Math.min(1, dt * 12);
        var sf = (1 - pug.squashY) * 140;
        pug.squashVel = (pug.squashVel + sf * dt) * Math.pow(0.04, dt);
        pug.squashY = clamp(pug.squashY + pug.squashVel * dt, 0.72, 1.18);

        if (ball.headCooldown > 0) ball.headCooldown = Math.max(0, ball.headCooldown - dt);
        ball.squash += (1 - ball.squash) * Math.min(1, dt * 12);
        if (ball.serveTimer > 0) {
          ball.serveTimer = Math.max(0, ball.serveTimer - dt);
          ball.rotation += dt * 1.1;
        } else {
          ball.vy += 380 * sm * dt;
          ball.x += ball.vx * dt;
          ball.y += ball.vy * dt;
          ball.rotation += ball.spin * dt;
          if (ball.x - ball.radius < 12) {
            ball.x = 12 + ball.radius;
            ball.vx = Math.abs(ball.vx) * 0.96;
            ball.spin = Math.abs(ball.spin);
            ball.squash = 0.85;
            playWall();
            spawnBurst(ball.x - ball.radius, ball.y, '#CBD5E1', 5, 'circle');
          } else if (ball.x + ball.radius > logicalW - 12) {
            ball.x = logicalW - 12 - ball.radius;
            ball.vx = -Math.abs(ball.vx) * 0.96;
            ball.spin = -Math.abs(ball.spin);
            ball.squash = 0.85;
            playWall();
            spawnBurst(ball.x + ball.radius, ball.y, '#CBD5E1', 5, 'circle');
          }
          if (ball.y - ball.radius < 18) {
            ball.y = 18 + ball.radius;
            ball.vy = Math.abs(ball.vy) * 0.75;
            playWall();
          }
          var headTop = pug.y - 92;
          var headHalf = 52;
          if (ball.headCooldown <= 0 && ball.vy > 0 && ball.y + ball.radius >= headTop && ball.y - ball.radius <= pug.y - 42 && Math.abs(ball.x - pug.x) <= headHalf + ball.radius * 0.7) {
            ball.y = headTop - ball.radius;
            ball.headCooldown = 0.14;
            var hitOff = clamp((ball.x - pug.x) / (headHalf + ball.radius * 0.5), -1, 1);
            var center = Math.abs(hitOff) < 0.28;
            var ang = hitOff * 0.52;
            var bsp = (505 + (sm - 1) * 55) * (center ? 1.04 : 1);
            ball.vx = clamp(Math.sin(ang) * bsp + pug.vx * 0.08, -240, 240);
            ball.vy = -Math.cos(ang) * bsp;
            ball.spin = clamp(ball.vx * 0.013, -5, 5);
            ball.squash = 0.76;
            pug.squashY = 0.77;
            pug.squashVel = 0;
            bounces += 1;
            var pts = center ? 15 : 10;
            addScore(pts);
            playBounce(center);
            spawnBurst(ball.x, headTop, center ? '#FACC15' : '#F97316', center ? 11 : 7, center ? 'star' : 'circle');
            addText(ball.x, headTop - 14, center ? 'TELITALÁLAT +' + pts : '+' + pts, center ? '#D97706' : '#EA580C', center ? 1.15 : 1);
            syncUi();
          }
          if (ball.y + ball.radius >= floorY + 6) {
            loseLife('Lecsúszott a labda!', ball.x, floorY);
            if (phase === 'PLAYING') spawnBall(false);
          }
        }

        boneTimer -= dt;
        if (boneTimer <= 0) {
          spawnItem('bone');
          boneTimer = Math.max(2.3, 4.0 - (sm - 1) * 1.2) + Math.random() * 1.4;
        }
        if (elapsedTime >= 12.0 || score >= 50) {
          dumbbellTimer -= dt;
          if (dumbbellTimer <= 0) {
            var hasDb = items.some(function (it) { return it.kind === 'dumbbell'; });
            if (!hasDb) spawnItem('dumbbell');
            dumbbellTimer = Math.max(5.5, 9.5 - (sm - 1) * 3.0) + Math.random() * 3.5;
          }
        }

        for (var i = items.length - 1; i >= 0; i--) {
          var it = items[i];
          if (it.tele > 0) { it.tele = Math.max(0, it.tele - dt); continue; }
          it.y += it.vy * dt;
          it.rot += it.rotSp * dt;
          it.sway += dt * 4;
          if (it.kind === 'bone') it.x += Math.sin(it.sway) * 28 * dt;
          var hit = Math.abs(it.x - pug.x) <= (it.kind === 'bone' ? 46 : 36) && it.y >= pug.y - 94 && it.y <= pug.y + 8;
          if (hit) {
            if (it.kind === 'bone') {
              bonesCaught += 1;
              addScore(25);
              pug.happy = 0.75;
              pug.squashY = 1.12;
              playBone();
              spawnBurst(it.x, it.y, '#10B981', 12, 'star');
              addText(it.x, it.y - 16, '+25 CSONT!', '#059669', 1.15);
              syncUi();
            } else if (pug.invuln <= 0) {
              pug.invuln = 1.25;
              pug.dizzy = 1.1;
              pug.squashY = 0.74;
              loseLife('Súlyzó találat!', it.x, it.y);
            }
            items.splice(i, 1);
            continue;
          }
          if (it.y >= floorY + 8) {
            if (it.kind === 'dumbbell') spawnBurst(it.x, floorY, '#94A3B8', 6, 'circle');
            items.splice(i, 1);
          }
        }

        for (var j = particles.length - 1; j >= 0; j--) {
          var p = particles[j];
          p.life -= dt;
          if (p.life <= 0) { particles.splice(j, 1); continue; }
          p.vy += 420 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        for (var k = texts.length - 1; k >= 0; k--) {
          var ft = texts[k];
          ft.life -= dt;
          if (ft.life <= 0) { texts.splice(k, 1); continue; }
          ft.y += ft.vy * dt;
        }
      }

      function rrect(x, y, w, h, r) {
        var rad = Math.min(r, w * 0.5, h * 0.5);
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.lineTo(x + w - rad, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
        ctx.lineTo(x + w, y + h - rad);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
        ctx.lineTo(x + rad, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
        ctx.lineTo(x, y + rad);
        ctx.quadraticCurveTo(x, y, x + rad, y);
        ctx.closePath();
      }

      function drawStar(x, y, r, fill, stroke) {
        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        for (var i = 0; i < 10; i++) {
          var rad = i % 2 === 0 ? r : r * 0.45;
          var a = (i * Math.PI) / 5 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      function drawBg() {
        if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
          var iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, logicalW, floorY);
          ctx.clip();
          var cx = logicalW * 0.5, cy = floorY * 0.48;
          var rayR = Math.hypot(logicalW, floorY);
          for (var ri = 0; ri < 24; ri++) {
            var a0 = (ri * Math.PI * 2) / 24;
            var a1 = ((ri + 1) * Math.PI * 2) / 24;
            ctx.fillStyle = ri % 2 === 0 ? '#FCE068' : '#7FD3EA';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a0) * rayR, cy + Math.sin(a0) * rayR);
            ctx.lineTo(cx + Math.cos(a1) * rayR, cy + Math.sin(a1) * rayR);
            ctx.closePath();
            ctx.fill();
          }
          var sc = floorY / ih;
          var dw = iw * sc, dh = ih * sc;
          var dx = (logicalW - dw) * 0.5, dy = 0;
          ctx.drawImage(bgImg, dx, dy, dw, dh);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
          ctx.fillRect(0, 0, logicalW, floorY);
          ctx.restore();
        } else {
          var wg = ctx.createLinearGradient(0, 0, 0, floorY);
          wg.addColorStop(0, '#EAF4FF');
          wg.addColorStop(0.55, '#FFF8EE');
          wg.addColorStop(1, '#F6EAD7');
          ctx.fillStyle = wg;
          ctx.fillRect(0, 0, logicalW, floorY);
        }
        var fg = ctx.createLinearGradient(0, floorY, 0, LOGICAL_H);
        fg.addColorStop(0, '#E3A869');
        fg.addColorStop(1, '#C68244');
        ctx.fillStyle = fg;
        ctx.fillRect(0, floorY, logicalW, LOGICAL_H - floorY);
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, floorY); ctx.lineTo(logicalW, floorY);
        ctx.stroke();
      }

      function drawPug() {
        if (pug.invuln > 0 && Math.floor(pug.invuln * 14) % 2 === 0) {
          ctx.save(); ctx.globalAlpha = 0.45;
        } else {
          ctx.save();
        }
        var out = '#1E293B';
        ctx.translate(pug.x, pug.y);
        ctx.scale(1 + (1 - pug.squashY) * 0.55, pug.squashY);
        ctx.rotate(clamp(pug.vx * 0.00028, -0.14, 0.14));

        // Tail
        ctx.save();
        ctx.translate(-pug.facing * 28, -28);
        ctx.strokeStyle = out; ctx.lineWidth = 3; ctx.fillStyle = '#DFB27D';
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 1.65); ctx.fill(); ctx.stroke();
        ctx.restore();

        // Paws
        var sL = Math.sin(pug.runCycle) * 7;
        var sR = -sL;
        [[-18 + sL * 0.4, -6 + Math.min(0, sL)], [18 + sR * 0.4, -6 + Math.min(0, sR)]].forEach(function (pt) {
          ctx.fillStyle = '#DFB27D'; ctx.strokeStyle = out; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(pt[0], pt[1], 10, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#14B8A6'; ctx.fillRect(pt[0] - 7, pt[1] - 9, 14, 5); ctx.strokeRect(pt[0] - 7, pt[1] - 9, 14, 5);
        });

        // Green knitted sweater torso
        ctx.fillStyle = '#15803D'; ctx.strokeStyle = out; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(0, -31, 31, 27, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.6;
        for (var kx = -18; kx <= 18; kx += 9) {
          ctx.beginPath(); ctx.moveTo(kx, -48); ctx.lineTo(kx, -10); ctx.stroke();
        }
        ctx.strokeStyle = '#ECFDF5'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, -52, 16, 0.25, Math.PI - 0.25); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '700 10.5px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('BETYÁR', 0, -24);
        ctx.fillStyle = '#BBF7D0'; ctx.font = '700 8.5px sans-serif'; ctx.fillText('GYM', 0, -14);

        // Neck towel
        ctx.save(); ctx.translate(0, -49);
        [[-14, -8, 24, 1], [14, -6, 22, 1.1]].forEach(function (tw) {
          ctx.save();
          ctx.translate(tw[0], 4);
          ctx.rotate((pug.towelSwing * tw[3] * Math.PI) / 180);
          ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = out; ctx.lineWidth = 2.8;
          rrect(tw[1], 0, 14, tw[2], 4); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#F97316'; ctx.fillRect(tw[1] + 2, tw[2] - 9, 10, 4);
          ctx.restore();
        });
        ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = out; ctx.lineWidth = 3;
        rrect(-23, -5, 46, 12, 6); ctx.fill(); ctx.stroke();
        ctx.restore();

        // Head (Betyár's real photo portrait if embedded, else cartoon fallback)
        ctx.save(); ctx.translate(0, -70);
        if (betyarImg && betyarImg.complete && betyarImg.naturalWidth > 0) {
          var iw = betyarImg.naturalWidth, ih = betyarImg.naturalHeight;
          ctx.save();
          ctx.beginPath(); ctx.ellipse(0, 0, 38, 29, 0, 0, Math.PI * 2); ctx.clip();
          ctx.drawImage(betyarImg, iw * 0.305, ih * 0.15, iw * 0.25, ih * 0.26, -39, -30, 78, 60);
          ctx.restore();
          ctx.strokeStyle = out; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(0, 0, 38, 29, 0, 0, Math.PI * 2); ctx.stroke();
          if (pug.happy > 0) {
            ctx.fillStyle = '#FB7185'; ctx.strokeStyle = out; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(3, 21, 5, 7, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        } else {
          var eb = Math.sin(pug.runCycle * 1.2) * 0.08;
          ctx.fillStyle = '#3F2E26'; ctx.strokeStyle = out; ctx.lineWidth = 3.2;
          ctx.save(); ctx.translate(-29, -12); ctx.rotate(-0.35 + eb);
          ctx.beginPath(); ctx.ellipse(0, 10, 10, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
          ctx.save(); ctx.translate(29, -12); ctx.rotate(0.35 - eb);
          ctx.beginPath(); ctx.ellipse(0, 10, 10, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();

          ctx.fillStyle = '#F2D2A9'; ctx.strokeStyle = out; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(0, 0, 36, 27, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#3F2E26'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.ellipse(0, 10, 16, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.ellipse(0, 5, 6.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
          var tl = pug.happy > 0 ? 13 : 8;
          ctx.fillStyle = '#FB7185'; ctx.strokeStyle = out; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(3, 17 + tl * 0.25, 4.5, tl * 0.55, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          var ang = Math.atan2(ball.y - (pug.y - 70), ball.x - pug.x);
          var lx = Math.cos(ang) * 2.6, ly = Math.sin(ang) * 2.6;
          [-17, 17].forEach(function (ex) {
            ctx.save(); ctx.translate(ex, -2);
            ctx.fillStyle = '#FFF'; ctx.strokeStyle = out; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(0, 0, 7.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            if (pug.dizzy > 0) {
              ctx.beginPath(); ctx.moveTo(-3.5, -3.5); ctx.lineTo(3.5, 3.5); ctx.moveTo(3.5, -3.5); ctx.lineTo(-3.5, 3.5); ctx.stroke();
            } else {
              ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(lx, ly, 4.3, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(lx - 1.5, ly - 1.5, 1.7, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          });
        }
        ctx.restore();
        ctx.restore();
      }

      function render() {
        var sx = canvas.width / logicalW;
        var sy = canvas.height / LOGICAL_H;
        ctx.save();
        ctx.setTransform(sx, 0, 0, sy, 0, 0);
        if (shakeTime > 0) {
          var m = shakeMag * (shakeTime / 0.28);
          ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2);
        }
        drawBg();

        // Shadows
        ctx.fillStyle = 'rgba(30,41,59,0.22)';
        ctx.beginPath(); ctx.ellipse(pug.x, floorY + 16, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
        var bs = clamp(1 - Math.max(0, floorY - ball.y) / 520, 0.32, 1);
        ctx.fillStyle = 'rgba(30,41,59,' + (0.26 * bs) + ')';
        ctx.beginPath(); ctx.ellipse(ball.x, floorY + 14, ball.radius * 1.15 * bs, 7 * bs, 0, 0, Math.PI * 2); ctx.fill();

        // Items
        items.forEach(function (it) {
          if (it.tele > 0) {
            ctx.save();
            ctx.translate(it.x, 38);
            ctx.fillStyle = it.kind === 'dumbbell' ? '#EF4444' : '#10B981';
            ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#FFF'; ctx.font = '700 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(it.kind === 'dumbbell' ? '!' : '+', 0, 1);
            ctx.restore();
            return;
          }
          ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot);
          if (it.kind === 'bone') {
            ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.8;
            ctx.fillRect(-13, -5, 26, 10); ctx.strokeRect(-13, -5, 26, 10);
            [[-14,-5],[-14,5],[14,-5],[14,5]].forEach(function (k) {
              ctx.beginPath(); ctx.arc(k[0], k[1], 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            });
            ctx.fillRect(-13, -3.5, 26, 7);
          } else {
            ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.8;
            ctx.fillStyle = '#94A3B8'; rrect(-18, -3.5, 36, 7, 3); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#334155'; rrect(-22, -13, 9, 26, 3); ctx.fill(); ctx.stroke();
            rrect(13, -13, 9, 26, 3); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#EF4444'; ctx.fillRect(-19, -7, 3, 14); ctx.fillRect(16, -7, 3, 14);
          }
          ctx.restore();
        });

        drawPug();

        // Ball
        ctx.save();
        ctx.translate(ball.x, ball.y);
        ctx.scale(1 + (1 - ball.squash) * 0.4, ball.squash);
        ctx.rotate(ball.rotation);
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(0, 0, ball.radius, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, ball.radius - 1, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = '#F97316'; ctx.beginPath(); ctx.arc(-ball.radius * 0.72, 0, ball.radius * 0.95, -Math.PI * 0.45, Math.PI * 0.45); ctx.fill();
        ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(ball.radius * 0.72, 0, ball.radius * 0.95, Math.PI * 0.55, Math.PI * 1.45); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.arc(0, 0, ball.radius, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        // Particles & Floating Texts
        particles.forEach(function (p) {
          ctx.save(); ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
          if (p.shape === 'star') drawStar(p.x, p.y, p.r * 1.4, p.color, '#1E293B');
          else { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
        });
        texts.forEach(function (ft) {
          ctx.save(); ctx.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
          ctx.translate(ft.x, ft.y); ctx.scale(ft.scale, ft.scale);
          ctx.font = '800 18px sans-serif'; ctx.textAlign = 'center';
          ctx.lineWidth = 4; ctx.strokeStyle = '#FFFFFF'; ctx.strokeText(ft.text, 0, 0);
          ctx.fillStyle = ft.color; ctx.fillText(ft.text, 0, 0);
          ctx.restore();
        });
        ctx.restore();
      }

      // Events
      window.addEventListener('resize', resize);
      window.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { held.left = true; pug.targetX = null; }
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { held.right = true; pug.targetX = null; }
        else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          if (phase === 'PLAYING') { phase = 'PAUSED'; syncUi(); }
          else if (phase === 'PAUSED') { phase = 'PLAYING'; lastT = performance.now(); syncUi(); }
        } else if (e.key === 'Enter' || e.key === ' ') {
          if (phase === 'MENU' || phase === 'GAME_OVER') { e.preventDefault(); startGame(); }
        }
      });
      window.addEventListener('keyup', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') held.left = false;
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') held.right = false;
      });
      window.addEventListener('blur', function () { held.left = false; held.right = false; pointerActive = false; });

      function mapX(cx) {
        var rect = canvas.getBoundingClientRect();
        return clamp(((cx - rect.left) / (rect.width || 1)) * logicalW, 48, logicalW - 48);
      }
      canvas.addEventListener('pointerdown', function (e) { unlockAudio(); if (phase === 'PLAYING') { pointerActive = true; pug.targetX = mapX(e.clientX); } });
      canvas.addEventListener('pointermove', function (e) { if (phase === 'PLAYING' && (e.pointerType === 'mouse' || pointerActive)) pug.targetX = mapX(e.clientX); });
      window.addEventListener('pointerup', function () { pointerActive = false; });

      document.getElementById('btnStart').addEventListener('click', startGame);
      document.getElementById('btnRestart').addEventListener('click', startGame);
      document.getElementById('btnQuickRestart').addEventListener('click', startGame);
      document.getElementById('btnPauseRestart').addEventListener('click', startGame);
      document.getElementById('btnResume').addEventListener('click', function () { phase = 'PLAYING'; lastT = performance.now(); syncUi(); });
      document.getElementById('btnPause').addEventListener('click', function () { phase = phase === 'PLAYING' ? 'PAUSED' : 'PLAYING'; syncUi(); });
      document.getElementById('btnPauseMenu').addEventListener('click', function () { phase = 'MENU'; syncUi(); });
      document.getElementById('btnOverMenu').addEventListener('click', function () { phase = 'MENU'; syncUi(); });
      btnMute.addEventListener('click', toggleMute);
      btnMenuMute.addEventListener('click', toggleMute);

      updateMuteLabels();
      resize();
      syncUi();
      var lastT = performance.now();
      function loop(now) {
        var dt = Math.min(Math.max((now - lastT) / 1000, 0), 0.05);
        lastT = now;
        update(dt);
        render();
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    })();
  ${closeScript}
</body>
</html>`;
}

function loadImageDataUrl(src: string, maxDim: number, quality: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const iw = img.naturalWidth || maxDim;
        const ih = img.naturalHeight || maxDim;
        const scale = Math.min(1, maxDim / Math.max(iw, ih));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(iw * scale));
        c.height = Math.max(1, Math.round(ih * scale));
        const g = c.getContext('2d');
        if (!g) {
          resolve('');
          return;
        }
        g.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', quality));
      } catch {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = src;
  });
}

export async function downloadStandaloneHtml(): Promise<void> {
  const [betyarDataUrl, bgDataUrl] = await Promise.all([
    loadImageDataUrl('/assets/aistudio/betyar1_958ed8f5.jpg', 360, 0.85),
    loadImageDataUrl('/assets/aistudio/betyar_maci_d85350c8.jpeg', 720, 0.8),
  ]);
  const html = buildStandaloneHtml(betyarDataUrl, bgDataUrl);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'betyar-kondi.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
