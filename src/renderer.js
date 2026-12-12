(function (global) {
  'use strict';

  const NS = (global.OpenUIRedstring = global.OpenUIRedstring || {});

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function drawPolaroidArt(canvas, scene) {
    const c = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    c.clearRect(0, 0, w, h);

    // Vintage film backdrop
    const bg = c.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1e2430');
    bg.addColorStop(1, '#0d1016');
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    c.save();
    if (scene === 'vault') {
      c.strokeStyle = '#ff4d6d';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(0, 20); c.lineTo(w, 120);
      c.moveTo(w, 15); c.lineTo(0, 110);
      c.moveTo(20, 0); c.lineTo(w - 20, h);
      c.stroke();
      c.fillStyle = '#d4af37';
      c.fillRect(w / 2 - 18, h - 55, 36, 45);
      c.strokeStyle = '#f8fafc';
      c.strokeRect(w / 2 - 22, h - 85, 44, 30);
    } else if (scene === 'capsule') {
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.arc(w / 2, h + 35, 78, Math.PI, 0);
      c.fill();
      c.strokeStyle = '#38bdf8';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(w / 2, 34);
      c.lineTo(w / 2 - 24, 78);
      c.lineTo(w / 2 + 24, 78);
      c.closePath();
      c.stroke();
    } else if (scene === 'clock') {
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(w / 2, h / 2, 46, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(w / 2, h / 2); c.lineTo(w / 2, h / 2 - 30);
      c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + 24, h / 2 + 12);
      c.stroke();
    } else if (scene === 'subway') {
      c.fillStyle = '#0f172a';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#f43f5e';
      c.lineWidth = 2;
      c.strokeRect(26, 30, w - 52, h - 46);
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.arc(w / 2 - 20, h / 2 + 16, 7, 0, Math.PI * 2);
      c.arc(w / 2 + 20, h / 2 + 16, 7, 0, Math.PI * 2);
      c.fill();
    } else if (scene === 'blueprint') {
      c.fillStyle = '#0c2d48';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(125, 211, 252, 0.35)';
      c.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 18) {
        c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, h); c.stroke();
      }
      for (let gy = 0; gy < h; gy += 18) {
        c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.stroke();
      }
      c.strokeStyle = '#e0f2fe';
      c.lineWidth = 2;
      c.strokeRect(36, 26, w - 72, h - 52);
    } else {
      // Alley / lighthouse / mask noir silhouette
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.arc(w / 2, 34, 14, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(251, 191, 36, 0.14)';
      c.beginPath();
      c.moveTo(w / 2, 34);
      c.lineTo(24, h);
      c.lineTo(w - 24, h);
      c.closePath();
      c.fill();
    }
    c.restore();

    // Film grain overlay
    c.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i < 65; i++) {
      c.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
    }
  }

  class CaseBoardRenderer {
    constructor(boardEl, yarnSvgEl, uvDarkEl, actionsEl, audio, onAction) {
      this.boardEl = boardEl;
      this.yarnSvgEl = yarnSvgEl;
      this.uvDarkEl = uvDarkEl;
      this.actionsEl = actionsEl;
      this.audio = audio;
      this.onAction = onAction;

      this.itemNodes = {};
      this.itemPositions = {};
      this.yarnLinks = [];
      this.uvSecrets = [];
      this.uvMode = false;
      this.uvPos = { x: 260, y: 210 };
      this.solved = false;
      this.lockDigits = [0, 0, 0];
      this.tapeCardEl = null;
      this.tapeBtnEl = null;
      this.lastKey = '';
      this.lastCaseKey = '';

      this.bindUvTracker();
      global.addEventListener('resize', () => this.redrawYarn());
    }

    bindUvTracker() {
      const updateSpot = (e) => {
        const rect = this.boardEl.getBoundingClientRect();
        this.uvPos.x = e.clientX - rect.left;
        this.uvPos.y = e.clientY - rect.top;
        this.updateUvMask();
      };
      this.boardEl.addEventListener('pointermove', updateSpot);
      this.boardEl.addEventListener('pointerdown', updateSpot);
    }

    setUvMode(on) {
      this.uvMode = Boolean(on);
      this.boardEl.classList.toggle('is-uv-mode', this.uvMode);
      this.audio.playLampSwitch();
      this.updateUvMask();
    }

    updateUvMask() {
      if (this.uvDarkEl) {
        this.uvDarkEl.style.setProperty('--uv-x', this.uvPos.x + 'px');
        this.uvDarkEl.style.setProperty('--uv-y', this.uvPos.y + 'px');
      }
      for (let i = 0; i < this.uvSecrets.length; i++) {
        const entry = this.uvSecrets[i];
        if (!this.uvMode) {
          entry.el.classList.remove('is-lit');
          continue;
        }
        const bRect = this.boardEl.getBoundingClientRect();
        const eRect = entry.el.getBoundingClientRect();
        const cx = eRect.left + eRect.width / 2 - bRect.left;
        const cy = eRect.top + eRect.height / 2 - bRect.top;
        const dist = Math.hypot(cx - this.uvPos.x, cy - this.uvPos.y);
        entry.el.classList.toggle('is-lit', dist < 150);
      }
    }

    render(rootAst) {
      if (!rootAst || rootAst.type === 'PendingRef') return;

      const props = rootAst.props || {};
      const caseNo = props.caseNumber || 'CASE #01';
      const title = props.title || 'UNTITLED INVESTIGATION';
      const tone = props.boardTone || 'cork';

      const caseHeaderEl = document.getElementById('case-header-title');
      if (caseHeaderEl) caseHeaderEl.textContent = `${caseNo} — ${title}`;

      const caseIdentity = caseNo + '::' + title;
      if (caseIdentity !== this.lastCaseKey) {
        this.lastCaseKey = caseIdentity;
        this.itemPositions = {};
        this.solved = false;
        this.lockDigits = [0, 0, 0];
        this.audio.stopTape();
      }

      const sig = JSON.stringify(rootAst);
      if (sig === this.lastKey) return;
      this.lastKey = sig;

      this.boardEl.dataset.tone = tone;

      // Clear previous pinned cards (preserve yarnSvgEl and uvDarkEl)
      Array.from(this.boardEl.children).forEach((child) => {
        if (child !== this.yarnSvgEl && child !== this.uvDarkEl) {
          child.remove();
        }
      });

      this.itemNodes = {};
      this.yarnLinks = [];
      this.uvSecrets = [];
      this.tapeCardEl = null;
      this.tapeBtnEl = null;
      if (this.actionsEl) this.actionsEl.innerHTML = '';

      const boardW = this.boardEl.clientWidth || 960;
      const scaleX = boardW < 920 ? Math.max(0.55, (boardW - 30) / 890) : 1;

      const items = (Array.isArray(props.items) ? props.items : []).filter(
        (m) => m && m.type !== 'PendingRef'
      );

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const ip = item.props || {};

        if (item.type === 'YarnLink') {
          this.yarnLinks.push(ip);
          continue;
        }
        if (item.type === 'CaseAction') {
          if (this.actionsEl) {
            const btn = el('button', 'desk-stamp-btn style-' + (ip.style || 'brass'), ip.label || 'ACTION');
            btn.type = 'button';
            btn.addEventListener('click', () => {
              if (this.onAction) this.onAction(ip.actionId || 'NEXT_CASE');
            });
            this.actionsEl.appendChild(btn);
          }
          continue;
        }

        let cardEl = null;
        if (item.type === 'Polaroid') cardEl = this.buildPolaroid(item.id, ip);
        else if (item.type === 'StickyNote') cardEl = this.buildStickyNote(item.id, ip);
        else if (item.type === 'ManilaDossier') cardEl = this.buildDossier(item.id, ip);
        else if (item.type === 'TapeDeck') cardEl = this.buildTapeDeck(item.id, ip);
        else if (item.type === 'CipherLock') cardEl = this.buildCipherLock(item.id, ip);

        if (cardEl) {
          const savedPos = this.itemPositions[item.id];
          const rawX = Number(ip.x) || 60;
          const x = savedPos ? savedPos.x : Math.round(rawX * scaleX);
          const y = savedPos ? savedPos.y : Number(ip.y) || 60;
          cardEl.style.left = x + 'px';
          cardEl.style.top = y + 'px';
          this.makeDraggable(cardEl, item.id);
          this.boardEl.insertBefore(cardEl, this.yarnSvgEl);
          if (item.id) this.itemNodes[item.id] = cardEl;
        }
      }

      if (this.solved) {
        this.showSolvedStamp(false);
      }

      requestAnimationFrame(() => {
        this.redrawYarn();
        this.updateUvMask();
      });
    }

    makeDraggable(cardEl, id) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let origLeft = 0;
      let origTop = 0;

      cardEl.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, input')) return;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        origLeft = parseFloat(cardEl.style.left) || 0;
        origTop = parseFloat(cardEl.style.top) || 0;
        if (this.yarnSvgEl && this.yarnSvgEl.parentNode === this.boardEl) {
          this.boardEl.insertBefore(cardEl, this.yarnSvgEl);
        }
        cardEl.classList.add('is-dragging');
        cardEl.setPointerCapture(e.pointerId);
      });

      cardEl.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const maxX = Math.max(40, this.boardEl.clientWidth - cardEl.offsetWidth - 10);
        const maxY = Math.max(40, this.boardEl.clientHeight - cardEl.offsetHeight - 10);
        const nx = Math.max(10, Math.min(maxX, origLeft + (e.clientX - startX)));
        const ny = Math.max(10, Math.min(maxY, origTop + (e.clientY - startY)));
        cardEl.style.left = nx + 'px';
        cardEl.style.top = ny + 'px';
        if (id) this.itemPositions[id] = { x: nx, y: ny };
        this.redrawYarn();
        this.updateUvMask();
      });

      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        cardEl.classList.remove('is-dragging');
        this.audio.playPinSnap();
      };

      cardEl.addEventListener('pointerup', endDrag);
      cardEl.addEventListener('pointercancel', endDrag);
    }

    attachUvBadge(parent, uvText) {
      if (!uvText) return;
      const badge = el('div', 'uv-secret', uvText);
      parent.appendChild(badge);
      this.uvSecrets.push({ el: badge });
    }

    buildPolaroid(id, p) {
      const card = el('article', 'pin-card polaroid-card');
      card.style.setProperty('--tilt', (p.tilt || -3) + 'deg');
      card.appendChild(el('span', 'pushpin pin-red'));

      const frame = el('div', 'polaroid-photo');
      const canvas = el('canvas');
      canvas.width = 212;
      canvas.height = 148;
      drawPolaroidArt(canvas, p.scene || 'vault');
      frame.appendChild(canvas);
      this.attachUvBadge(frame, p.uvClue);

      card.appendChild(frame);
      card.appendChild(el('div', 'polaroid-caption', p.caption || 'EVIDENCE PHOTO'));
      return card;
    }

    buildStickyNote(id, p) {
      const card = el('article', 'pin-card sticky-card tone-' + (p.color || 'canary'));
      card.style.setProperty('--tilt', (p.tilt || 2) + 'deg');
      card.appendChild(el('span', 'masking-tape'));
      card.appendChild(el('h3', 'sticky-heading', p.heading || 'NOTE'));
      card.appendChild(el('p', 'sticky-body', p.body || ''));
      this.attachUvBadge(card, p.uvClue);
      return card;
    }

    buildDossier(id, p) {
      const card = el('article', 'pin-card dossier-card');
      card.appendChild(el('span', 'pushpin pin-brass'));
      const tab = el('div', 'dossier-tab', p.classification || 'CONFIDENTIAL');
      card.appendChild(tab);
      card.appendChild(el('h3', 'dossier-subject', p.subject || 'SUBJECT'));
      card.appendChild(el('p', 'dossier-summary', p.summary || ''));
      this.attachUvBadge(card, p.uvClue);
      return card;
    }

    buildTapeDeck(id, p) {
      const card = el('article', 'pin-card tape-card');
      card.appendChild(el('span', 'pushpin pin-brass'));
      card.appendChild(el('div', 'tape-label', p.label || 'EVIDENCE TAPE'));

      const reels = el('div', 'tape-reels');
      reels.appendChild(el('span', 'tape-reel'));
      reels.appendChild(el('div', 'tape-window', p.morseCode || '..---'));
      reels.appendChild(el('span', 'tape-reel'));
      card.appendChild(reels);

      const transcript = el('div', 'tape-transcript', p.transcript || '');
      card.appendChild(transcript);

      const isPlaying = this.audio.tapePlaying;
      if (isPlaying) card.classList.add('is-playing');
      const btn = el('button', 'tape-play-btn', isPlaying ? '■ STOP TAPE' : '▶ PLAY MORSE TAPE');
      btn.type = 'button';
      this.tapeCardEl = card;
      this.tapeBtnEl = btn;
      btn.addEventListener('click', () => {
        if (this.audio.tapePlaying) {
          this.audio.stopTape();
          if (this.tapeCardEl) this.tapeCardEl.classList.remove('is-playing');
          if (this.tapeBtnEl) this.tapeBtnEl.textContent = '▶ PLAY MORSE TAPE';
          return;
        }
        card.classList.add('is-playing');
        btn.textContent = '■ STOP TAPE';
        this.audio.playMorseTape(
          p.morseCode || '..---',
          () => {},
          () => {
            if (this.tapeCardEl) this.tapeCardEl.classList.remove('is-playing');
            if (this.tapeBtnEl) this.tapeBtnEl.textContent = '▶ PLAY MORSE TAPE';
          }
        );
      });
      card.appendChild(btn);
      return card;
    }

    buildCipherLock(id, p) {
      const card = el('article', 'pin-card lock-card');
      card.appendChild(el('span', 'pushpin pin-red'));
      card.appendChild(el('div', 'lock-title', p.label || 'EVIDENCE LOCK'));
      card.appendChild(el('div', 'lock-hint', p.hint || 'Combine 3 clues'));

      const digits = this.lockDigits;
      const drumsRow = el('div', 'lock-drums');

      for (let i = 0; i < 3; i++) {
        const col = el('div', 'drum-col');
        const up = el('button', 'drum-step', '▲');
        up.type = 'button';
        const val = el('div', 'drum-val', String(digits[i]));
        const down = el('button', 'drum-step', '▼');
        down.type = 'button';

        const shift = (delta) => {
          digits[i] = (digits[i] + delta + 10) % 10;
          val.textContent = String(digits[i]);
          this.audio.playDialClick();
        };

        up.addEventListener('click', () => shift(1));
        down.addEventListener('click', () => shift(-1));
        col.addEventListener('wheel', (e) => {
          e.preventDefault();
          shift(e.deltaY < 0 ? 1 : -1);
        });

        col.appendChild(up);
        col.appendChild(val);
        col.appendChild(down);
        drumsRow.appendChild(col);
      }

      card.appendChild(drumsRow);

      const unlockBtn = el('button', 'lock-submit-btn', 'CRACK CASE LOCK');
      unlockBtn.type = 'button';
      unlockBtn.addEventListener('click', () => {
        const entered = digits.join('');
        const target = String(p.solution || '472').trim();
        if (entered === target) {
          this.solved = true;
          this.showSolvedStamp(true);
        } else {
          card.classList.remove('is-wrong');
          void card.offsetWidth;
          card.classList.add('is-wrong');
          this.audio.playWrongBuzz();
        }
      });
      card.appendChild(unlockBtn);
      return card;
    }

    showSolvedStamp(playSound) {
      if (this.boardEl.querySelector('.solved-stamp')) return;
      const stamp = el('div', 'solved-stamp', 'CASE SOLVED');
      this.boardEl.insertBefore(stamp, this.uvDarkEl);
      if (playSound) this.audio.playStampSolved();
    }

    redrawYarn() {
      const svg = this.yarnSvgEl;
      if (!svg) return;
      svg.innerHTML = '';

      const w = this.boardEl.clientWidth;
      const h = this.boardEl.clientHeight;
      if (!w || !h) return;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

      const palette = {
        red: '#c81e2b',
        gold: '#d49b24',
        cyan: '#0ea5e9'
      };

      for (let i = 0; i < this.yarnLinks.length; i++) {
        const link = this.yarnLinks[i];
        const aEl = this.itemNodes[link.fromId];
        const bEl = this.itemNodes[link.toId];
        if (!aEl || !bEl) continue;

        const x1 = (parseFloat(aEl.style.left) || 0) + aEl.offsetWidth / 2;
        const y1 = (parseFloat(aEl.style.top) || 0) + 14;
        const x2 = (parseFloat(bEl.style.left) || 0) + bEl.offsetWidth / 2;
        const y2 = (parseFloat(bEl.style.top) || 0) + 14;

        const mx = (x1 + x2) / 2;
        const sag = Math.min(90, Math.hypot(x2 - x1, y2 - y1) * 0.16 + 18);
        const my = (y1 + y2) / 2 + sag;

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', palette[link.color] || palette.red);
        path.setAttribute('stroke-width', '2.6');
        path.setAttribute('stroke-linecap', 'round');
        svg.appendChild(path);
      }
    }
  }

  NS.CaseBoardRenderer = CaseBoardRenderer;
})(window);
