'use strict';

const puzzleInputs = new Map();

function flipCross(lights, index) {
  const row = Math.floor(index / 3);
  const column = index % 3;
  for (let i = 0; i < lights.length; i++) {
    if (Math.abs(Math.floor(i / 3) - row) + Math.abs(i % 3 - column) <= 1) lights[i] = !lights[i];
  }
}

function gridGoal(puzzle) {
  return Array.from({ length: 9 }, (_, index) => puzzle.lit.includes(index));
}

function inputFor(puzzle) {
  if (!puzzleInputs.has(puzzle.id)) {
    let values = [];
    if (puzzle.kind === 'dial') values = puzzle.fields.map(() => 0);
    if (puzzle.kind === 'order') values = puzzle.labels.map((_, index) => index);
    if (puzzle.kind === 'link') values = puzzle.labels.map(() => -1);
    if (puzzle.kind === 'grid') {
      values = gridGoal(puzzle);
      for (const index of puzzle.moves) flipCross(values, index);
    }
    puzzleInputs.set(puzzle.id, { values, active: -1 });
  }
  return puzzleInputs.get(puzzle.id);
}

function activePuzzle() {
  return panel?.type === 'site' ? EXPANSION_PUZZLES[panel.id] : null;
}

function readyFor(puzzle) {
  return (puzzle.requires || []).every(id => state.flags[id]);
}

function machineButton(label, index, className = '', pressed, description = '') {
  const mark = pressed === undefined ? '' : ` aria-pressed="${pressed}"`;
  const aria = description ? ` aria-label="${description}"` : '';
  return `<button class="machine-control ${className}" data-action="machine" data-value="${index}"${mark}${aria}>${label}</button>`;
}

function sequenceMarkup(puzzle, values) {
  const keys = puzzle.labels.map((label, index) => machineButton(label, index)).join('');
  const steps = puzzle.goal.map((_, index) => {
    const value = values[index];
    return `<span class="${value === undefined ? 'sequence-empty' : ''}">${value === undefined ? '·' : puzzle.labels[value]}</span>`;
  }).join('');
  return `<div class="machine-keypad">${keys}</div><div class="machine-sequence" aria-label="已输入 ${values.length} 步，共 ${puzzle.goal.length} 步">${steps}</div>`;
}

function switchMarkup(puzzle, values) {
  const goal = gridGoal(puzzle).map(lit => `<i class="${lit ? 'lit' : ''}"></i>`).join('');
  const lights = values.map((lit, index) => machineButton('<i></i>', index, 'machine-light', lit, `触点 ${index + 1}，${lit ? '亮' : '灭'}`));
  return `<div class="circuit-board"><div><p class="small-label">当前触点</p><div class="switch-grid">${lights.join('')}</div></div>
    <div class="circuit-target"><p class="small-label">目标灯形</p><div class="switch-grid" aria-label="目标亮灯序号 ${puzzle.lit.map(index => index + 1).join('、')}">${goal}</div></div></div>`;
}

function linksMarkup(puzzle, { values, active }) {
  const links = [0, 1].map(side => {
    const labels = side ? puzzle.destinations : puzzle.labels;
    return `<div class="link-side"><p class="small-label">${side ? '目标' : '接口'}</p>${labels.map((label, index) => {
      const assigned = side ? values.indexOf(index) : values[index];
      const status = assigned === -1 ? '' : `<small>${side ? String.fromCharCode(65 + assigned) : assigned + 1}</small>`;
      const leftSelected = side === 0 && index === active;
      return machineButton(`<b>${side ? index + 1 : String.fromCharCode(65 + index)}</b> ${label} ${status}`,
        side * labels.length + index, assigned >= 0 ? 'linked' : '', side ? undefined : leftSelected);
    }).join('')}</div>`;
  });
  return `<div class="link-board">${links.join('')}</div>`;
}

function routeMarkup(puzzle, values) {
  const route = puzzle.labels.map((label, index) => {
    if (puzzle.blocked.includes(index)) return `<span class="route-blocked" title="${label}">${label}</span>`;
    const step = values.indexOf(index);
    return machineButton(`<small>${step === -1 ? '·' : step + 1}</small><span>${label}</span>`, index, 'route-control', step !== -1);
  });
  return `<div class="route-grid" style="--route-columns: ${puzzle.columns}">${route.join('')}</div>`;
}

