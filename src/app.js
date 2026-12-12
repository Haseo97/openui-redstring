(function (global) {
  'use strict';

  const NS = (global.OpenUIRedstring = global.OpenUIRedstring || {});

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightOpenUILang(code) {
    const tokenRe = /("(?:\\.|[^"])*")|\b([A-Z][a-zA-Z0-9]*)(?=\()|^([a-zA-Z_][a-zA-Z0-9_-]*)(?=\s*=)|(?<![a-zA-Z0-9_.-])(-?\d+(?:\.\d+)?)(?![a-zA-Z0-9_.])/g;
    return String(code || '')
      .split(/\r?\n/)
      .map((line) => {
        let out = '';
        let lastIndex = 0;
        tokenRe.lastIndex = 0;
        let match;
        while ((match = tokenRe.exec(line)) !== null) {
          if (match.index > lastIndex) out += escapeHtml(line.slice(lastIndex, match.index));
          if (match[1] !== undefined) out += '<span class="tok-str">' + escapeHtml(match[1]) + '</span>';
          else if (match[2] !== undefined) out += '<span class="tok-comp">' + escapeHtml(match[2]) + '</span>';
          else if (match[3] !== undefined) out += '<span class="tok-id">' + escapeHtml(match[3]) + '</span>';
          else if (match[4] !== undefined) out += '<span class="tok-num">' + escapeHtml(match[4]) + '</span>';
          lastIndex = tokenRe.lastIndex;
        }
        if (lastIndex < line.length) out += escapeHtml(line.slice(lastIndex));
        return out;
      })
      .join('\n');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const parser = NS.createStreamingParser(NS.LIBRARY_SPEC, 'CaseBoard');
    const audio = new NS.DeskAudio();
    const ai = new NS.AIProvider();

    const corkboardEl = document.getElementById('corkboard');
    const yarnSvgEl = document.getElementById('yarn-layer');
    const uvDarkEl = document.getElementById('uv-darkness');
    const actionsEl = document.getElementById('desk-actions');
    const streamStatusEl = document.getElementById('stream-status');

    const uvBtn = document.getElementById('uv-btn');
    const muteBtn = document.getElementById('mute-btn');
    const bpBtn = document.getElementById('bp-btn');
    const bpDrawer = document.getElementById('blueprint-drawer');
    const bpCodeEl = document.getElementById('bp-code');
    const savingsPillEl = document.getElementById('savings-pill');
    const tabLangBtn = document.getElementById('tab-lang');
    const tabAstBtn = document.getElementById('tab-ast');

    const caseTabsEl = document.getElementById('case-tabs');
    const promptForm = document.getElementById('prompt-form');
    const promptInput = document.getElementById('prompt-input');

    const apiModal = document.getElementById('api-modal');
    const apiBtn = document.getElementById('api-btn');
    const cfgMode = document.getElementById('cfg-mode');
    const cfgEndpoint = document.getElementById('cfg-endpoint');
    const cfgModel = document.getElementById('cfg-model');
    const cfgKey = document.getElementById('cfg-key');
    const cfgCancel = document.getElementById('cfg-cancel');
    const cfgSave = document.getElementById('cfg-save');

    let currentCode = '';
    let currentCaseIdx = 0;
    let activeBpTab = 'lang';
    let lastAstSig = '';

    const renderer = new NS.CaseBoardRenderer(
      corkboardEl,
      yarnSvgEl,
      uvDarkEl,
      actionsEl,
      audio,
      (actionId) => {
        streamStatusEl.textContent = 'UPDATING BOARD // ' + actionId + '...';
        ai.handleAction(
          actionId,
          currentCode,
          currentCaseIdx,
          (chunk, isDone) => handleStreamChunk(chunk, isDone),
          (finalCode, nextIdx) => {
            if (typeof nextIdx === 'number') {
              currentCaseIdx = nextIdx;
              updateCaseTabs(NS.CASES[currentCaseIdx].id);
            }
            streamStatusEl.textContent = `BOARD PINNED (${parser.parse(finalCode).stats.lines} CLUES)`;
          },
          (err) => {
            streamStatusEl.textContent = 'DEMO FALLBACK (' + err.message + ')';
          }
        );
      }
    );

    function updateBlueprint(code, result) {
      if (result && result.stats) {
        savingsPillEl.textContent = `-${result.stats.savingsPct}% TOKENS VS JSON`;
      }
      if (activeBpTab === 'lang') {
        bpCodeEl.innerHTML = highlightOpenUILang(code);
      } else {
        bpCodeEl.textContent = result && result.root ? JSON.stringify(result.root, null, 2) : '{}';
      }
    }

    function handleStreamChunk(chunk, isDone) {
      currentCode = chunk;
      const result = parser.set(chunk, isDone);
      updateBlueprint(chunk, result);
      if (result.root) {
        const sig = JSON.stringify(result.root);
        if (sig !== lastAstSig) {
          lastAstSig = sig;
          renderer.render(result.root);
        }
        if (isDone) {
          streamStatusEl.textContent = 'DRAG CARDS  •  UV LAMP [U]  •  PLAY MORSE TAPE  •  CRACK 3-DIGIT LOCK';
        } else {
          streamStatusEl.textContent = `PINNING EVIDENCE (${result.stats.lines} ITEMS)...`;
        }
      }
    }

    function updateCaseTabs(activeId) {
      caseTabsEl.querySelectorAll('.manila-tab').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.caseId === activeId);
      });
    }

    NS.CASES.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'manila-tab' + (idx === 0 ? ' is-active' : '');
      btn.dataset.caseId = c.id;
      btn.textContent = c.label;
      btn.addEventListener('click', () => {
        currentCaseIdx = idx;
        updateCaseTabs(c.id);
        ai.streamCase(c.id, handleStreamChunk);
      });
      caseTabsEl.appendChild(btn);
    });

    uvBtn.addEventListener('click', () => {
      const next = !renderer.uvMode;
      renderer.setUvMode(next);
      uvBtn.classList.toggle('is-on', next);
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        if (apiModal.classList.contains('is-open')) {
          apiModal.classList.remove('is-open');
          return;
        }
        if (bpDrawer.classList.contains('is-open')) {
          bpDrawer.classList.remove('is-open');
          bpBtn.classList.remove('is-active');
          return;
        }
      }
      if (document.activeElement === promptInput || apiModal.classList.contains('is-open')) return;
      if (e.code === 'KeyU') {
        const next = !renderer.uvMode;
        renderer.setUvMode(next);
        uvBtn.classList.toggle('is-on', next);
      }
    });

    muteBtn.addEventListener('click', () => {
      const on = audio.toggleMute();
      muteBtn.textContent = on ? 'DESK AUDIO: ON' : 'DESK AUDIO: MUTED';
    });

    bpBtn.addEventListener('click', () => {
      const open = bpDrawer.classList.toggle('is-open');
      bpBtn.classList.toggle('is-active', open);
    });

    tabLangBtn.addEventListener('click', () => {
      activeBpTab = 'lang';
      tabLangBtn.classList.add('is-active');
      tabAstBtn.classList.remove('is-active');
      updateBlueprint(currentCode, parser.parse(currentCode));
    });

    tabAstBtn.addEventListener('click', () => {
      activeBpTab = 'ast';
      tabAstBtn.classList.add('is-active');
      tabLangBtn.classList.remove('is-active');
      updateBlueprint(currentCode, parser.parse(currentCode));
    });

    promptForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = promptInput.value.trim();
      if (!text) return;
      updateCaseTabs('');
      streamStatusEl.textContent = 'DRAFTING NEW CASE FILE...';
      ai.generateFromPrompt(
        text,
        handleStreamChunk,
        () => {},
        (err) => {
          streamStatusEl.textContent = 'LIVE API ERR — DEMO FALLBACK (' + err.message + ')';
        }
      );
    });

    apiBtn.addEventListener('click', () => {
      cfgMode.value = ai.mode;
      cfgEndpoint.value = ai.endpoint;
      cfgModel.value = ai.model;
      cfgKey.value = ai.apiKey;
      apiModal.classList.add('is-open');
    });
    cfgCancel.addEventListener('click', () => apiModal.classList.remove('is-open'));
    apiModal.addEventListener('click', (e) => {
      if (e.target === apiModal) apiModal.classList.remove('is-open');
    });
    cfgSave.addEventListener('click', () => {
      ai.configure({
        mode: cfgMode.value,
        endpoint: cfgEndpoint.value,
        model: cfgModel.value,
        apiKey: cfgKey.value
      });
      apiBtn.classList.toggle('is-active', ai.mode === 'live' && Boolean(ai.apiKey));
      apiModal.classList.remove('is-open');
    });

    // Boot Case #01
    ai.streamCase(NS.CASES[0].id, handleStreamChunk);
  });
})(window);
