(function (global) {
  'use strict';

  const NS = (global.OpenUIRedstring = global.OpenUIRedstring || {});

  function storageGet(key, fallback) {
    try {
      const val = global.localStorage ? global.localStorage.getItem(key) : null;
      return val !== null && val !== undefined ? val : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      if (global.localStorage) global.localStorage.setItem(key, value);
    } catch (_) {}
  }

  const MORSE_DIGITS = {
    '0': '-----',
    '1': '.----',
    '2': '..---',
    '3': '...--',
    '4': '....-',
    '5': '.....',
    '6': '-....',
    '7': '--...',
    '8': '---..',
    '9': '----.'
  };

  const CASES = [
    {
      id: 'case-01-heist',
      label: 'CASE #01 HEIST',
      keywords: ['heist', 'museum', 'louvre', 'art', 'theft', 'maling', 'pencurian', 'lukisan'],
      code: [
        'root = CaseBoard("CASE #01", "THE MIDNIGHT GALLERY HEIST", "cork", [photo1, note1, file1, tape1, lock1, y1, y2, y3, act1, act2, act3])',
        'photo1 = Polaroid("East Wing Laser — 02:14 AM", "vault", 48, 38, -4, "UV INK // 1st DIGIT: 4")',
        'note1 = StickyNote("GUARD LOG", "Night patrol passed Sector B. Check UV lamp on memo!", "canary", 318, 52, 3, "UV INK // 2nd DIGIT: 7")',
        'file1 = ManilaDossier("SUSPECT: \'THE FOX\'", "CONFIDENTIAL", "Black sedan seen near Seine Bridge. Wiretap recovered at pier.", 52, 305, "ORDER: PHOTO -> NOTE -> TAPE")',
        'tape1 = TapeDeck("EVIDENCE REEL A-7", "..---", "Morse pulse decoded -> 3rd DIGIT: 2", 342, 316)',
        'lock1 = CipherLock("VAULT CRYPTEX", "472", "Use UV Lamp [U] + Play Tape", 632, 165)',
        'y1 = YarnLink("photo1", "file1", "red")',
        'y2 = YarnLink("note1", "tape1", "red")',
        'y3 = YarnLink("tape1", "lock1", "gold")',
        'act1 = CaseAction("PIN INFORMANT TIP", "ADD_TIP", "brass")',
        'act2 = CaseAction("SCRAMBLE CLUES", "SCRAMBLE", "ink")',
        'act3 = CaseAction("NEXT CASE FILE", "NEXT_CASE", "red-stamp")'
      ].join('\n')
    },
    {
      id: 'case-02-apollo',
      label: 'CASE #02 APOLLO-19',
      keywords: ['space', 'apollo', 'astronaut', 'nasa', 'signal', 'capsule', 'antariksa', 'roket'],
      code: [
        'root = CaseBoard("CASE #02", "APOLLO-19 BLACKOUT", "slate", [photo1, note1, file1, tape1, lock1, y1, y2, y3, act1, act2, act3])',
        'photo1 = Polaroid("Lunar Module Telemetry Bay", "capsule", 54, 44, -3, "UV INK // 1st DIGIT: 9")',
        'note1 = StickyNote("ORBITAL NOTE", "Houston antenna lost carrier lock during dark-side burn.", "mint", 326, 48, 2, "CHECK DOSSIER UV STAMP")',
        'file1 = ManilaDossier("FLIGHT DIRECTOR MEMO", "TOP SECRET", "Override code split between capsule photo, dossier, and distress reel.", 58, 308, "UV INK // 2nd DIGIT: 1")',
        'tape1 = TapeDeck("DISTRESS BEACON", ".....", "Morse burst -> 3rd DIGIT: 5", 345, 314)',
        'lock1 = CipherLock("AIRLOCK OVERRIDE", "915", "Photo UV + Dossier UV + Tape", 636, 162)',
        'y1 = YarnLink("photo1", "note1", "cyan")',
        'y2 = YarnLink("file1", "tape1", "red")',
        'y3 = YarnLink("note1", "lock1", "gold")',
        'act1 = CaseAction("PIN INFORMANT TIP", "ADD_TIP", "brass")',
        'act2 = CaseAction("SCRAMBLE CLUES", "SCRAMBLE", "ink")',
        'act3 = CaseAction("NEXT CASE FILE", "NEXT_CASE", "red-stamp")'
      ].join('\n')
    },
    {
      id: 'case-03-clockmaker',
      label: 'CASE #03 CLOCKMAKER',
      keywords: ['clock', 'watch', 'alibi', 'time', 'jam', 'detective', 'misteri', 'pembunuhan'],
      code: [
        'root = CaseBoard("CASE #03", "THE CLOCKMAKER\'S ALIBI", "archive", [photo1, note1, file1, tape1, lock1, y1, y2, y3, act1, act2, act3])',
        'photo1 = Polaroid("Shattered Grandfather Clock", "clock", 46, 42, -5, "UV INK // 1st DIGIT: 3")',
        'note1 = StickyNote("WORKSHOP RECEIPT", "Eight brass escapement gears ordered under alias.", "peach", 316, 44, 4, "UV INK // 2nd DIGIT: 8")',
        'file1 = ManilaDossier("WITNESS STATEMENT", "CLASSIFIED", "Bell tower chimed late at midnight. Tape captured chime rhythm.", 48, 306, "PHOTO -> RECEIPT -> CHIME")',
        'tape1 = TapeDeck("BELL TOWER REEL", "-....", "Morse chime -> 3rd DIGIT: 6", 340, 316)',
        'lock1 = CipherLock("WORKSHOP SAFE", "386", "Shine UV Lamp on Photo & Note", 632, 168)',
        'y1 = YarnLink("photo1", "note1", "red")',
        'y2 = YarnLink("file1", "photo1", "red")',
        'y3 = YarnLink("tape1", "lock1", "gold")',
        'act1 = CaseAction("PIN INFORMANT TIP", "ADD_TIP", "brass")',
        'act2 = CaseAction("SCRAMBLE CLUES", "SCRAMBLE", "ink")',
        'act3 = CaseAction("NEXT CASE FILE", "NEXT_CASE", "red-stamp")'
      ].join('\n')
    },
    {
      id: 'case-04-subway',
      label: 'CASE #04 SUBWAY',
      keywords: ['subway', 'tokyo', 'train', 'ghost', 'station', 'kereta', 'stasiun', 'hantu'],
      code: [
        'root = CaseBoard("CASE #04", "TOKYO SUBWAY GHOST", "crimson-felt", [photo1, note1, file1, tape1, lock1, y1, y2, y3, act1, act2, act3])',
        'photo1 = Polaroid("Platform 0 — 00:42 JST", "subway", 52, 42, -2, "UV INK // 1st DIGIT: 6")',
        'note1 = StickyNote("CONDUCTOR STUB", "Phantom express stopped at sealed tunnel gate.", "lavender", 324, 50, 3, "UV INK // 2nd DIGIT: 0")',
        'file1 = ManilaDossier("TRANSIT BUREAU LOG", "RESTRICTED", "CCTV static shows passenger carrying brass suitcase.", 52, 306, "CHECK UV + TUNNEL TAPE")',
        'tape1 = TapeDeck("TUNNEL INTERCOM", "....-", "Morse track ID -> 3rd DIGIT: 4", 344, 314)',
        'lock1 = CipherLock("TUNNEL GATE LOCK", "604", "UV Photo + UV Stub + Intercom", 636, 166)',
        'y1 = YarnLink("photo1", "file1", "red")',
        'y2 = YarnLink("note1", "file1", "cyan")',
        'y3 = YarnLink("tape1", "lock1", "gold")',
        'act1 = CaseAction("PIN INFORMANT TIP", "ADD_TIP", "brass")',
        'act2 = CaseAction("SCRAMBLE CLUES", "SCRAMBLE", "ink")',
        'act3 = CaseAction("NEXT CASE FILE", "NEXT_CASE", "red-stamp")'
      ].join('\n')
    },
    {
      id: 'case-05-architect',
      label: 'CASE #05 ARCHITECT',
      keywords: ['architect', 'blueprint', 'vault', 'leak', 'bank', 'arsitek', 'brankas', 'korupsi'],
      code: [
        'root = CaseBoard("CASE #05", "THE PHANTOM ARCHITECT", "cork", [photo1, note1, file1, tape1, lock1, y1, y2, y3, act1, act2, act3])',
        'photo1 = Polaroid("Sub-Basement Blueprint #8", "blueprint", 48, 40, -4, "UV INK // 1st DIGIT: 8")',
        'note1 = StickyNote("COFFEE STAINED MEMO", "Elevator shaft bypasses floor 3 entirely.", "canary", 318, 48, 2, "CHECK DOSSIER FOR 2nd DIGIT")',
        'file1 = ManilaDossier("ARCHIVE BREACH", "EYES ONLY", "Master keycard cloned from chief surveyor.", 50, 304, "UV INK // 2nd DIGIT: 2")',
        'tape1 = TapeDeck("VAULT VOICE MEMO", "----.", "Morse final key -> 3rd DIGIT: 9", 342, 315)',
        'lock1 = CipherLock("ARCHIVE CRYPTEX", "829", "Photo UV + Dossier UV + Tape", 634, 166)',
        'y1 = YarnLink("photo1", "note1", "red")',
        'y2 = YarnLink("note1", "file1", "red")',
        'y3 = YarnLink("tape1", "lock1", "gold")',
        'act1 = CaseAction("PIN INFORMANT TIP", "ADD_TIP", "brass")',
        'act2 = CaseAction("SCRAMBLE CLUES", "SCRAMBLE", "ink")',
        'act3 = CaseAction("NEXT CASE FILE", "NEXT_CASE", "red-stamp")'
      ].join('\n')
    }
  ];

  function pickCaseForPrompt(promptText) {
    const q = String(promptText || '').toLowerCase().trim();
    if (!q) return CASES[0];

    let best = null;
    let bestScore = 0;
    for (let i = 0; i < CASES.length; i++) {
      const c = CASES[i];
      let score = 0;
      for (let k = 0; k < c.keywords.length; k++) {
        if (q.includes(c.keywords[k])) score += 2;
      }
      if (score > bestScore) {
        bestScore = score;
        best = c;
      }
    }
    if (best) return best;
    return synthesizeMysteryFromPrompt(q);
  }

  function synthesizeMysteryFromPrompt(promptText) {
    const clean = promptText.replace(/[^a-zA-Z0-9\s-]/g, '').trim().slice(0, 26).toUpperCase() || 'CLASSIFIED INCIDENT';
    let hash = 0;
    for (let i = 0; i < promptText.length; i++) {
      hash = (hash * 31 + promptText.charCodeAt(i)) >>> 0;
    }

    const tones = ['cork', 'slate', 'archive', 'crimson-felt'];
    const scenes = ['alley', 'lighthouse', 'mask', 'vault', 'capsule', 'clock', 'subway', 'blueprint'];
    const colors = ['canary', 'mint', 'peach', 'lavender'];

    const tone = tones[hash % tones.length];
    const scene = scenes[(hash >> 2) % scenes.length];
    const noteCol = colors[(hash >> 4) % colors.length];

    const d1 = String((hash % 9) + 1);
    const d2 = String(((hash >> 3) % 9) + 1);
    const d3 = String(((hash >> 6) % 9) + 1);
    const solution = d1 + d2 + d3;
    const morse = MORSE_DIGITS[d3] || '....-';
    const caseNo = 'CASE #' + String(10 + (hash % 89));

    const code = [
      `root = CaseBoard("${caseNo}", "${clean}", "${tone}", [photo1, note1, file1, tape1, lock1, y1, y2, y3, act1, act2, act3])`,
      `photo1 = Polaroid("Scene Capture — ${clean}", "${scene}", 50, 42, -3, "UV INK // 1st DIGIT: ${d1}")`,
      `note1 = StickyNote("FIELD NOTE", "Witness report linked to ${clean}. Inspect under UV!", "${noteCol}", 320, 48, 3, "UV INK // 2nd DIGIT: ${d2}")`,
      `file1 = ManilaDossier("INCIDENT REPORT", "EYES ONLY", "Forensic sweep complete for ${clean}. Decode Morse tape for final digit.", 50, 306, "ORDER: PHOTO -> NOTE -> TAPE")`,
      `tape1 = TapeDeck("INTERCEPTED REEL", "${morse}", "Morse final digit -> 3rd DIGIT: ${d3}", 342, 316)`,
      `lock1 = CipherLock("EVIDENCE LOCK", "${solution}", "UV Photo + UV Note + Morse Tape", 634, 165)`,
      'y1 = YarnLink("photo1", "file1", "red")',
      'y2 = YarnLink("note1", "tape1", "red")',
      'y3 = YarnLink("tape1", "lock1", "gold")',
      'act1 = CaseAction("PIN INFORMANT TIP", "ADD_TIP", "brass")',
      'act2 = CaseAction("SCRAMBLE CLUES", "SCRAMBLE", "ink")',
      'act3 = CaseAction("NEXT CASE FILE", "NEXT_CASE", "red-stamp")'
    ].join('\n');

    return { id: 'custom-' + hash, label: caseNo, code: code };
  }

  function mutateCaseCode(currentCode, actionId) {
    let lines = String(currentCode || CASES[0].code).split(/\r?\n/);

    if (actionId === 'ADD_TIP') {
      let n = 1;
      while (new RegExp('\\btip' + n + '\\b').test(String(currentCode || ''))) n++;
      const tipId = 'tip' + n;
      const linkId = 'yl' + n;
      const x = 310 + ((n * 45) % 240);
      const y = 175 + ((n * 35) % 120);
      const hints = [
        'Informant confirms Photo UV holds digit #1.',
        'Sticky note ultraviolet watermark reveals digit #2.',
        'Play the Tape Deck and count Morse dots/dashes for digit #3.'
      ];
      const tipText = hints[(n - 1) % hints.length];
      let lockId = 'lock1';
      for (let i = 0; i < lines.length; i++) {
        const lm = lines[i].match(/^\s*([a-zA-Z_][a-zA-Z0-9_-]*)\s*=\s*CipherLock\(/);
        if (lm) {
          lockId = lm[1];
          break;
        }
      }
      lines = lines.map((line) => {
        if (line.includes('CaseBoard(')) {
          return line.replace(/\[([^\]]+)\]/, (_, inner) => `[${inner}, ${tipId}, ${linkId}]`);
        }
        return line;
      });
      lines.push(`${tipId} = StickyNote("INFORMANT TIP #${n}", "${tipText}", "mint", ${x}, ${y}, -2, "UV CONFIRMED")`);
      lines.push(`${linkId} = YarnLink("${tipId}", "${lockId}", "cyan")`);
      return lines.join('\n');
    }

    if (actionId === 'SCRAMBLE') {
      return lines
        .map((line) => {
          if (line.includes('Polaroid(') || line.includes('StickyNote(')) {
            const tilt = Math.floor(Math.random() * 13) - 6;
            if (/,\s*-?\d+,\s*"([^"]*)"\)$/.test(line)) {
              return line.replace(/,\s*-?\d+,\s*"([^"]*)"\)$/, `, ${tilt}, "$1")`);
            }
            return line.replace(/,\s*-?\d+\)$/, `, ${tilt})`);
          }
          return line;
        })
        .join('\n');
    }

    return lines.join('\n');
  }

  class AIProvider {
    constructor() {
      this.mode = 'demo';
      this.endpoint = storageGet('redstring_api_endpoint', 'https://api.openai.com/v1/chat/completions');
      this.apiKey = storageGet('redstring_api_key', '');
      this.model = storageGet('redstring_api_model', 'gpt-4o-mini');
      this.activeTimer = null;
      this.abortController = null;
    }

    configure(cfg) {
      if (cfg.mode) this.mode = cfg.mode;
      if (cfg.endpoint !== undefined) {
        this.endpoint = cfg.endpoint.trim();
        storageSet('redstring_api_endpoint', this.endpoint);
      }
      if (cfg.apiKey !== undefined) {
        this.apiKey = cfg.apiKey.trim();
        storageSet('redstring_api_key', this.apiKey);
      }
      if (cfg.model !== undefined) {
        this.model = cfg.model.trim();
        storageSet('redstring_api_model', this.model);
      }
    }

    cancelStream() {
      if (this.activeTimer) {
        clearInterval(this.activeTimer);
        this.activeTimer = null;
      }
      if (this.abortController) {
        this.abortController.abort();
        this.abortController = null;
      }
    }

    streamCodeString(code, onChunk, onDone) {
      this.cancelStream();
      let cursor = 0;
      const step = 30;
      this.activeTimer = setInterval(() => {
        cursor = Math.min(code.length, cursor + step);
        const slice = code.slice(0, cursor);
        const done = cursor >= code.length;
        onChunk(slice, done);
        if (done) {
          clearInterval(this.activeTimer);
          this.activeTimer = null;
          if (onDone) onDone(slice);
        }
      }, 16);
    }

    async generateFromPrompt(promptText, onChunk, onDone, onError) {
      if (this.mode === 'live' && this.apiKey) {
        try {
          await this._streamLiveLLM(
            'Create an OpenUI Redstring detective caseboard for: ' + promptText,
            onChunk,
            onDone
          );
          return;
        } catch (err) {
          if (err.name === 'AbortError') return;
          if (onError) onError(err);
        }
      }
      const c = pickCaseForPrompt(promptText);
      this.streamCodeString(c.code, onChunk, onDone);
    }

    async streamCase(caseId, onChunk, onDone) {
      const found = CASES.find((c) => c.id === caseId) || CASES[0];
      this.streamCodeString(found.code, onChunk, onDone);
    }

    async handleAction(actionId, currentCode, currentCaseIdx, onChunk, onDone, onError) {
      if (actionId === 'NEXT_CASE') {
        const nextIdx = (currentCaseIdx + 1) % CASES.length;
        this.streamCodeString(CASES[nextIdx].code, onChunk, (finalCode) => {
          if (onDone) onDone(finalCode, nextIdx);
        });
        return;
      }

      if (this.mode === 'live' && this.apiKey) {
        try {
          await this._streamLiveLLM(
            `Apply action "${actionId}" to this OpenUI Redstring caseboard and return the complete updated OpenUI Lang:\n\n${currentCode}`,
            onChunk,
            onDone
          );
          return;
        } catch (err) {
          if (err.name === 'AbortError') return;
          if (onError) onError(err);
        }
      }

      const mutated = mutateCaseCode(currentCode, actionId);
      this.streamCodeString(mutated, onChunk, onDone);
    }

    async _streamLiveLLM(userPrompt, onChunk, onDone) {
      this.cancelStream();
      this.abortController = new AbortController();
      const systemPrompt = NS.generateSystemPrompt(NS.LIBRARY_SPEC);

      const res = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + this.apiKey
        },
        signal: this.abortController.signal,
        body: JSON.stringify({
          model: this.model,
          stream: true,
          temperature: 0.7,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        })
      });

      if (!res.ok) throw new Error('API Error ' + res.status);

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload);
            const delta = parsed.choices && parsed.choices[0] && parsed.choices[0].delta && parsed.choices[0].delta.content;
            if (delta) {
              accumulated += delta;
              onChunk(accumulated, false);
            }
          } catch (_) {}
        }
      }

      onChunk(accumulated, true);
      if (onDone) onDone(accumulated);
    }
  }

  NS.CASES = CASES;
  NS.AIProvider = AIProvider;
})(window);