function puzzleMarkup(puzzle) {
  const input = inputFor(puzzle);
  const { values, active } = input;
  switch (puzzle.kind) {
    case 'order':
      return paragraph('轻触两件物品交换位置。') + `<div class="machine-order">${values.map((value, index) =>
        machineButton(`<small>${String(index + 1).padStart(2, '0')}</small><span>${puzzle.labels[value]}</span>`, index, '', active === index)).join('')}</div>`;
    case 'dial':
      return `<div class="dial-row" style="--dial-count: ${puzzle.fields.length}">${puzzle.fields.map(([label, options], index) =>
        machineButton(`<span class="dial-label">${label}</span><span class="machine-dial-value">${options[values[index]]}</span>`, index,
          'dial machine-dial', undefined, `${label}，当前${options[values[index]]}，轻触转动`)).join('')}</div>`;
    case 'sequence':
    case 'rhythm':
      return sequenceMarkup(puzzle, values);
    case 'grid':
      return switchMarkup(puzzle, values);
    case 'link':
      return paragraph('轻触左侧接口，再接到右侧目标。') + linksMarkup(puzzle, input);
    case 'route':
      return routeMarkup(puzzle, values);
    case 'choose':
      return `<div class="choose-grid">${puzzle.labels.map(([label, detail], index) =>
        machineButton(`<strong>${label}</strong><small>${detail}</small>`, index, 'evidence-choice', values.includes(index))).join('')}</div>`;
    default:
      return '';
  }
}

function puzzleTitle(id) {
  return EXPANSION_PUZZLES[id]?.title || '前置调查';
}

function expansionView(puzzle) {
  const { id, title, clue, kind, item, requires = [], after } = puzzle;
  if (state.flags[id]) {
    const extra = id === 'tBroadcast' ? actions(button(state.flags.campaignDone ? '重看结局' : '决定发送内容', 'panel', state.flags.campaignDone ? 'finale' : 'dispatch')) : '';
    return [title, `<div class="puzzle-finished">${icon('check')} 已完成调查</div>` + paragraph(after) + extra];
  }
  const hint = button('查看提示', 'puzzle-hint', id, 'secondary');
  if (!readyFor(puzzle)) {
    const missing = requires.filter(flag => !state.flags[flag]).map(puzzleTitle);
    return [title, paragraph(clue) + `<p class="puzzle-lock">${icon('lock')} 仍需处理 · ${missing.join('、')}</p>` + actions(hint)];
  }
  if (kind === 'item') {
    const use = state.inventory.includes(item) ? button(`使用${ITEMS[item][0]}`, 'machine-use', item) : '';
    return [title, paragraph(clue) + actions(use, hint)];
  }
  const process = kind === 'sequence' || kind === 'rhythm' || kind === 'route';
  const tools = [button('确认', 'machine-check')];
  if (process) tools.push(button('退一步', 'machine-undo', '', 'secondary'));
  tools.push(button('重置', 'machine-reset', '', 'secondary'), hint);
  return [title, paragraph(clue) + puzzleMarkup(puzzle) + actions(...tools)];
}

function puzzleReport(puzzle) {
  const items = puzzle.award?.map(id => ITEMS[id][0]);
  return items?.length ? `获得「${items.join('」「')}」，调查结果已记入手记。` : '调查结果已记入手记。';
}

function finishPuzzle(puzzle) {
  state.flags[puzzle.id] = true;
  note(puzzle.id);
  if (puzzle.award) give(...puzzle.award);
  note(puzzle.id + 'Log');
  puzzleInputs.delete(puzzle.id);
  commit(puzzleReport(puzzle));
}

function tryExpansionItem(puzzle, item) {
  if (puzzle.kind !== 'item' || puzzle.item !== item || !state.inventory.includes(item) ||
      state.flags[puzzle.id] || !readyFor(puzzle)) return false;
  take(item);
  if (panel?.id !== puzzle.id) open('site', puzzle.id);
  finishPuzzle(puzzle);
  return true;
}

