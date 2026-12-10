(function () {
  'use strict';

  const showcaseDuration = 5000;
  const sourceSlot = 0;
  const atlases = {
    garden: {
      lettuce: [0, '生菜', 'leaf'],
      tomato: [2, '番茄', 'rose'],
      pumpkin: [6, '南瓜', 'gold'],
      saladGreens: [8, '凉拌青蔬', 'leaf'],
      dressedVeg: [9, '拌番茄', 'rose'],
      gardenSalad: [10, '田园沙拉', 'leaf'],
      roastedVeg: [15, '炉烤时蔬', 'gold'],
    },
    market: {
      chicken: [0, '鸡腿肉', 'rose'],
      chickenBites: [1, '酱香鸡丁', 'gold'],
      chickenSkewers: [2, '炭烤鸡串', 'gold'],
      roastChicken: [3, '蜜汁烤鸡', 'gold'],
      pork: [4, '五花肉', 'rose'],
      porkSlices: [5, '香煎五花', 'gold'],
      braisedPork: [6, '红烧肉', 'rose'],
      porkPlatter: [7, '红烧肉拼盘', 'rose'],
      shrimp: [8, '鲜虾', 'rose'],
      steamedShrimp: [9, '清蒸鲜虾', 'gold'],
      shrimpSkewers: [10, '炭烤虾串', 'gold'],
      seafoodPlatter: [11, '烤海鲜拼盘', 'rose'],
    },
    'kitchen-cast': {
      vegBasket: [0, '青藤菜篮', 'leaf'],
      meatCrate: [4, '炭火铜炉', 'rose'],
      mushroomCrate: [8, '青釉菌煲', 'earth'],
      fruitBasket: [12, '花瓷果架', 'plum'],
    },
    pantry: {
      shiitake: [0, '香菇', 'earth'],
      oyster: [1, '平菇', 'earth'],
      potato: [3, '土豆', 'gold'],
      mushroomMix: [8, '鲜切菌菇', 'earth'],
      sauteedMushrooms: [10, '煎香菌菇', 'earth'],
      rootMix: [11, '时蔬丁', 'gold'],
      stock: [13, '蔬菜清汤', 'gold'],
      potatoSoup: [14, '土豆浓汤', 'leaf'],
      mountainSoup: [15, '山珍菌汤', 'leaf'],
    },
    orchard: {
      strawberry: [0, '草莓', 'rose'],
      blueberry: [1, '蓝莓', 'plum'],
      orange: [2, '鲜橙', 'gold'],
      apple: [3, '青苹果', 'leaf'],
      berryJam: [8, '莓果酱', 'rose'],
      fruitSlices: [9, '鲜果拼盘', 'leaf'],
      berryMix: [10, '莓果甜碗', 'plum'],
      citrusCurd: [11, '鲜橙奶酱', 'gold'],
      tartlet: [13, '迷你果塔', 'rose'],
      orchardTart: [14, '招牌鲜果塔', 'rose'],
    },
  };

  const items = {};
  for (const [atlas, entries] of Object.entries(atlases)) {
    for (const [id, [index, name, tone]] of Object.entries(entries)) {
      items[id] = { atlas, index, name, tone };
    }
  }

  const levels = [
    {
      theme: 'garden', name: '田园蔬菜', shortName: '蔬菜', target: 100, columns: 5,
      source: 'vegBasket', feature: 'gardenSalad',
      guests: [
        ['阿禾', '菜农', '这口清甜，一尝就知道是园子里的鲜货。'],
        ['乔姨', '园丁', '火候和调味都好，菜本身的香气还在。'],
        ['小满', '采菜学徒', '原来蔬菜上桌也能这么香！'],
      ],
      starter: { 1: 'lettuce', 6: 'lettuce', 8: 'tomato', 13: 'pumpkin' },
      chains: [
        ['lettuce', 'saladGreens', 'gardenSalad'],
        ['tomato', 'dressedVeg'],
        ['pumpkin', 'rootMix', 'roastedVeg'],
      ],
      orders: [
        ['saladGreens'], ['dressedVeg'], ['gardenSalad'], ['roastedVeg'],
        ['saladGreens', 'dressedVeg'], ['gardenSalad', 'roastedVeg'],
        ['dressedVeg', 'dressedVeg'], ['roastedVeg', 'saladGreens'],
      ],
    },
    {
      theme: 'grill', name: '炭火荤菜', shortName: '荤菜', target: 200, columns: 5,
      source: 'meatCrate', feature: 'roastChicken',
      guests: [
        ['林叔', '烤肉师傅', '就是这个香气，趁热吃最合适。'],
        ['阿棠', '夜市食客', '闻着香气来的，这一盘真值。'],
        ['周掌柜', '酒馆掌柜', '这盘鲜香，配得上店里那壶好酒。'],
      ],
      starter: { 1: 'chicken', 6: 'chicken', 8: 'pork', 13: 'shrimp' },
      chains: [
        ['chicken', 'chickenBites', 'chickenSkewers', 'roastChicken'],
        ['pork', 'porkSlices', 'braisedPork', 'porkPlatter'],
        ['shrimp', 'steamedShrimp', 'shrimpSkewers', 'seafoodPlatter'],
      ],
      orders: [
        ['chickenBites'], ['porkSlices', 'steamedShrimp'],
        ['chickenSkewers', 'braisedPork'], ['shrimpSkewers', 'chickenBites'],
        ['roastChicken'], ['porkPlatter', 'steamedShrimp'],
        ['seafoodPlatter', 'chickenSkewers'], ['braisedPork', 'shrimpSkewers'],
      ],
    },
    {
      theme: 'pantry', name: '山野菌汤', shortName: '菌汤', target: 300, columns: 6,
      source: 'mushroomCrate', feature: 'mountainSoup',
      guests: [
        ['云婆婆', '采菌人', '这一口鲜，让我想起了雨后的山林。'],
        ['阿岑', '山间向导', '走完山路，惦记的就是这一口。'],
        ['宋师傅', '山居厨师', '食材的鲜味都留住了，真好。'],
      ],
      starter: { 1: 'shiitake', 7: 'shiitake', 9: 'oyster', 14: 'potato', 16: 'potato' },
      chains: [
        ['shiitake', 'mushroomMix', 'sauteedMushrooms', 'mountainSoup'],
        ['oyster', 'mushroomMix', 'sauteedMushrooms', 'mountainSoup'],
        ['potato', 'rootMix', 'stock', 'potatoSoup'],
      ],
      orders: [
        ['sauteedMushrooms'], ['stock', 'sauteedMushrooms'], ['mountainSoup'],
        ['potatoSoup', 'stock'], ['mountainSoup', 'stock'],
        ['sauteedMushrooms', 'sauteedMushrooms', 'potatoSoup'],
        ['mountainSoup', 'potatoSoup'], ['stock', 'stock', 'sauteedMushrooms'],
      ],
    },
    {
      theme: 'orchard', name: '果园甜点', shortName: '甜点', target: 500, columns: 6,
      source: 'fruitBasket', feature: 'orchardTart',
      guests: [
        ['露露', '甜点师', '果香很干净，甜度也刚刚好。'],
        ['小葵', '果园画师', '这几抹果色，真想画进我的本子里。'],
        ['陶先生', '茶馆常客', '这一口果香，正好配我的下午茶。'],
      ],
      starter: { 1: 'strawberry', 7: 'strawberry', 9: 'apple', 14: 'orange', 16: 'blueberry' },
      chains: [
        ['strawberry', 'berryMix', 'berryJam', 'tartlet', 'orchardTart'],
        ['blueberry', 'berryMix', 'berryJam', 'tartlet', 'orchardTart'],
        ['apple', 'fruitSlices'],
        ['orange', 'citrusCurd'],
      ],
      orders: [
        ['berryMix', 'fruitSlices'], ['citrusCurd', 'berryJam'],
        ['tartlet', 'fruitSlices'], ['tartlet', 'tartlet', 'citrusCurd'],
        ['orchardTart', 'berryMix'], ['berryJam', 'citrusCurd', 'fruitSlices'],
        ['orchardTart', 'tartlet', 'fruitSlices'], ['orchardTart', 'citrusCurd', 'citrusCurd'],
      ],
    },
  ].map((level) => {
    const recipes = Object.create(null);
    const ranks = Object.create(null);
    const sourcesFor = Object.create(null);
    for (const chain of level.chains) {
      chain.forEach((id, index) => {
        ranks[id] = index + 1;
        sourcesFor[id] ??= [];
        sourcesFor[id].push(chain[0]);
        if (index < chain.length - 1) recipes[id] = chain[index + 1];
      });
    }
    const rows = 5;
    const distance = (slot) => Math.floor(slot / level.columns) + slot % level.columns;
    const dropSlots = Array.from({ length: rows * level.columns - 1 }, (_, index) => index + 1)
      .sort((first, second) => distance(first) - distance(second));
    return {
      ...level, rows, recipes, ranks, sourcesFor, dropSlots,
      ingredients: level.chains.map(([id]) => id),
    };
  });

  function makeState(levelIndex, history = []) {
    const level = levels[levelIndex];
    const board = Array(level.columns * level.rows).fill(null);
    for (const [slot, id] of Object.entries(level.starter)) board[slot] = id;
    board[sourceSlot] = level.source;
    return { levelIndex, board, merges: 0, served: 0, history, showcaseUntil: 0, finished: false };
  }

  function currentOrder(state, index = state.served) {
    const level = levels[state.levelIndex];
    const guestIndex = index % level.guests.length;
    const [guest, role, review] = level.guests[guestIndex];
    const portrait = items[level.source].index + 1 + guestIndex;
    return { guest, role, review, portrait, dishes: level.orders[index % level.orders.length] };
  }

  function orderStatus(state) {
    const { dishes } = currentOrder(state);
    const requirements = new Map();
    const slots = [];
    for (const id of dishes) {
      const entry = requirements.get(id) ?? { id, have: 0, need: 0 };
      entry.need += 1;
      const slot = state.board.findIndex((item, index) => item === id && !slots.includes(index));
      if (slot !== -1) {
        slots.push(slot);
        entry.have += 1;
      }
      requirements.set(id, entry);
    }
    return { requirements: [...requirements.values()], slots, ready: slots.length === dishes.length };
  }

  function spawn(state, random = Math.random) {
    if (state.finished || state.showcaseUntil) return null;
    const level = levels[state.levelIndex];
    const slot = level.dropSlots.find((index) => state.board[index] === null);
    if (slot === undefined) return null;
    const wanted = new Set();
    for (const { id, have, need } of orderStatus(state).requirements) {
      if (have < need) level.sourcesFor[id].forEach((source) => wanted.add(source));
    }

    const weights = level.ingredients.map((id) => {
      const count = state.board.filter((item) => item === id).length;
      return 1 + (wanted.has(id) ? 5 : 0) + (count % 2 === 1 ? 3 : 0);
    });
    let choice = random() * weights.reduce((sum, weight) => sum + weight, 0);
    const index = weights.findIndex((weight) => {
      choice -= weight;
      return choice < 0;
    });
    state.board[slot] = level.ingredients[index];
    return slot;
  }

  function canMove(state, from, to) {
    if (!Number.isInteger(from) || !Number.isInteger(to) || from === sourceSlot || to === sourceSlot) return false;
    if (state.finished || state.showcaseUntil || from === to || !state.board[from]) return false;
    const item = state.board[from];
    const target = state.board[to];
    return target === null || (target === item && Boolean(levels[state.levelIndex].recipes[item]));
  }

  // A full board from the earlier layout can have one ingredient waiting for a space.
  function freeSlot(state, slot) {
    state.board[slot] = state.storedIngredient ?? null;
    delete state.storedIngredient;
  }

  function move(state, from, to) {
    if (!canMove(state, from, to)) return null;
    const item = state.board[from];
    freeSlot(state, from);
    if (state.board[to] === null) {
      state.board[to] = item;
      return { kind: 'move', item };
    }
    const next = levels[state.levelIndex].recipes[item];
    state.board[to] = next;
    state.merges += 1;
    return { kind: 'merge', item: next };
  }

  function discard(state, slot) {
    if (!Number.isInteger(slot) || slot === sourceSlot || state.finished || state.showcaseUntil ||
      !state.board[slot] || state.board.includes(null)) return false;
    freeSlot(state, slot);
    return true;
  }

  function serve(state, now = Date.now()) {
    if (state.finished || state.showcaseUntil) return null;
    const { ready, slots } = orderStatus(state);
    if (!ready) return null;
    for (const slot of slots) freeSlot(state, slot);
    state.served += 1;
    state.showcaseUntil = now + showcaseDuration;
    return slots;
  }

  function endShowcase(state, now = Date.now()) {
    if (!state.showcaseUntil || now < state.showcaseUntil) return false;
    state.showcaseUntil = 0;
    return true;
  }

  function readyToAdvance(state) {
    return state.merges >= levels[state.levelIndex].target && state.served > 0;
  }

  function nextLevel(state) {
    if (state.finished || state.showcaseUntil || !readyToAdvance(state)) return null;
    if (state.levelIndex === levels.length - 1) return { ...state, finished: true };
    const history = [...state.history, { merges: state.merges, served: state.served }];
    return makeState(state.levelIndex + 1, history);
  }

  function validSave(state) {
    if (!state || !Number.isInteger(state.levelIndex)) return false;
    const level = levels[state.levelIndex];
    if (!level || !Array.isArray(state.board) || state.board.length !== level.columns * level.rows) return false;
    const ingredient = (id) => typeof id === 'string' && Object.hasOwn(level.ranks, id);
    if (state.board.some((id, slot) => id !== null && !ingredient(id) && !(slot === sourceSlot && id === level.source))) return false;
    if (state.storedIngredient !== undefined && (!ingredient(state.storedIngredient) ||
      state.board.includes(null) || state.board[sourceSlot] !== level.source)) return false;
    if (!Number.isSafeInteger(state.merges) || state.merges < 0) return false;
    if (!Number.isSafeInteger(state.served) || state.served < 0) return false;
    if (!Number.isSafeInteger(state.showcaseUntil) || state.showcaseUntil < 0 || (state.showcaseUntil && !state.served)) return false;
    if (!Array.isArray(state.history) || state.history.length !== state.levelIndex) return false;
    if (state.history.some((stage, index) => !stage ||
      !Number.isSafeInteger(stage.merges) || stage.merges < levels[index].target ||
      !Number.isSafeInteger(stage.served) || stage.served < 1)) return false;
    return state.finished === false ||
      (state.finished === true && state.levelIndex === levels.length - 1 && !state.showcaseUntil && readyToAdvance(state));
  }

  function restoreState(saved) {
    if (!validSave(saved)) return null;
    const source = levels[saved.levelIndex].source;
    const previous = saved.board[sourceSlot];
    if (previous === source) return saved;
    if (previous !== null) {
      let destination = saved.board.indexOf(null);
      if (destination === -1) {
        // Keep every dish in an already-fillable order immediately available.
        const reserved = new Set(orderStatus(saved).slots);
        destination = saved.board.findIndex((_, slot) => !reserved.has(slot));
        saved.storedIngredient = saved.board[destination];
      }
      saved.board[destination] = previous;
    }
    saved.board[sourceSlot] = source;
    return saved;
  }

  globalThis.KitchenGame = {
    items, levels, makeState, currentOrder, orderStatus, spawn, canMove, move, discard,
    serve, endShowcase, readyToAdvance, nextLevel, validSave, restoreState, sourceSlot, showcaseDuration,
  };
}());
