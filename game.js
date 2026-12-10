(function () {
  'use strict';

  const atlases = {
    garden: [
      ['lettuce', '生菜', 'leaf'], ['cucumber', '黄瓜', 'leaf'],
      ['tomato', '番茄', 'rose'], ['carrot', '胡萝卜', 'gold'],
      ['bellPepper', '甜椒', 'rose'], ['broccoli', '西兰花', 'leaf'],
      ['pumpkin', '南瓜', 'gold'], ['radish', '樱桃萝卜', 'rose'],
      ['saladGreens', '拌青蔬', 'leaf'], ['dressedVeg', '拌时蔬', 'gold'],
      ['gardenSalad', '田园沙拉', 'leaf'], ['scallion', '香葱', 'leaf'],
      ['corn', '甜玉米', 'gold'], ['snapPeas', '甜豆', 'leaf'],
      ['eggplant', '紫茄子', 'plum'], ['roastedVeg', '烤时蔬', 'gold'],
    ],
    orchard: [
      ['strawberry', '草莓', 'rose'], ['blueberry', '蓝莓', 'plum'],
      ['orange', '鲜橙', 'gold'], ['apple', '青苹果', 'leaf'],
      ['mango', '芒果', 'gold'], ['pineapple', '菠萝', 'gold'],
      ['peach', '蜜桃', 'rose'], ['grapes', '葡萄', 'plum'],
      ['berryJam', '莓果酱', 'rose'], ['fruitSlices', '鲜果切片', 'leaf'],
      ['berryMix', '混合莓果', 'plum'], ['citrusCurd', '柑橘奶酱', 'gold'],
      ['tartShell', '酥塔壳', 'gold'], ['tartlet', '迷你果塔', 'rose'],
      ['orchardTart', '果园鲜果塔', 'rose'], ['honey', '山花蜜', 'gold'],
    ],
    pantry: [
      ['shiitake', '香菇', 'earth'], ['oyster', '平菇', 'earth'],
      ['enoki', '金针菇', 'gold'], ['potato', '土豆', 'earth'],
      ['redOnion', '紫洋葱', 'plum'], ['garlic', '大蒜', 'earth'],
      ['ginger', '生姜', 'gold'], ['eggs', '鸡蛋', 'earth'],
      ['mushroomMix', '菌菇拼碗', 'earth'], ['mushroomBasket', '山菌篮', 'gold'],
      ['sauteedMushrooms', '煎香菌菇', 'earth'], ['rootMix', '蔬菜丁', 'gold'],
      ['seasoning', '调味香料', 'leaf'], ['stock', '蔬菜高汤', 'gold'],
      ['soupBase', '菌汤底', 'leaf'], ['mountainSoup', '山珍浓汤', 'leaf'],
    ],
    feast: [
      ['salmon', '三文鱼', 'rose'], ['shrimp', '鲜虾', 'rose'],
      ['chicken', '鸡腿肉', 'rose'], ['tofu', '嫩豆腐', 'earth'],
      ['flour', '面粉', 'earth'], ['butter', '黄油', 'gold'],
      ['rice', '大米', 'earth'], ['dough', '面团', 'earth'],
      ['seafoodSkewers', '什锦烤串', 'rose'], ['proteinBites', '鲜味小食', 'gold'],
      ['steamedRice', '蒸米饭', 'plum'], ['bread', '乡村面包', 'gold'],
      ['mixedPlate', '风味小盘', 'earth'], ['grainPlatter', '主食拼盘', 'plum'],
      ['servingTray', '山野餐盘', 'gold'], ['harvestFeast', '丰收盛宴', 'rose'],
    ],
  };

  const items = {};
  for (const [atlas, entries] of Object.entries(atlases)) {
    entries.forEach(([id, name, tone], index) => {
      items[id] = { name, tone, atlas, index };
    });
  }

  function pairs(...ids) {
    return ids.flatMap((id) => [id, id]);
  }

  const levels = [
    {
      name: '田园初采', theme: 'garden', goal: 'gardenSalad', moves: 5,
      columns: 4, rows: 3,
      initial: pairs('lettuce', 'cucumber', 'tomato'),
      positions: [1, 10, 4, 7, 3, 8],
      supply: [],
      recipes: {
        lettuce: 'saladGreens', cucumber: 'saladGreens', tomato: 'dressedVeg',
        saladGreens: 'dressedVeg', dressedVeg: 'gardenSalad',
      },
    },
    {
      name: '果园晴日', theme: 'orchard', goal: 'orchardTart', moves: 10,
      columns: 5, rows: 4,
      initial: ['berryJam', ...pairs('strawberry', 'blueberry', 'orange', 'apple', 'peach')],
      positions: [12, 1, 17, 8, 11, 4, 15, 6, 14, 0, 18],
      supply: [],
      recipes: {
        strawberry: 'berryMix', blueberry: 'berryMix', berryMix: 'berryJam',
        apple: 'fruitSlices', peach: 'fruitSlices', orange: 'citrusCurd',
        fruitSlices: 'citrusCurd', berryJam: 'tartlet', citrusCurd: 'tartlet',
        tartlet: 'orchardTart',
      },
    },
    {
      name: '山野灶台', theme: 'pantry', goal: 'mountainSoup', moves: 20,
      columns: 6, rows: 5,
      initial: ['mushroomBasket', ...pairs(
        'shiitake', 'oyster', 'enoki', 'oyster', 'shiitake', 'enoki',
        'potato', 'redOnion', 'garlic', 'ginger',
      )],
      positions: [7, 1, 26, 4, 20, 11, 24, 17, 5, 9, 25, 13, 21, 2, 28, 10, 18, 14, 27, 3, 22],
      supply: [],
      recipes: {
        shiitake: 'mushroomMix', oyster: 'mushroomMix', enoki: 'mushroomMix',
        mushroomMix: 'mushroomBasket', mushroomBasket: 'sauteedMushrooms',
        potato: 'rootMix', redOnion: 'rootMix', garlic: 'seasoning', ginger: 'seasoning',
        rootMix: 'stock', seasoning: 'stock', stock: 'soupBase',
        sauteedMushrooms: 'soupBase', soupBase: 'mountainSoup',
      },
    },
    {
      name: '丰收长桌', theme: 'feast', goal: 'harvestFeast', moves: 40,
      columns: 6, rows: 6,
      initial: ['saladGreens', ...pairs(
        'salmon', 'shrimp', 'chicken', 'tofu', 'broccoli', 'snapPeas', 'pumpkin',
        'flour', 'butter', 'rice', 'mango', 'pineapple',
      )],
      positions: [14, 1, 24, 8, 27, 16, 5, 0, 21, 31, 12, 15, 34, 4, 22, 10, 30, 18, 2, 25, 13, 6, 28, 17, 33],
      supply: ['scallion', 'eggplant', 'eggs', 'flour', 'rice', 'tartShell', 'citrusCurd', 'berryJam'],
      recipes: {
        salmon: 'proteinBites', shrimp: 'proteinBites', chicken: 'proteinBites', tofu: 'proteinBites',
        proteinBites: 'seafoodSkewers', seafoodSkewers: 'mixedPlate',
        broccoli: 'saladGreens', snapPeas: 'saladGreens', scallion: 'saladGreens',
        saladGreens: 'dressedVeg', pumpkin: 'dressedVeg', eggplant: 'dressedVeg',
        dressedVeg: 'roastedVeg', roastedVeg: 'mixedPlate',
        flour: 'dough', butter: 'dough', eggs: 'dough', dough: 'bread', rice: 'steamedRice',
        bread: 'grainPlatter', steamedRice: 'grainPlatter', grainPlatter: 'mixedPlate',
        mango: 'fruitSlices', pineapple: 'fruitSlices', fruitSlices: 'tartlet',
        tartShell: 'tartlet', citrusCurd: 'tartlet', berryJam: 'tartlet',
        tartlet: 'orchardTart', orchardTart: 'mixedPlate',
        mixedPlate: 'servingTray', servingTray: 'harvestFeast',
      },
    },
  ];

  function makeState(levelIndex) {
    const level = levels[levelIndex];
    const board = Array(level.columns * level.rows).fill(null);
    level.initial.forEach((id, index) => { board[level.positions[index]] = id; });
    return { levelIndex, board, moves: 0, supplied: 0, finished: false };
  }

  function won(state) {
    return state.board.includes(levels[state.levelIndex].goal);
  }

  function move(state, from, to) {
    const { board, levelIndex } = state;
    const item = board[from];
    if (!item || from === to || state.finished || won(state)) return null;

    if (board[to] === null) {
      board[from] = null;
      board[to] = item;
      return { kind: 'move' };
    }

    const level = levels[levelIndex];
    const recipe = level.recipes[item];
    if (board[to] !== item || !recipe) return null;

    board[from] = null;
    board[to] = recipe;
    state.moves += 1;

    const spawned = [];
    if (state.supplied < level.supply.length) {
      const ingredient = level.supply[state.supplied];
      for (let count = 0; count < 2; count += 1) {
        const index = board.indexOf(null);
        board[index] = ingredient;
        spawned.push(index);
      }
      state.supplied += 1;
    }

    return { kind: 'merge', item: recipe, spawned };
  }

  function validSave(state) {
    if (!state || !Number.isInteger(state.levelIndex)) return false;
    const level = levels[state.levelIndex];
    if (!level || !Array.isArray(state.board) || state.board.length !== level.columns * level.rows) return false;
    if (state.board.some((id) => id !== null && id !== level.goal && !Object.hasOwn(level.recipes, id))) return false;
    if (!Number.isInteger(state.moves) || state.moves < 0 || state.moves > level.moves) return false;
    if (state.supplied !== Math.min(state.moves, level.supply.length)) return false;

    const remaining = state.board.filter((item) => item !== null).length;
    if (remaining !== level.initial.length + state.supplied * 2 - state.moves) return false;
    if (won(state) !== (state.moves === level.moves)) return false;
    return state.finished === false || (state.finished === true && state.levelIndex === levels.length - 1 && won(state));
  }

  globalThis.KitchenGame = { items, levels, makeState, move, validSave, won };
}());