function machineInput(puzzle, index) {
  if (!readyFor(puzzle) || state.flags[puzzle.id]) return;
  const input = inputFor(puzzle);
  const { values } = input;
  switch (puzzle.kind) {
    case 'order': {
      if (input.active < 0) input.active = index;
      else {
        const first = input.active;
        [values[first], values[index]] = [values[index], values[first]];
        input.active = -1;
      }
      break;
    }
    case 'dial':
      values[index] = (values[index] + 1) % puzzle.fields[index][1].length;
      break;
    case 'grid':
      flipCross(values, index);
      break;
    case 'choose': {
      const position = values.indexOf(index);
      if (position === -1) values.push(index);
      else values.splice(position, 1);
      break;
    }
    case 'link': {
      const length = values.length;
      if (index < length) input.active = index;
      else {
        if (input.active < 0) return feedback('请先选择一个左侧接口。');
        const target = index - length;
        const previous = values.indexOf(target);
        if (previous >= 0) values[previous] = -1;
        values[input.active] = target;
        input.active = -1;
      }
      break;
    }
    case 'sequence':
    case 'rhythm':
      if (values.length === puzzle.goal.length) return feedback('输入已满。确认、退一步或重置后再继续。');
      if (puzzle.kind === 'rhythm') sound.tone(470, 0, index ? 0.48 : 0.13, 'triangle');
      values.push(index);
      break;
    case 'route': {
      const last = values.at(-1);
      const columns = puzzle.columns;
      if (values.includes(index)) return feedback('这个节点已在路线中。可以退回上一步。');
      if (last !== undefined && Math.abs(Math.floor(index / columns) - Math.floor(last / columns)) +
          Math.abs(index % columns - last % columns) !== 1) return feedback('请连接横向或纵向相邻的节点。');
      values.push(index);
      break;
    }
  }
  feedback('');
}

function checkPuzzle(puzzle) {
  if (!readyFor(puzzle) || state.flags[puzzle.id]) return;
  const target = puzzle.kind === 'grid' ? gridGoal(puzzle) : puzzle.goal;
  const { values } = inputFor(puzzle);
  const actual = puzzle.kind === 'choose' ? values.slice().sort((a, b) => a - b) : values;
  if (actual.length !== target.length || !target.every((value, index) => actual[index] === value)) {
    const message = {
      route: '这条路无法通过。核对起点、终点和沿途记录。',
      link: '有接口没有接对。核对每条线的去向。',
      grid: '灯形还没有对上。把当前触点和目标图案逐格比较。',
      choose: '这组筛选结果不符。请重新核对每份资料。',
    };
    feedback(message[puzzle.kind] || '机关没有释放。检查顺序或读数后再确认。');
    return;
  }
  finishPuzzle(puzzle);
}

const EXPANSION_ACTIONS = {
  machine(value) {
    const puzzle = activePuzzle();
    if (puzzle) machineInput(puzzle, Number(value));
  },
  'machine-check'() {
    const puzzle = activePuzzle();
    if (puzzle) checkPuzzle(puzzle);
  },
  'machine-reset'() {
    const puzzle = activePuzzle();
    if (puzzle) puzzleInputs.delete(puzzle.id);
    feedback('');
  },
  'machine-undo'() {
    const puzzle = activePuzzle();
    if (puzzle) inputFor(puzzle).values.pop();
    feedback('');
  },
  'machine-use'(item) {
    const puzzle = activePuzzle();
    if (puzzle) tryExpansionItem(puzzle, item);
  },
  'puzzle-hint'(id) {
    open('panel', 'puzzleHints', '', id);
  },
  'puzzle-return'(id) {
    open('site', id);
  },
  'send-dispatch'(choice) {
    if (!state.flags.tBroadcast || state.flags.campaignDone) return;
    if (choice === 'share') state.flags.sharedReports = true;
    state.flags.campaignDone = true;
    save();
    refresh();
    sound.success();
    open('panel', 'finale');
  },
};
