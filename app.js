(function () {
  'use strict';

  const game = globalThis.KitchenGame;
  const storageKey = 'forage-kitchen-v2';
  const byId = (id) => document.getElementById(id);
  const board = byId('board');
  const supply = byId('supply');
  const discard = byId('discard');
  const serve = byId('serve');
  const nextLevel = byId('next-level');
  const progress = byId('progress');
  const orderCard = byId('order-card');
  const reset = byId('reset');
  const recipes = byId('recipes');
  const openRecipes = byId('open-recipes');
  const showcase = byId('showcase');
  const announcement = byId('announcement');
  const artClips = { dressedVeg: '0 8% 0 0', tartlet: '0 10% 0 0' };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let state = loadState();
  let cells = [];
  let selected = null;
  let gesture = null;
  let showcaseTimer = null;

  function loadState() {
    try {
      const saved = game.restoreState(JSON.parse(localStorage.getItem(storageKey)));
      if (saved) {
        saved.showcaseUntil = Math.min(saved.showcaseUntil, Date.now() + game.showcaseDuration);
        return saved;
      }
    } catch {
      // The game still works in browsers that restrict storage for local files.
    }
    return game.makeState(0);
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Keep the current game in memory if storage is unavailable.
    }
  }

  function createArt(id) {
    const { atlas, index } = game.items[id];
    const art = document.createElement('span');
    art.className = 'food-art';
    art.setAttribute('aria-hidden', 'true');
    art.style.setProperty('--atlas', 'url("assets/' + atlas + '.webp")');
    placeSprite(art, index);
    if (artClips[id]) art.style.clipPath = 'inset(' + artClips[id] + ')';
    return art;
  }

  function placeSprite(element, index) {
    element.style.setProperty('--art-x', (index % 4) * 100 / 3 + '%');
    element.style.setProperty('--art-y', Math.floor(index / 4) * 100 / 3 + '%');
  }

  function paintCell(index, effect) {
    const cell = cells[index];
    const id = state.board[index];
    const level = game.levels[state.levelIndex];
    const row = Math.floor(index / level.columns) + 1;
    const column = index % level.columns + 1;
    const position = '第 ' + row + ' 行第 ' + column + ' 格，';
    cell.classList.toggle('merged', effect === 'merge');
    cell.classList.toggle('spawned', effect === 'spawn');
    if (!id) {
      delete cell.dataset.item;
      delete cell.dataset.tone;
      cell.setAttribute('aria-label', position + '空格');
      cell.removeAttribute('title');
      cell.replaceChildren();
      return;
    }

    const { name, tone } = game.items[id];
    const label = document.createElement('span');
    label.className = 'cell-name';
    label.textContent = name;
    cell.dataset.item = id;
    cell.dataset.tone = tone;
    cell.setAttribute('aria-label', position + name);
    cell.title = name + ' · ' + level.ranks[id] + ' 级';
    cell.replaceChildren(createArt(id), label);
  }

  function paintRoute() {
    const completed = state.history.length + Number(state.finished);
    byId('route-count').textContent = completed + ' / ' + game.levels.length;
    byId('route').replaceChildren(...game.levels.map((level, index) => {
      const stage = document.createElement('li');
      const number = document.createElement('span');
      const name = document.createElement('span');
      const target = document.createElement('span');
      const picture = document.createElement('span');
      picture.className = 'stage-picture';
      picture.setAttribute('aria-hidden', 'true');
      picture.style.setProperty('--plate-x', index * 100 / 3 + '%');
      stage.className = 'stage';
      if (index < completed) stage.classList.add('done');
      if (index === state.levelIndex && !state.finished) stage.setAttribute('aria-current', 'step');
      number.className = 'stage-number';
      number.textContent = index < completed ? '✓' : index + 1;
      number.setAttribute('aria-label', index < completed ? '已完成' : '第 ' + (index + 1) + ' 关');
      name.className = 'stage-name';
      name.textContent = level.shortName;
      target.className = 'stage-target';
      target.textContent = level.target + ' 次';
      stage.append(number, picture, name, target);
      return stage;
    }));
  }

  function paintProgress() {
    const level = game.levels[state.levelIndex];
    const unlocked = game.readyToAdvance(state);
    byId('merges').textContent = state.merges;
    byId('target-merges').textContent = level.target;
    byId('progress-label').textContent = unlocked ? '合成目标达成' :
      state.merges >= level.target ? '再交付 1 单即可通关' : '合成进度';
    progress.max = level.target;
    progress.value = Math.min(state.merges, level.target);
    nextLevel.hidden = !unlocked || state.finished;
    nextLevel.disabled = Boolean(state.showcaseUntil);
    nextLevel.textContent = state.levelIndex === game.levels.length - 1 ? '查看通关结果' : '进入下一关';
  }

  function paintBoardStatus() {
    const sourceName = game.items[game.levels[state.levelIndex].source].name;
    const empty = state.board.filter((id) => id === null).length;
    byId('slot-count').textContent = '空位 ' + empty + ' / ' + (state.board.length - 1);
    supply.disabled = empty === 0 || Boolean(state.showcaseUntil);
    supply.title = sourceName + (empty === 0 ? '，合成台已满' : '，点击随机取食材');
    supply.setAttribute('aria-label', supply.title);
    discard.hidden = empty !== 0;
    discard.disabled = selected === null || Boolean(state.showcaseUntil);
    const tip = empty ? '点' + sourceName + '取食材，拖动或依次点击两份相同食材合成。' : '合成或移出一份食材，腾出空位。';
    byId('board-tip').textContent = state.storedIngredient
      ? '腾出一格，即可取回暂存的' + game.items[state.storedIngredient].name + '。' : tip;
  }

  function servedDishes(dishes) {
    return [...new Set(dishes)].map((id) => {
      const need = dishes.filter((dish) => dish === id).length;
      return { id, have: need, need };
    });
  }

  function paintOrder() {
    const showing = Boolean(state.showcaseUntil);
    const index = state.served - Number(showing);
    const { guest, role, portrait, dishes } = game.currentOrder(state, index);
    const { ready, requirements, slots } = showing
      ? { ready: true, requirements: servedDishes(dishes), slots: [] }
      : game.orderStatus(state);
    placeSprite(byId('customer-avatar'), portrait);
    byId('customer-name').textContent = guest;
    byId('customer-role').textContent = role;
    byId('order-number').textContent = '第 ' + (index + 1) + ' 单';
    byId('served-count').textContent = '本关已交付 ' + state.served + ' 单';
    byId('order-status').textContent = showing ? '已上菜' : ready ? '可以交付' : '备菜中';
    orderCard.classList.toggle('order-ready', ready);
    serve.disabled = !ready || showing;
    cells.forEach((cell, slot) => cell.classList.toggle('on-order', slots.includes(slot)));

    byId('order-dishes').replaceChildren(...requirements.map(({ id, have, need }) => {
      const dish = document.createElement('li');
      const picture = document.createElement('span');
      const name = document.createElement('span');
      const quantity = document.createElement('span');
      dish.className = 'order-dish';
      dish.classList.toggle('collected', have === need);
      picture.className = 'dish-picture';
      name.className = 'dish-name';
      quantity.className = 'dish-quantity';
      name.textContent = game.items[id].name;
      quantity.textContent = have + ' / ' + need;
      quantity.setAttribute('aria-label', '已有 ' + have + ' 份，需要 ' + need + ' 份');
      picture.append(createArt(id));
      dish.append(picture, name, quantity);
      return dish;
    }));
  }

  function paintRecipes() {
    const level = game.levels[state.levelIndex];
    byId('recipe-heading').textContent = level.name + '食谱';
    byId('recipe-list').replaceChildren(...level.chains.map((chain) => {
      const row = document.createElement('ol');
      row.className = 'recipe-chain';
      for (const id of chain) {
        const step = document.createElement('li');
        const name = document.createElement('span');
        name.className = 'recipe-name';
        name.textContent = game.items[id].name;
        step.append(createArt(id), name);
        row.append(step);
      }
      return row;
    }));
  }

  function paintLevel() {
    const level = game.levels[state.levelIndex];
    document.body.dataset.theme = level.theme;
    const panorama = 'assets/' + level.theme + '-kitchen.webp';
    byId('scene-art').setAttribute('src', panorama);
    document.body.style.setProperty('--kitchen-image', 'url("' + panorama + '")');
    byId('play-area').classList.toggle('is-finished', state.finished);
    byId('level-badge').textContent = '第 ' + (state.levelIndex + 1) + ' 关';
    byId('level-name').textContent = level.name;
    byId('supply-name').textContent = game.items[level.source].name;
    byId('supply-art').replaceChildren(createArt(level.source));
    board.style.setProperty('--columns', level.columns);
    board.style.setProperty('--rows', level.rows);
    board.dataset.columns = level.columns;
    cells = state.board.map((_, index) => {
      if (index === game.sourceSlot) return supply;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell';
      cell.dataset.index = index;
      cell.setAttribute('aria-pressed', 'false');
      return cell;
    });
    cells.forEach((cell, index) => { if (cell !== supply) paintCell(index); });
    board.replaceChildren(...cells);

    for (const element of [board, reset, openRecipes, orderCard, byId('board-header'), byId('board-footer')]) {
      element.hidden = state.finished;
    }
    byId('finish').hidden = !state.finished;
    if (state.finished) {
      byId('finish-picture').replaceChildren(createArt(level.feature));
      const totals = state.history.reduce((total, stage) => ({
        merges: total.merges + stage.merges, served: total.served + stage.served,
      }), { merges: state.merges, served: state.served });
      byId('finish-total').textContent = '累计合成 ' + totals.merges + ' 次，交付 ' + totals.served + ' 单';
    }
    paintProgress();
    paintRoute();
    paintBoardStatus();
    if (!state.finished) paintOrder();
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
    discard.disabled = selected === null || Boolean(state.showcaseUntil);
  }

  function replaceState(next, focus = false) {
    clearGesture();
    selected = null;
    state = next;
    save();
    paintLevel();
    announcement.textContent = state.finished ? '四关通关' :
      '第 ' + (state.levelIndex + 1) + ' 关，' + game.levels[state.levelIndex].name;
    if (focus) {
      const target = state.finished ? byId('finish-heading') : supply;
      target.focus({ preventScroll: true });
    }
  }

  function refreshCounter() {
    save();
    paintBoardStatus();
    paintOrder();
    paintProgress();
  }

  function applyMove(from, to) {
    const outcome = game.move(state, from, to);
    if (!outcome) return false;

    select(null);
    paintCell(from);
    paintCell(to, outcome.kind);
    refreshCounter();
    if (outcome.kind === 'merge') {
      const level = game.levels[state.levelIndex];
      const milestone = state.merges === level.target ? '，合成次数达标' : '';
      announcement.textContent = '合成了' + game.items[outcome.item].name + milestone;
    }
    return true;
  }

  function tap(index) {
    if (state.finished || state.showcaseUntil) return;
    if (selected === index) {
      select(null);
      return;
    }
    if (selected !== null && applyMove(selected, index)) return;
    select(state.board[index] ? index : null);
  }

  function cellIndex(element) {
    const cell = element?.closest('button.cell[data-index]');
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
    if (!event.isPrimary || event.button !== 0 || gesture || state.finished || state.showcaseUntil) return;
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
      gesture.ghost.style.setProperty('--ghost-size', Math.min(90, cellSize) + 'px');
      cells[from].classList.add('dragging');
      document.body.append(gesture.ghost);
    }

    gesture.ghost.style.setProperty('--pointer-x', event.clientX + 'px');
    gesture.ghost.style.setProperty('--pointer-y', event.clientY + 'px');
    const target = pointerCell(event);
    const valid = target !== null && game.canMove(state, from, target);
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
    if (index !== null) tap(index);
  });

  board.addEventListener('contextmenu', (event) => event.preventDefault());

  function animateDrop(slot) {
    const cell = cells[slot];
    if (reducedMotion.matches) {
      cell.classList.remove('spawned');
      return;
    }
    const art = cell.querySelector('.food-art');
    const origin = supply.getBoundingClientRect();
    const target = cell.getBoundingClientRect();
    const x = origin.left - target.left;
    const y = origin.top - target.top;
    const middle = 'translate(-50%, -50%) translate(' + (x * 0.48) + 'px, ' + (y * 0.48 - 24) + 'px)';
    const flight = art.animate([
      { transform: 'translate(-50%, -50%) translate(' + x + 'px, ' + y + 'px) scale(0.38)', opacity: 0.25 },
      { transform: middle + ' scale(1.05)', opacity: 1, offset: 0.48 },
      { transform: 'translate(-50%, -50%) scale(1)' },
    ], { duration: 370, easing: 'cubic-bezier(.24,.72,.35,1)' });
    flight.onfinish = () => { if (art.isConnected) cell.classList.remove('spawned'); };
    byId('supply-art').animate([
      { transform: 'rotate(0deg)' }, { transform: 'rotate(-5deg) scale(.94)' },
      { transform: 'rotate(3deg) scale(1.05)' }, { transform: 'rotate(0deg)' },
    ], { duration: 260 });
  }

  supply.addEventListener('click', () => {
    const slot = game.spawn(state);
    if (slot === null) return;
    paintCell(slot, 'spawn');
    animateDrop(slot);
    refreshCounter();
    announcement.textContent = '取出了' + game.items[state.board[slot]].name;
  });

  discard.addEventListener('click', () => {
    const slot = selected;
    const id = state.board[slot];
    if (!game.discard(state, slot)) return;
    select(null);
    paintCell(slot);
    refreshCounter();
    announcement.textContent = '已移出' + game.items[id];
    supply.focus({ preventScroll: true });
  });

  function closeShowcase() {
    clearTimeout(showcaseTimer);
    showcaseTimer = null;
    if (!state.showcaseUntil) return;
    if (!game.endShowcase(state)) {
      showcaseTimer = setTimeout(closeShowcase, Math.max(1, state.showcaseUntil - Date.now()));
      return;
    }
    showcase.close();
    refreshCounter();
    announcement.textContent = game.currentOrder(state).guest + '来了，请准备新订单';
    const nextControl = supply.disabled ? board.querySelector('[data-item]') : supply;
    (nextLevel.hidden ? nextControl : nextLevel).focus({ preventScroll: true });
  }

  function showDishes() {
    const { guest, portrait, review, dishes } = game.currentOrder(state, state.served - 1);
    const remaining = Math.max(1, state.showcaseUntil - Date.now());
    const level = game.levels[state.levelIndex];
    byId('showcase-order').textContent = level.name + ' · 第 ' + state.served + ' 单';
    byId('showcase-guest').textContent = guest;
    byId('showcase-review').textContent = '“' + review + '”';
    placeSprite(byId('showcase-portrait'), portrait);
    byId('showcase-dishes').replaceChildren(...servedDishes(dishes).map(({ id, need }) => {
      const dish = document.createElement('li');
      const picture = document.createElement('span');
      const name = document.createElement('strong');
      const cloche = document.createElement('span');
      const garnish = document.createElement('span');
      const hot = level.theme === 'grill' || level.theme === 'pantry' || id === 'roastedVeg';
      picture.className = 'showcase-picture';
      cloche.className = 'dish-cloche';
      garnish.className = hot ? 'dish-steam' : 'dish-glints';
      cloche.setAttribute('aria-hidden', 'true');
      garnish.setAttribute('aria-hidden', 'true');
      garnish.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
      picture.append(createArt(id), garnish, cloche);
      name.textContent = game.items[id].name + (need > 1 ? ' × ' + need : '');
      dish.append(picture, name);
      return dish;
    }));
    byId('showcase-note').hidden = !game.readyToAdvance(state);
    showcase.style.setProperty('--showcase-time', game.showcaseDuration + 'ms');
    showcase.style.setProperty('--showcase-delay', (remaining - game.showcaseDuration) + 'ms');
    showcase.showModal();
    showcaseTimer = setTimeout(closeShowcase, remaining);
  }

  showcase.addEventListener('cancel', (event) => event.preventDefault());
  showcase.addEventListener('animationend', (event) => {
    if (event.target === showcase) closeShowcase();
  });
  function resumeShowcase() {
    if (showcase.open && !document.hidden) closeShowcase();
  }
  document.addEventListener('visibilitychange', resumeShowcase);
  window.addEventListener('pageshow', resumeShowcase);
  serve.addEventListener('click', () => {
    const slots = game.serve(state);
    if (!slots) return;
    clearGesture();
    select(null);
    for (const slot of slots) paintCell(slot);
    refreshCounter();
    showDishes();
  });

  nextLevel.addEventListener('click', () => {
    const next = game.nextLevel(state);
    if (next) replaceState(next, true);
  });
  openRecipes.addEventListener('click', () => {
    paintRecipes();
    recipes.showModal();
  });
  reset.addEventListener('click', () => {
    if ((state.merges || state.served) && !confirm('确定重开本关？本关的棋盘、合成次数和订单进度会清零。')) return;
    replaceState(game.makeState(state.levelIndex, state.history));
  });
  byId('play-again').addEventListener('click', () => replaceState(game.makeState(0), true));

  game.endShowcase(state);
  save();
  paintLevel();
  if (state.showcaseUntil) showDishes();
}());
