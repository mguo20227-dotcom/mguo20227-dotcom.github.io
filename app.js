(function () {
  'use strict';

  const game = globalThis.KitchenGame;
  const storageKey = 'forage-kitchen-v1';
  const byId = (id) => document.getElementById(id);
  const board = byId('board');
  const scene = byId('scene');
  const playArea = board.closest('.play-area');
  const levelBadge = byId('level-badge');
  const levelName = byId('level-name');
  const goalCard = byId('goal-card');
  const goalPicture = byId('goal-picture');
  const goalName = byId('goal-name');
  const moves = byId('moves');
  const targetMoves = byId('target-moves');
  const progressLabel = byId('progress-label');
  const progress = byId('progress');
  const route = byId('route');
  const routeCount = byId('route-count');
  const supply = byId('supply');
  const finish = byId('finish');
  const reset = byId('reset');
  const announcement = byId('announcement');
  const artClips = {
    dressedVeg: '0 10% 0 0',
    snapPeas: '0 5% 0 0',
    eggplant: '0 5% 0 0',
    citrusCurd: '0 0 4% 0',
    tartlet: '0 10% 0 0',
    soupBase: '0 8% 0 0',
    servingTray: '0 3% 0 0',
  };

  let state = loadState();
  let cells = [];
  let selected = null;
  let gesture = null;
  let advanceTimer = null;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (game.validSave(saved)) return saved;
    } catch {
      // Storage is optional in private browsing and for local files.
    }
    return game.makeState(0);
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // A session continues normally if the browser restricts storage.
    }
  }

  function createArt(id) {
    const { atlas, index } = game.items[id];
    const art = document.createElement('span');
    art.className = 'food-art';
    art.setAttribute('aria-hidden', 'true');
    art.style.setProperty('--atlas', `url("assets/${atlas}.webp")`);
    art.style.setProperty('--art-x', `${(index % 4) * 100 / 3}%`);
    art.style.setProperty('--art-y', `${Math.floor(index / 4) * 100 / 3}%`);
    if (artClips[id]) art.style.clipPath = `inset(${artClips[id]})`;
    return art;
  }

  function paintCell(index, effect) {
    const cell = cells[index];
    const id = state.board[index];
    const row = Math.floor(index / game.levels[state.levelIndex].columns) + 1;
    const column = index % game.levels[state.levelIndex].columns + 1;
    cell.classList.toggle('merged', effect === 'merge');
    cell.classList.toggle('spawned', effect === 'spawn');
    if (!id) {
      cell.removeAttribute('data-item');
      cell.removeAttribute('data-tone');
      cell.setAttribute('aria-label', `第 ${row} 行第 ${column} 格，空格`);
      cell.replaceChildren();
      return;
    }

    const { name, tone } = game.items[id];
    const label = document.createElement('span');
    label.className = 'cell-name';
    label.textContent = name;
    cell.dataset.item = id;
    cell.dataset.tone = tone;
    cell.setAttribute('aria-label', `第 ${row} 行第 ${column} 格，${name}`);
    cell.replaceChildren(createArt(id), label);
  }

  function paintRoute() {
    const completed = state.finished ? game.levels.length : state.levelIndex + Number(game.won(state));
    routeCount.textContent = `${completed} / ${game.levels.length}`;
    route.replaceChildren(...game.levels.map((level, index) => {
      const stage = document.createElement('li');
      const number = document.createElement('span');
      const name = document.createElement('span');
      const cost = document.createElement('span');
      stage.className = 'stage';
      if (index < completed) stage.classList.add('done');
      if (index === state.levelIndex && index >= completed) stage.setAttribute('aria-current', 'step');
      number.className = 'stage-number';
      number.textContent = index < completed ? '✓' : index + 1;
      if (index < completed) number.setAttribute('aria-label', `第 ${index + 1} 关已完成`);
      name.textContent = level.name;
      cost.className = 'stage-cost';
      cost.textContent = `${level.moves} 次`;
      stage.append(number, name, cost);
      return stage;
    }));
  }

  function paintProgress() {
    const level = game.levels[state.levelIndex];
    const won = game.won(state);
    const pending = (level.supply.length - state.supplied) * 2;
    moves.textContent = state.moves;
    progress.max = level.moves;
    progress.value = state.moves;
    progressLabel.textContent = won ? '目标达成' : '合成进度';
    goalCard.classList.toggle('achieved', won && !state.finished);
    supply.hidden = pending === 0;
    supply.textContent = `待补食材 ${pending} 件`;
    board.inert = won;
    reset.disabled = won;
  }

  function paintLevel() {
    const level = game.levels[state.levelIndex];
    const goal = game.items[level.goal];
    scene.dataset.theme = level.theme;
    playArea.dataset.theme = level.theme;
    levelBadge.textContent = `第 ${state.levelIndex + 1} 关`;
    levelName.textContent = level.name;
    goalName.textContent = goal.name;
    targetMoves.textContent = level.moves;
    goalPicture.replaceChildren(createArt(level.goal));

    board.style.setProperty('--columns', level.columns);
    board.style.setProperty('--rows', level.rows);
    board.dataset.columns = level.columns;
    cells = state.board.map((_, index) => {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell';
      cell.dataset.index = index;
      cell.setAttribute('aria-pressed', 'false');
      return cell;
    });
    cells.forEach((_, index) => paintCell(index));
    board.replaceChildren(...cells);

    board.hidden = state.finished;
    finish.hidden = !state.finished;
    reset.hidden = state.finished;
    if (state.finished) {
      byId('finish-picture').replaceChildren(createArt(level.goal));
      const total = game.levels.reduce((sum, item) => sum + item.moves, 0);
      byId('finish-total').textContent = `累计合成 ${total} 次`;
    }
    paintProgress();
    paintRoute();
  }

  function select(index) {
    if (selected !== null) {
      cells[selected].classList.remove('selected');
      cells[selected].setAttribute('aria-pressed', 'false');
    }
    selected = index;
    if (selected !== null) {
      cells[selected].classList.add('selected');
      cells[selected].setAttribute('aria-pressed', 'true');
    }
  }

  function startLevel(index, focusBoard = false) {
    clearTimeout(advanceTimer);
    advanceTimer = null;
    clearGesture();
    selected = null;
    state = game.makeState(index);
    save();
    paintLevel();
    const level = game.levels[index];
    announcement.textContent = `第 ${index + 1} 关，目标${game.items[level.goal].name}`;
    if (focusBoard) board.querySelector('[data-item]').focus({ preventScroll: true });
  }

  function advance(focusBoard = false) {
    if (advanceTimer !== null || state.finished) return;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    advanceTimer = setTimeout(() => {
      advanceTimer = null;
      if (state.levelIndex + 1 < game.levels.length) {
        startLevel(state.levelIndex + 1, focusBoard);
        return;
      }
      state.finished = true;
      save();
      paintLevel();
      announcement.textContent = '四关通关';
      if (focusBoard) byId('finish-heading').focus({ preventScroll: true });
    }, reduceMotion ? 180 : 650);
  }

  function applyMove(from, to, keyboard = false) {
    const outcome = game.move(state, from, to);
    if (!outcome) return false;

    select(null);
    const spawned = outcome.spawned || [];
    paintCell(from, spawned.includes(from) ? 'spawn' : null);
    paintCell(to, outcome.kind);
    for (const index of spawned) {
      if (index !== from) paintCell(index, 'spawn');
    }
    paintProgress();
    save();

    if (game.won(state)) {
      announcement.textContent = `已合成${game.items[outcome.item].name}，本关通关`;
      paintRoute();
      advance(keyboard);
    } else if (outcome.kind === 'merge') {
      announcement.textContent = `合成了${game.items[outcome.item].name}`;
    }
    return true;
  }

  function tap(index, keyboard = false) {
    if (game.won(state)) return;
    if (selected === index) {
      select(null);
      return;
    }
    if (selected !== null && applyMove(selected, index, keyboard)) return;
    select(state.board[index] ? index : null);
  }

  function cellIndex(element) {
    const cell = element?.closest('button.cell');
    return cell && cell.parentElement === board ? Number(cell.dataset.index) : null;
  }

  function pointerCell(event) {
    return cellIndex(document.elementFromPoint(event.clientX, event.clientY));
  }

  function clearGesture() {
    if (!gesture) return;
    const { id, from, target, ghost } = gesture;
    gesture = null;
    ghost?.remove();
    cells[from].classList.remove('dragging');
    if (target !== null) cells[target].classList.remove('drop-target');
    if (board.hasPointerCapture(id)) board.releasePointerCapture(id);
  }

  board.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || gesture || game.won(state)) return;
    const from = cellIndex(event.target);
    if (from === null) return;
    gesture = { id: event.pointerId, from, x: event.clientX, y: event.clientY, target: null, ghost: null };
    board.setPointerCapture(event.pointerId);
  });

  board.addEventListener('pointermove', (event) => {
    if (gesture?.id !== event.pointerId || !state.board[gesture.from]) return;
    const { from, x, y } = gesture;
    if (!gesture.ghost) {
      if (Math.hypot(event.clientX - x, event.clientY - y) < 7) return;
      select(null);
      gesture.ghost = createArt(state.board[from]);
      gesture.ghost.classList.add('drag-ghost');
      const cellSize = Math.min(cells[from].clientWidth, cells[from].clientHeight);
      gesture.ghost.style.setProperty('--ghost-size', `${Math.min(91, cellSize * 0.94)}px`);
      cells[from].classList.add('dragging');
      document.body.append(gesture.ghost);
    }

    gesture.ghost.style.setProperty('--pointer-x', `${event.clientX}px`);
    gesture.ghost.style.setProperty('--pointer-y', `${event.clientY}px`);
    const target = pointerCell(event);
    const valid = target !== null && target !== from &&
      (state.board[target] === null || state.board[target] === state.board[from]);
    if (gesture.target !== null) cells[gesture.target].classList.remove('drop-target');
    gesture.target = valid ? target : null;
    if (valid) cells[target].classList.add('drop-target');
  });

  board.addEventListener('pointerup', (event) => {
    if (gesture?.id !== event.pointerId) return;
    const { from, ghost } = gesture;
    const target = pointerCell(event);
    clearGesture();
    if (ghost && target !== null) applyMove(from, target);
    if (!ghost && from === target) tap(from);
  });

  for (const type of ['pointercancel', 'lostpointercapture']) {
    board.addEventListener(type, (event) => {
      if (gesture?.id === event.pointerId) clearGesture();
    });
  }

  board.addEventListener('click', (event) => {
    if (event.detail !== 0) return;
    const index = cellIndex(event.target);
    if (index !== null) tap(index, true);
  });

  board.addEventListener('contextmenu', (event) => event.preventDefault());
  reset.addEventListener('click', () => startLevel(state.levelIndex));
  byId('play-again').addEventListener('click', () => startLevel(0, true));

  paintLevel();
  if (game.won(state)) advance();
}());
