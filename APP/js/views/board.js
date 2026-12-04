/* A teacher's board. Drafts stay on this browser, independently of course progress. */
(function (S) {
  'use strict';
  var ui = S.ui;
  var KEY = 'salama_teaching_board_v1';
  var draft = { title: '', malagasy: '', english: '', notes: '', size: 32, strokes: [] };
  try {
    var stored = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (stored && typeof stored === 'object') {
      ['title', 'malagasy', 'english', 'notes'].forEach(function (key) {
        if (typeof stored[key] === 'string') draft[key] = stored[key].slice(0, 16000);
      });
      if ([26, 32, 40, 48].indexOf(stored.size) !== -1) draft.size = stored.size;
      if (Array.isArray(stored.strokes)) draft.strokes = stored.strokes.slice(0, 200).filter(function (stroke) {
        return stroke && ['#173f2d', '#2459a6', '#b83d2f'].indexOf(stroke.color) !== -1 &&
          Array.isArray(stroke.points) && stroke.points.length <= 3000 && stroke.points.every(function (p) {
            return Array.isArray(p) && p.length === 2 && p.every(function (v) { return typeof v === 'number' && isFinite(v) && v >= 0 && v <= 1; });
          });
      });
    }
  } catch (e) { /* Start with a blank board when storage is unavailable. */ }

  function field(key, label, placeholder, extra) {
    return '<label class="board-field ' + (extra || '') + '"><span>' + label + '</span>' +
      '<textarea data-board-field="' + key + '" maxlength="16000" spellcheck="false"' +
      (key === 'malagasy' ? ' lang="mg"' : '') + ' placeholder="' + placeholder + '">' + ui.esc(draft[key]) + '</textarea></label>';
  }

  function render() {
    var pos = S.core.lastPosition();
    var back = pos ? S.core.positionHash(pos) : '#/session/w1s1/dialogue';
    return '<section class="teaching-board" style="--board-size:' + draft.size + 'px" aria-labelledby="boardHeading">' +
      '<div class="board-heading"><div><p class="section-eyebrow">SOLAITRABE · LEARN TOGETHER</p>' +
      '<h1 id="boardHeading">Teaching Board</h1><p>Write a little. Say it together. Try it from memory.</p></div>' +
      '<div class="btn-row"><a class="btn btn-secondary" href="' + back + '">Back to lesson</a>' +
      '<button class="btn" type="button" data-board-present aria-pressed="false">Focus on board</button></div></div>' +
      '<div class="board-toolbar" role="group" aria-label="Board controls">' +
      '<label>Writing size <select data-board-size>' + [26, 32, 40, 48].map(function (n) {
        return '<option value="' + n + '"' + (n === draft.size ? ' selected' : '') + '>' + n + ' px</option>';
      }).join('') + '</select></label>' +
      '<button class="btn btn-secondary" type="button" data-board-english aria-pressed="false">Hide English &amp; notes</button>' +
      '<button class="btn btn-secondary" type="button" data-board-download>Download notes</button>' +
      '<button class="btn btn-quiet" type="button" data-board-clear>Clear board</button></div>' +
      '<p class="board-save" role="status" data-board-status>Notes and drawings save on this browser. Download notes to keep a copy.</p>' +
      '<div class="board-paper"><label class="board-title-label"><span>Lesson title</span>' +
      '<input data-board-field="title" maxlength="160" placeholder="Today: greeting a friend" value="' + ui.esc(draft.title) + '"></label>' +
      '<div class="board-columns">' + field('malagasy', 'Malagasy · what we say', 'Salama!&#10;Manao ahoana?&#10;Tsara fa misaotra.') +
      field('english', 'English · what it means', 'Hello!&#10;How are you?&#10;Fine, thank you.', 'board-english') + '</div>' +
      field('notes', 'Explain it in your own words', 'Break a word into syllables, show a sentence pattern, or write today’s practice task.', 'board-english board-notes') + '</div>' +
      '<details class="board-drawing" open><summary>Draw, underline or write by hand</summary>' +
      '<div class="board-pen-tools" role="group" aria-label="Drawing tools">' +
      '<button class="btn btn-secondary" type="button" data-board-pen="#173f2d" aria-pressed="true">Green pen</button>' +
      '<button class="btn btn-secondary" type="button" data-board-pen="#2459a6" aria-pressed="false">Blue pen</button>' +
      '<button class="btn btn-secondary" type="button" data-board-pen="#b83d2f" aria-pressed="false">Red pen</button>' +
      '<button class="btn btn-secondary" type="button" data-board-undo>Undo stroke</button>' +
      '<button class="btn btn-secondary" type="button" data-board-image>Download drawing</button></div>' +
      '<p class="board-hint">Draw with your mouse, finger or stylus. Use the writing boxes above for keyboard input.</p>' +
      '<canvas width="1200" height="500" aria-label="Freehand lesson drawing area">Use the writing boxes above to explain your lesson.</canvas></details>' +
      '<aside class="board-teacher-tools"><div class="board-starters"><div><h2>A little help to begin</h2>' +
      '<p>Add examples to your board, then adapt them to your learner.</p></div><div class="btn-row">' +
      '<button class="btn btn-secondary" type="button" data-board-starter>Add greeting example</button>' +
      '<button class="btn btn-secondary" type="button" data-board-lesson>Add 5 lesson words</button></div></div>' +
      '<details class="board-guide"><summary>A practical 30-minute lesson for an older beginner</summary>' +
      '<ol><li><strong>5 min · Reconnect.</strong> Greet each other and recall two phrases from last time.</li>' +
      '<li><strong>8 min · Hear and repeat.</strong> Open Course → Week 1 → Session 1. Choose just 3–5 useful phrases. Say each naturally, then slowly; let her repeat without rushing.</li>' +
      '<li><strong>7 min · Explain on this board.</strong> Write Malagasy beside its English meaning. Ask which text size feels comfortable. Use one example at a time and model sounds yourself; phonetic spellings are only a guide.</li>' +
      '<li><strong>7 min · Have a conversation.</strong> Use the lesson’s Roleplay or hide English here. Take turns, swap roles, and allow time to answer. Help with one correction at a time.</li>' +
      '<li><strong>3 min · Finish with success.</strong> Ask her to use two phrases without reading. Download the notes. Agree on 5 minutes of daily practice and begin next time with the same phrases.</li></ol>' +
      '<p>Use the course weeks as topics, at her pace. Start with greetings, her name and home, then food or family she cares about. Offer a break when needed. Keep quizzes optional.</p>' +
      '<p>Teaching over a video call? Share this browser window and use “Focus on board”. The board saves on your device; it is not a shared live document.</p></details></aside></section>';
  }

  function mount(root) {
    var board = root.querySelector('.teaching-board');
    var canvas = board.querySelector('canvas');
    var ctx = canvas.getContext && canvas.getContext('2d');
    var status = board.querySelector('[data-board-status]');
    var active = null;
    var pointerId = null;
    var color = '#173f2d';

    function save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(draft));
        status.textContent = 'Saved on this browser. Download notes and drawing to keep copies.';
      } catch (e) {
        status.textContent = 'Browser storage is unavailable or full. Download your notes and drawing before leaving.';
      }
    }
    function redraw() {
      if (!ctx) return;
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      draft.strokes.forEach(function (stroke) {
        ctx.strokeStyle = stroke.color;
        ctx.fillStyle = stroke.color;
        ctx.lineWidth = 4;
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.beginPath();
        stroke.points.forEach(function (p, i) {
          if (i === 0) ctx.moveTo(p[0] * canvas.width, p[1] * canvas.height);
          else ctx.lineTo(p[0] * canvas.width, p[1] * canvas.height);
        });
        ctx.stroke();
        if (stroke.points.length === 1) {
          ctx.beginPath();
          ctx.arc(stroke.points[0][0] * canvas.width, stroke.points[0][1] * canvas.height, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      board.querySelector('[data-board-undo]').disabled = !draft.strokes.length;
    }
    function finishStroke() {
      if (!active) return;
      active = null;
      pointerId = null;
      save();
    }
    function point(event) {
      var box = canvas.getBoundingClientRect();
      return [Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)),
        Math.max(0, Math.min(1, (event.clientY - box.top) / box.height))];
    }
    function append(key, text) {
      draft[key] = (draft[key] ? draft[key] + '\n\n' : '') + text;
      draft[key] = draft[key].slice(0, 16000);
      board.querySelector('[data-board-field="' + key + '"]').value = draft[key];
    }
    function download(blob, filename) {
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    }
    board.addEventListener('input', function (event) {
      var key = event.target.getAttribute('data-board-field');
      if (['title', 'malagasy', 'english', 'notes'].indexOf(key) === -1) return;
      draft[key] = event.target.value;
      save();
    });
    board.addEventListener('change', function (event) {
      if (!event.target.hasAttribute('data-board-size')) return;
      var size = Number(event.target.value);
      if ([26, 32, 40, 48].indexOf(size) === -1) return;
      draft.size = size;
      board.style.setProperty('--board-size', size + 'px');
      save();
    });
    function present(on) {
      board.classList.toggle('is-presenting', on);
      var btn = board.querySelector('[data-board-present]');
      btn.textContent = on ? 'Exit focus (Esc)' : 'Focus on board';
      btn.setAttribute('aria-pressed', String(on));
      btn.focus();
    }
    board.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') present(false);
    });
    board.addEventListener('click', function (event) {
      var btn = event.target.closest('button');
      if (!btn) return;
      if (btn.hasAttribute('data-board-present')) present(!board.classList.contains('is-presenting'));
      if (btn.hasAttribute('data-board-english')) {
        var hidden = board.classList.toggle('hide-english');
        btn.setAttribute('aria-pressed', String(hidden));
        btn.textContent = hidden ? 'Show English & notes' : 'Hide English & notes';
      }
      if (btn.hasAttribute('data-board-starter')) {
        append('malagasy', 'Salama!\nManao ahoana?\nTsara fa misaotra.\nVeloma!');
        append('english', 'Hello!\nHow are you?\nFine, thank you.\nGoodbye!');
        append('notes', 'Take turns greeting each other. Hide English, then try again from memory.');
        save();
      }
      if (btn.hasAttribute('data-board-lesson')) {
        var session = S.core.currentSession();
        var words = (session.words || []).slice(0, 5).map(function (id) { return S.core.wordById(id); }).filter(Boolean);
        append('malagasy', words.map(function (w) { return w.mg; }).join('\n'));
        append('english', words.map(function (w) { return w.en; }).join('\n'));
        save();
      }
      if (btn.hasAttribute('data-board-clear')) {
        if (!confirm('Clear all board writing and drawings? Download copies first if you want to keep them.')) return;
        ['title', 'malagasy', 'english', 'notes'].forEach(function (key) {
          draft[key] = '';
          board.querySelector('[data-board-field="' + key + '"]').value = '';
        });
        active = null;
        draft.strokes = [];
        redraw();
        save();
      }
      if (btn.hasAttribute('data-board-download')) {
        download(new Blob([ (draft.title || 'Malagasy lesson') + '\n\nMALAGASY\n' + draft.malagasy +
          '\n\nENGLISH\n' + draft.english + '\n\nEXPLANATIONS & PRACTICE\n' + draft.notes ], { type: 'text/plain;charset=utf-8' }),
          'salama-lesson-' + S.core.dayKey() + '.txt');
      }
      if (btn.hasAttribute('data-board-pen')) {
        color = btn.getAttribute('data-board-pen');
        board.querySelectorAll('[data-board-pen]').forEach(function (pen) { pen.setAttribute('aria-pressed', String(pen === btn)); });
      }
      if (btn.hasAttribute('data-board-undo')) { draft.strokes.pop(); redraw(); save(); }
      if (btn.hasAttribute('data-board-image') && canvas.toBlob) {
        canvas.toBlob(function (blob) { if (blob) download(blob, 'salama-drawing-' + S.core.dayKey() + '.png'); });
      }
    });
    canvas.addEventListener('pointerdown', function (event) {
      if (!ctx || active || (event.pointerType === 'mouse' && event.button !== 0)) return;
      if (draft.strokes.length >= 200) { status.textContent = 'Drawing is full. Download it and clear the board to start again.'; return; }
      event.preventDefault();
      active = { color: color, points: [point(event)] };
      pointerId = event.pointerId;
      draft.strokes.push(active);
      canvas.setPointerCapture(event.pointerId);
      redraw();
    });
    canvas.addEventListener('pointermove', function (event) {
      if (!active || event.pointerId !== pointerId) return;
      if (active.points.length >= 3000) { finishStroke(); return; }
      active.points.push(point(event));
      redraw();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (name) {
      canvas.addEventListener(name, function (event) { if (event.pointerId === pointerId) finishStroke(); });
    });
    redraw();
  }

  S.views.board = { render: render, mount: mount, nav: 'board' };
})(window.Salama);
