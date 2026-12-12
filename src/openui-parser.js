(function (global) {
  'use strict';

  const NS = (global.OpenUIRedstring = global.OpenUIRedstring || {});

  const LIBRARY_SPEC = {
    root: 'CaseBoard',
    components: {
      CaseBoard: {
        description: 'Top-level tactile corkboard mystery workspace.',
        args: ['caseNumber', 'title', 'boardTone', 'items'],
        schema: {
          type: 'object',
          properties: {
            caseNumber: { type: 'string' },
            title: { type: 'string' },
            boardTone: { type: 'string', enum: ['cork', 'slate', 'archive', 'crimson-felt'] },
            items: { type: 'array', items: { type: 'ref' } }
          },
          required: ['caseNumber', 'title', 'items']
        }
      },
      Polaroid: {
        description: 'Instant photograph pinned to the board with procedural illustration and hidden UV ink.',
        args: ['caption', 'scene', 'x', 'y', 'tilt', 'uvClue'],
        schema: {
          type: 'object',
          properties: {
            caption: { type: 'string' },
            scene: { type: 'string', enum: ['vault', 'capsule', 'clock', 'subway', 'blueprint', 'alley', 'lighthouse', 'mask'] },
            x: { type: 'number' },
            y: { type: 'number' },
            tilt: { type: 'number' },
            uvClue: { type: 'string' }
          },
          required: ['caption', 'scene', 'x', 'y']
        }
      },
      StickyNote: {
        description: 'Handwritten pinned memo note with optional hidden UV blacklight secret.',
        args: ['heading', 'body', 'color', 'x', 'y', 'tilt', 'uvClue'],
        schema: {
          type: 'object',
          properties: {
            heading: { type: 'string' },
            body: { type: 'string' },
            color: { type: 'string', enum: ['canary', 'mint', 'peach', 'lavender'] },
            x: { type: 'number' },
            y: { type: 'number' },
            tilt: { type: 'number' },
            uvClue: { type: 'string' }
          },
          required: ['heading', 'body', 'color', 'x', 'y']
        }
      },
      ManilaDossier: {
        description: 'Official stamped suspect/incident dossier folder with UV watermark.',
        args: ['subject', 'classification', 'summary', 'x', 'y', 'uvClue'],
        schema: {
          type: 'object',
          properties: {
            subject: { type: 'string' },
            classification: { type: 'string' },
            summary: { type: 'string' },
            x: { type: 'number' },
            y: { type: 'number' },
            uvClue: { type: 'string' }
          },
          required: ['subject', 'classification', 'summary', 'x', 'y']
        }
      },
      TapeDeck: {
        description: 'Playable reel-to-reel audio evidence tape with synthesized Morse / signal clue.',
        args: ['label', 'morseCode', 'transcript', 'x', 'y'],
        schema: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            morseCode: { type: 'string' },
            transcript: { type: 'string' },
            x: { type: 'number' },
            y: { type: 'number' }
          },
          required: ['label', 'morseCode', 'transcript', 'x', 'y']
        }
      },
      CipherLock: {
        description: 'Interactive 3-dial brass combination lock that cracks the case.',
        args: ['label', 'solution', 'hint', 'x', 'y'],
        schema: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            solution: { type: 'string' },
            hint: { type: 'string' },
            x: { type: 'number' },
            y: { type: 'number' }
          },
          required: ['label', 'solution', 'hint', 'x', 'y']
        }
      },
      YarnLink: {
        description: 'Physical red yarn thread stretched between two pinned evidence items.',
        args: ['fromId', 'toId', 'color'],
        schema: {
          type: 'object',
          properties: {
            fromId: { type: 'string' },
            toId: { type: 'string' },
            color: { type: 'string', enum: ['red', 'gold', 'cyan'] }
          },
          required: ['fromId', 'toId']
        }
      },
      CaseAction: {
        description: 'Desk stamp/action tag to trigger live OpenUI Lang mystery mutations.',
        args: ['label', 'actionId', 'style'],
        schema: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            actionId: { type: 'string' },
            style: { type: 'string', enum: ['red-stamp', 'brass', 'ink'] }
          },
          required: ['label', 'actionId']
        }
      }
    }
  };

  function stripLineComment(line) {
    let inQuote = null;
    let escaped = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\' && inQuote) {
        escaped = true;
        continue;
      }
      if ((ch === '"' || ch === "'") && !inQuote) {
        inQuote = ch;
        continue;
      }
      if (ch === inQuote) {
        inQuote = null;
        continue;
      }
      if (!inQuote && ch === '/' && line[i + 1] === '/') {
        return line.slice(0, i);
      }
    }
    return line;
  }

  function tokenizeExpr(src) {
    const tokens = [];
    let i = 0;
    const n = src.length;

    while (i < n) {
      const ch = src[i];
      if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
        i++;
        continue;
      }
      if (ch === '(' || ch === ')' || ch === '[' || ch === ']' || ch === ',' || ch === ':') {
        tokens.push({ type: ch, value: ch });
        i++;
        continue;
      }
      if (ch === '"' || ch === "'") {
        const quote = ch;
        i++;
        let out = '';
        let closed = false;
        while (i < n) {
          const c = src[i];
          if (c === '\\' && i + 1 < n) {
            const next = src[i + 1];
            if (next === 'n') out += '\n';
            else if (next === 't') out += '\t';
            else out += next;
            i += 2;
            continue;
          }
          if (c === quote) {
            closed = true;
            i++;
            break;
          }
          out += c;
          i++;
        }
        if (!closed) throw new Error('Unterminated string literal');
        tokens.push({ type: 'string', value: out });
        continue;
      }
      if ((ch >= '0' && ch <= '9') || (ch === '-' && i + 1 < n && ((src[i + 1] >= '0' && src[i + 1] <= '9') || src[i + 1] === '.'))) {
        let start = i;
        if (ch === '-') i++;
        let hasDot = false;
        while (i < n) {
          const c = src[i];
          if (c >= '0' && c <= '9') i++;
          else if (c === '.' && !hasDot) {
            hasDot = true;
            i++;
          } else break;
        }
        const numStr = src.slice(start, i);
        const val = Number(numStr);
        if (Number.isNaN(val)) throw new Error('Invalid number: ' + numStr);
        tokens.push({ type: 'number', value: val });
        continue;
      }
      if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
        let start = i;
        while (i < n) {
          const c = src[i];
          if (
            (c >= 'a' && c <= 'z') ||
            (c >= 'A' && c <= 'Z') ||
            (c >= '0' && c <= '9') ||
            c === '_' ||
            c === '-'
          ) {
            i++;
          } else break;
        }
        const word = src.slice(start, i);
        if (word === 'true') tokens.push({ type: 'boolean', value: true });
        else if (word === 'false') tokens.push({ type: 'boolean', value: false });
        else if (word === 'null') tokens.push({ type: 'null', value: null });
        else tokens.push({ type: 'ident', value: word });
        continue;
      }
      throw new Error('Unexpected character: ' + ch);
    }

    return tokens;
  }

  function parseValue(tokens, state) {
    if (state.pos >= tokens.length) throw new Error('Unexpected end of expression');
    const tok = tokens[state.pos];

    if (tok.type === 'string' || tok.type === 'number' || tok.type === 'boolean' || tok.type === 'null') {
      state.pos++;
      return tok.value;
    }

    if (tok.type === '[') {
      state.pos++;
      const arr = [];
      while (state.pos < tokens.length && tokens[state.pos].type !== ']') {
        arr.push(parseValue(tokens, state));
        if (state.pos < tokens.length && tokens[state.pos].type === ',') state.pos++;
        else break;
      }
      if (state.pos >= tokens.length || tokens[state.pos].type !== ']') {
        throw new Error('Missing closing bracket ]');
      }
      state.pos++;
      return arr;
    }

    if (tok.type === 'ident') {
      const name = tok.value;
      state.pos++;
      if (state.pos < tokens.length && tokens[state.pos].type === '(') {
        state.pos++;
        const args = [];
        while (state.pos < tokens.length && tokens[state.pos].type !== ')') {
          args.push(parseValue(tokens, state));
          if (state.pos < tokens.length && tokens[state.pos].type === ',') state.pos++;
          else break;
        }
        if (state.pos >= tokens.length || tokens[state.pos].type !== ')') {
          throw new Error('Missing closing parenthesis )');
        }
        state.pos++;
        return { __call: true, component: name, args: args };
      }
      return { __ref: name };
    }

    throw new Error('Unexpected token: ' + tok.value);
  }

  function mapCallToElement(callNode, schema, idHint) {
    const compDef = schema && schema.components && schema.components[callNode.component];
    const props = {};
    const argNames = compDef && Array.isArray(compDef.args) ? compDef.args : [];
    for (let i = 0; i < callNode.args.length; i++) {
      props[argNames[i] || 'arg' + i] = callNode.args[i];
    }
    return {
      id: idHint || null,
      type: callNode.component,
      props: props
    };
  }

  function resolveValue(val, symbolTable, schema, visited) {
    if (val === null || val === undefined || typeof val !== 'object') return val;

    if (Array.isArray(val)) {
      const out = [];
      for (let i = 0; i < val.length; i++) {
        const resolved = resolveValue(val[i], symbolTable, schema, visited);
        if (resolved !== undefined) out.push(resolved);
      }
      return out;
    }

    if (val.__ref) {
      const refName = val.__ref;
      if (visited.has(refName)) return { id: refName, type: 'CycleRef', props: {} };
      const target = symbolTable[refName];
      if (!target) return { id: refName, type: 'PendingRef', props: { pendingId: refName } };
      const nextVisited = new Set(visited);
      nextVisited.add(refName);
      return resolveValue(target, symbolTable, schema, nextVisited);
    }

    if (val.__call) {
      const el = mapCallToElement(val, schema, val.__id || null);
      const resolvedProps = {};
      const keys = Object.keys(el.props);
      for (let i = 0; i < keys.length; i++) {
        resolvedProps[keys[i]] = resolveValue(el.props[keys[i]], symbolTable, schema, visited);
      }
      return {
        id: el.id,
        type: el.type,
        props: resolvedProps
      };
    }

    return val;
  }

  function estimateTokens(str) {
    if (!str) return 0;
    return Math.max(1, Math.ceil(str.trim().length / 3.8));
  }

  function createStreamingParser(schema, rootName) {
    const activeSchema = schema || LIBRARY_SPEC;
    const expectedRoot = rootName || activeSchema.root || 'CaseBoard';

    function parseInternal(text, isFinal) {
      const cleanSource = String(text || '').replace(/```[a-zA-Z0-9_-]*\n?/g, '').replace(/```/g, '');
      const rawLines = cleanSource.split(/\r?\n/);
      const symbolTable = {};
      const statements = [];
      const errors = [];

      for (let idx = 0; idx < rawLines.length; idx++) {
        const isLastLine = idx === rawLines.length - 1;
        const stripped = stripLineComment(rawLines[idx]).trim();
        if (!stripped) continue;

        const eqIdx = stripped.indexOf('=');
        if (eqIdx === -1) {
          if (isFinal || !isLastLine) {
            errors.push({ line: idx + 1, message: 'Expected assignment (`id = Component(...)`)' });
          }
          continue;
        }

        const lhs = stripped.slice(0, eqIdx).trim();
        const rhs = stripped.slice(eqIdx + 1).trim();

        if (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(lhs)) {
          if (isFinal || !isLastLine) errors.push({ line: idx + 1, message: 'Invalid identifier: ' + lhs });
          continue;
        }
        if (!rhs) continue;

        try {
          const tokens = tokenizeExpr(rhs);
          const state = { pos: 0 };
          const parsedRhs = parseValue(tokens, state);
          if (state.pos !== tokens.length) throw new Error('Trailing tokens after expression');
          if (parsedRhs && typeof parsedRhs === 'object' && parsedRhs.__call) {
            parsedRhs.__id = lhs;
          }
          symbolTable[lhs] = parsedRhs;
          statements.push({ id: lhs, line: idx + 1, raw: stripped });
        } catch (err) {
          if (isFinal || !isLastLine) errors.push({ line: idx + 1, message: err.message });
        }
      }

      let root = null;
      if (symbolTable.root) {
        root = resolveValue(symbolTable.root, symbolTable, activeSchema, new Set(['root']));
      } else {
        const ids = Object.keys(symbolTable);
        for (let i = 0; i < ids.length; i++) {
          const node = symbolTable[ids[i]];
          if (node && node.__call && node.component === expectedRoot) {
            root = resolveValue(node, symbolTable, activeSchema, new Set([ids[i]]));
            break;
          }
        }
      }

      const tokensApprox = estimateTokens(cleanSource);
      const jsonTokensApprox = root ? estimateTokens(JSON.stringify(root, null, 2)) : 0;
      const savingsPct =
        jsonTokensApprox > 0
          ? Math.max(0, Math.round(((jsonTokensApprox - tokensApprox) / jsonTokensApprox) * 100))
          : 0;

      return {
        root: root,
        statements: statements,
        errors: errors,
        stats: {
          lines: statements.length,
          tokensApprox: tokensApprox,
          jsonTokensApprox: jsonTokensApprox,
          savingsPct: savingsPct
        }
      };
    }

    return {
      set: function (text, isFinal) { return parseInternal(text, Boolean(isFinal)); },
      parse: function (text) { return parseInternal(text, true); }
    };
  }

  function generateSystemPrompt(schema) {
    const activeSchema = schema || LIBRARY_SPEC;
    const lines = [
      'You are OpenUI Redstring, an investigative caseboard & puzzle architect.',
      'NEVER reply with chat prose or markdown paragraphs. Output ONLY valid OpenUI Lang statements.',
      'Syntax: `identifier = ComponentName(arg1, arg2, ...)` — one statement per line.',
      'Define `root = CaseBoard(caseNumber, title, boardTone, [itemIds...])` first using forward references.',
      'Board coordinate space is x in [40..860], y in [40..540].',
      '',
      'Available Components:'
    ];
    const names = Object.keys(activeSchema.components);
    for (let i = 0; i < names.length; i++) {
      const def = activeSchema.components[names[i]];
      lines.push('- ' + names[i] + '(' + (def.args || []).join(', ') + '): ' + def.description);
    }
    lines.push('');
    lines.push('Rules: Hide parts of the 3-digit CipherLock code across StickyNote/Polaroid `uvClue` fields and TapeDeck Morse so the player actually solves the puzzle using the UV Blacklight and Tape Deck!');
    return lines.join('\n');
  }

  NS.LIBRARY_SPEC = LIBRARY_SPEC;
  NS.createStreamingParser = createStreamingParser;
  NS.generateSystemPrompt = generateSystemPrompt;
})(window);
