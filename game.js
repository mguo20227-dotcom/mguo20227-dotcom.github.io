'use strict';

const ICONS = {
  lighthouse: '<path d="M8 20h8M9 20l1-10h4l1 10M9 10V7l3-3 3 3v3M10 7h4M3 8l4 1M3 13l4-2m14-3-4 1m4 4-4-2M3 21c1-.8 2-.8 3 0m12 0c1-.8 2-.8 3 0"/>',
  book: '<path d="M4 5.5H10A2 2 0 0 1 12 7.5v12A4 4 0 0 0 9 18H4zm16 0h-6a2 2 0 0 0-2 2v12a4 4 0 0 1 3-1.5h5zM7 9h2m-2 3h2m6-3h2m-2 3h2"/>',
  bag: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 12l6 2h4l6-2m-9 2v2h2v-2"/>',
  sound: '<path d="M4 10v4h4l4 4V6l-4 4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/>',
  muted: '<path d="M4 10v4h4l4 4V6l-4 4zm12 0 5 5m0-5-5 5"/>',
  settings: '<path d="m10 3-.7 2.2-2 .9-2-.9-2 3.5L5 10v4l-1.7 1.3 2 3.5 2-.9 2 .9.7 2.2h4l.7-2.2 2-.9 2 .9 2-3.5L19 14v-4l1.7-1.3-2-3.5-2 .9-2-.9L14 3z"/><circle cx="12" cy="12" r="3"/>',
  compass: '<circle cx="12" cy="12" r="8"/><path d="m15 9-1.5 4.5L9 15l1.5-4.5zM12 2v2m0 16v2M2 12h2m16 0h2"/>',
  eye: '<path d="M2 12s3.6-5.5 10-5.5S22 12 22 12s-3.6 5.5-10 5.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.3"/>',
  left: '<path d="m14 6-6 6 6 6"/>',
  right: '<path d="m10 6 6 6-6 6"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  hint: '<path d="M9 18h6m-5 3h4m-5-6v-1a5 5 0 1 1 6 0v1m-3-15v2M3 6l2 1m16-1-2 1M3 14l2-1m16 1-2-1"/>',
  lock: '<rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3m-3 4v2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m4 7 8 6 8-6M4 17l6-5m10 5-6-5"/>',
  key: '<circle cx="7.5" cy="8" r="4"/><path d="m10.4 10.9 8.1 8.1m-2-2 2.5-2.5m-5 0 2.5-2.5M6 7l1 1"/>',
  fuse: '<path d="m4 15 11-11 5 5L9 20zM7 12l5 5m0-10 5 5m-6 1 1-2h2"/>',
  wire: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M6 8v9c0 2 12 2 12 0V8M6 11c3 1.5 9 1.5 12 0M6 14c3 1.5 9 1.5 12 0m-9 5c0 2 6 2 8 1s4-2 5 0"/>',
  needle: '<path d="M18 4c.5-.5 1.5-.5 2 0s.5 1.5 0 2L4 20l14-16zm.5 1.5L17 7"/>',
  cylinder: '<ellipse cx="7" cy="12" rx="3.5" ry="6"/><path d="M7 6h10c4.7 0 4.7 12 0 12H7m4-12c4.5 0 4.5 12 0 12m3-12c4.5 0 4.5 12 0 12"/>',
  lens: '<ellipse cx="12" cy="12" rx="6" ry="9" transform="rotate(35 12 12)"/><path d="M9 7c3-2 5 0 5 2m-4 7c2 0 3-1 4-3"/>',
  lever: '<path d="M5 19h14m-11 0v-3h8v3m-4-3 3-8"/><circle cx="16" cy="5" r="2.8"/>',
  bird: '<path d="M2 10c5-3 7-1 10 4 3-5 5-7 10-4M12 14v3"/>',
  wave: '<path d="M3 11c2-3 5-3 8 0s6 3 10-1M3 16c2-3 5-3 8 0s6 3 10-1"/>',
  star: '<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z"/>',
  dot: '<circle cx="12" cy="12" r="3"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
};

const $ = id => document.getElementById(id);
const saveKey = 'echoes-of-the-fog.v1';
const dialog = $('game-dialog');
const roman = ['I', 'II', 'III', 'IV', 'V'];

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

function makeState() {
  return { room: 0, inventory: ['notice'], clues: [], flags: {}, sound: true, markers: true };
}

function readState() {
  const initial = makeState();
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (!saved || !Array.isArray(saved.inventory) || !Array.isArray(saved.clues)) return initial;
    return {
      room: Number.isInteger(saved.room) && ROOMS[saved.room] ? saved.room : 0,
      inventory: [...new Set(saved.inventory.filter(id => Object.hasOwn(ITEMS, id)))],
      clues: [...new Set(saved.clues.filter(id => Object.hasOwn(CLUES, id)))],
      flags: Object.fromEntries(Object.entries(saved.flags || {}).filter(([, value]) => value === true)),
      sound: saved.sound !== false,
      markers: saved.markers !== false,
    };
  } catch {
    return initial;
  }
}

let state = readState();
let selected;
let panel;
let trigger;
let visibleRoom = -1;
let toastTimer;
let dialogMessage = '';
let hintLevel = {};
let lockedRoomIndex;
const adjustments = { box: [0, 0, 0], cabinet: [], pots: [], weights: [0, 0, 0], console: [0, 0, 0] };
const sound = createSoundscape(state.sound);

function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(state));
    $('save-status').textContent = '本地自动存档';
  } catch {
    $('save-status').textContent = '浏览器未允许本地存档';
  }
}

function canEnter(index) {
  if (index >= 4) return Boolean(state.flags[ROOMS[index].unlock]);
  return index === 0 || (index < 3 ? state.flags.workshopOpen : state.flags.towerOpen);
}

if (!canEnter(state.room)) state.room = 0;

function objective() {
  if (state.flags.campaignDone) return { title: '驳船已归航', copy: '两艘船都已越过白礁。你仍可以回到站里巡查和翻看记录。' };
  if (state.flags.tBroadcast) return { title: '发送救援报文', copy: '回到潮汐发报台，决定是否将三份案卷抄送港务署。' };
  return OBJECTIVES.find(entry => (state.flags.complete ? entry.flag in EXPANSION_PUZZLES : true) && !state.flags[entry.flag]);
}

function hintProgress(id = objective().id) {
  return hintLevel[id] || 0;
}

function notify(message) {
  clearTimeout(toastTimer);
  const banner = $('scene-toast');
  banner.textContent = message;
  banner.classList.add('is-visible');
  toastTimer = setTimeout(() => banner.classList.remove('is-visible'), 3800);
}

function give(...items) {
  for (const item of items) if (!state.inventory.includes(item)) state.inventory.push(item);
}

function take(item) {
  state.inventory = state.inventory.filter(id => id !== item);
  if (selected === item) selected = undefined;
}

function note(id) {
  if (!state.clues.includes(id)) {
    state.clues.push(id);
    save();
  }
}

function siteClue(site) {
  return site === 'bell' ? 'garden' : site;
}

function renderRoom() {
  const room = ROOMS[state.room];
  const scene = $('scene');
  if (visibleRoom !== state.room) {
    $('room-title').textContent = room.name;
    const [chapter, chapterName] = CHAPTERS[room.chapter || 0];
    $('chapter-number').textContent = chapter;
    $('chapter-name').textContent = chapterName;
    $('scene-art').innerHTML = `<img class="room-image" src="assets/${room.id}.jpg" alt="${room.alt}" fetchpriority="high" draggable="false">
      <div class="room-light" aria-hidden="true"></div>
      ${room.sites.map(([id, name, x, y, width, height]) => `
        <button class="hotspot" style="--x:${x}%;--y:${y}%;--w:${width}%;--h:${height}%"
          data-action="site" data-value="${id}" aria-label="${name}" title="${name}">
          <span class="hotspot-pin" aria-hidden="true"></span>
        </button>`).join('')}`;
    visibleRoom = state.room;
  }
  for (const hotspot of $('scene-art').querySelectorAll('.hotspot')) {
    const id = hotspot.dataset.value;
    hotspot.classList.toggle('hotspot-complete', Boolean(EXPANSION_PUZZLES[id] && state.flags[id]));
  }
  scene.classList.toggle('hide-markers', !state.markers);
  scene.classList.toggle('is-lit', room.id === 'tower' && Boolean(state.flags.complete));
  $('marker-toggle').setAttribute('aria-pressed', String(state.markers));
  $('scene-status').textContent = state.flags.campaignDone ? '调查完成' : '正在探索';
  $('previous-room').disabled = state.room === 0;
  $('next-room').disabled = state.room === ROOMS.length - 1;
  const index = String(state.room + 1).padStart(2, '0');
  $('scene-navigation').innerHTML = `<span class="scene-number">${index} <span>/</span> ${ROOMS.length}</span>
    <button class="nav-map" data-action="panel" data-value="map">${icon('compass')} 地图</button>`;
}

function renderInventory() {
  const items = state.inventory.map(id => {
    const [name, symbol] = ITEMS[id];
    return `<button class="inventory-slot item-slot ${id === selected ? 'selected' : ''}" data-action="item" data-value="${id}" aria-label="${name}" aria-pressed="${id === selected}">${icon(symbol)}<span>${name}</span></button>`;
  });
  while (items.length < 6) items.push('<span class="inventory-slot empty-slot" aria-hidden="true"><i></i></span>');
  $('inventory-belt').innerHTML = items.join('');
  $('inventory-controls').innerHTML = selected ?
    `<button class="text-button" data-action="inspect-item">查看道具</button><button class="text-button" data-action="deselect">放下</button>` : '';
  $('inventory-note').textContent = selected ? `手持「${ITEMS[selected][0]}」 · 点场景使用，或点另一件物品尝试组合。` :
    '轻触场景调查物件。选中道具后，可对场景或其他道具使用。';
}

function mapMarkup() {
  return ROOMS.map((room, i) => {
    const available = canEnter(i);
    const chapter = room.chapter || 0;
    const startsChapter = i === 0 || (ROOMS[i - 1].chapter || 0) !== chapter;
    const group = startsChapter ? `<p class="map-group">${CHAPTERS[chapter].join(' · ')}</p>` : '';
    return group + `<button class="map-room ${i === state.room ? 'map-current' : ''} ${available ? '' : 'map-locked'}" data-action="room" data-value="${i}" ${i === state.room ? 'aria-current="location"' : ''}>
      <span class="map-index">${String(i + 1).padStart(2, '0')}</span><span>${room.name}</span>
      <span class="map-status">${i === state.room ? '<i></i>' : icon(available ? 'right' : 'lock')}</span>
    </button>`;
  }).join('');
}

function renderJournal() {
  const earned = MILESTONES.filter(flag => state.flags[flag]).length;
  const progress = $('progress-track');
  $('progress-count').textContent = `${String(earned).padStart(2, '0')} / ${MILESTONES.length}`;
  progress.setAttribute('aria-valuenow', earned);
  progress.setAttribute('aria-valuemax', MILESTONES.length);
  progress.style.setProperty('--progress-width', `${100 * earned / MILESTONES.length}%`);
  const current = objective();
  $('objective-title').textContent = current.title;
  $('mobile-objective').textContent = $('objective-title').textContent;
  $('objective-copy').textContent = current.copy;
  $('room-map').innerHTML = mapMarkup();
}

function renderSound() {
  const button = $('sound-toggle');
  button.innerHTML = `${icon(state.sound ? 'sound' : 'muted')}<span class="tool-label">声音</span>`;
  button.setAttribute('aria-pressed', String(state.sound));
  button.setAttribute('aria-label', state.sound ? '关闭声音' : '开启声音');
}

function refresh() {
  renderRoom();
  renderInventory();
  renderJournal();
  renderSound();
}

function button(label, action, value = '', tone = 'primary') {
  return `<button class="dialog-button ${tone}" data-action="${action}" data-value="${value}">${label}</button>`;
}

function paragraph(text) {
  return `<p class="dialog-copy">${text}</p>`;
}

function marks(entry) {
  return entry.marks ? `<div class="mark-row">${entry.marks.map(([symbol, label]) => `<span>${icon(symbol)}${label}</span>`).join('')}</div>` : '';
}

function clueBody(id) {
  const entry = CLUES[id];
  return paragraph(entry.text) + marks(entry);
}

function actions(...buttons) {
  return `<div class="dialog-actions">${buttons.join('')}</div>`;
}

function depiction(site) {
  const room = ROOMS[state.room];
  const entry = room.sites.find(([id]) => id === site);
  return entry ? `<div class="detail-image" style="--detail-image:url('assets/${room.id}.jpg');--detail-x:${entry[2]}%;--detail-y:${entry[3]}%"></div>` : '';
}

function dials(site, headings, values, glyphs = []) {
  return `<div class="dial-row">${adjustments[site].map((value, index) => `
    <button class="dial" data-action="dial" data-value="${index}" aria-label="${headings[index]}，当前${values[value]}，轻触转动">
      <span class="dial-label">${headings[index]}</span><span class="dial-face">${glyphs[value] ? icon(glyphs[value]) : values[value]}</span>
      ${glyphs[value] ? `<span class="dial-caption">${values[value]}</span>` : ''}
    </button>`).join('')}</div>`;
}

function strikes(labels, type, length) {
  const selectedStrikes = adjustments[type];
  return `<div class="rhythm-buttons">${labels.map((label, index) => `<button data-action="strike" data-value="${index}">${icon(type === 'pots' ? 'wave' : 'lock')}<span>${label}</span></button>`).join('')}</div>
    <div class="rhythm-track" aria-label="已输入 ${selectedStrikes.length} 步，共 ${length} 步">${Array.from({ length }, (_, i) => `<i class="${i < selectedStrikes.length ? 'filled' : ''}"></i>`).join('')}</div>`;
}

const SITE_VIEWS = {
  shift: () => [CLUES.shift.name, clueBody('shift')],
  window: () => ['临海窗', clueBody('window')],
  watch: () => ['停走的怀表', clueBody('watch')],
  box: () => ['桌上的三轮锁盒', state.flags.boxOpen ?
    paragraph('锁盒已经打开。盒底留了一张未寄出的船票，日期就是今晚。') :
    paragraph('黄铜锁上刻着海鸟、潮线、北星。轻触数字转动锁轮。') +
    dials('box', ['海鸟', '潮线', '北星'], Array.from({ length: 10 }, (_, i) => String(i))) +
    actions(button('打开锁盒', 'submit', 'box'))],
  radio: () => ['短波电台', state.flags.radioFixed ?
    clueBody('radio') + actions(button('重听呼叫音', 'radio-tone', '', 'secondary')) :
    paragraph('指示灯已经熄灭。背板的熔芯槽空着，触点上留有灼痕。')],
  door: () => ['通往修音间的门', state.flags.workshopOpen ?
    paragraph('木门敞开，里面传来铜件细碎的震动。') + actions(button('进入修音间', 'room', '1')) :
    paragraph('锁孔很深。一把长柄钥匙应该能打开这扇门。')],
  repair: () => [CLUES.repair.name, clueBody('repair')],
  phonograph: () => {
    const needle = state.flags.needleSet;
    const cylinder = state.flags.cylinderSet;
    const systems = `<div class="connection-state"><span class="${needle ? 'connected' : ''}">${icon(needle ? 'check' : 'dot')}${needle ? '唱针已安装' : '缺少唱针'}</span><span class="${cylinder ? 'connected' : ''}">${icon(cylinder ? 'check' : 'dot')}${cylinder ? '录音蜡筒已装入' : '只有空白试音筒'}</span></div>`;
    return ['铜喇叭留声机', paragraph('摇柄还能转动。前任值夜员似乎在这里录过一段留言。') + systems +
      (needle && cylinder ? actions(button(`${icon('play')} ${state.flags.recordRead ? '重放录音' : '播放录音'}`, 'play-record')) : '') +
      (state.flags.recordRead ? `<div class="transcript">${clueBody('record')}</div>` : '')];
  },
  wire: () => ['铜线卷', state.flags.wireTaken ?
    paragraph('线卷缺了一小段。剩下的铜线沾着水汽。') :
    paragraph('桌上有一卷细铜线。值夜员已经剪下一截。') + actions(button('拿走细铜线', 'collect', 'wire'))],
  cabinet: () => ['三扣铁柜', state.flags.cabinetOpen ?
    paragraph('铁柜已经打开。里面还留着装蜡筒的木衬。') :
    paragraph('三枚扣子装在同一组弹簧上。柜门似乎得按一定顺序解开。') + strikes(['左扣', '中扣', '右扣'], 'cabinet', 3)],
  lens: () => ['裂开的玻璃框', state.flags.lensTaken ?
    paragraph('破框背面刻着航标的编号。取下来的透镜应当属于灯塔。') :
    paragraph('框是裂的，中间的厚玻璃依旧完整，只是结了层厚厚的盐霜。') + actions(button('取下蒙尘透镜', 'collect', 'lens'))],
  pots: () => ['三只共鸣陶盆', state.flags.potsOpen ?
    paragraph('花架底下的暗格已经打开。陶盆敲起来依旧清脆。') :
    paragraph('三个盆底的厚度各不相同。从左到右轻敲，音高逐渐升高。') + strikes(['左盆 · 低', '中盆 · 中', '右盆 · 高'], 'pots', POT_ORDER.length)],
  water: () => ['盛满雨水的瓷盆', state.inventory.includes('clearLens') || state.flags.lensSet ?
    paragraph('水面泛着一层细盐。透镜已经洗干净了。') :
    paragraph('一盆干净的雨水。也许能用来洗掉盐霜。')],
  bell: () => ['吊钟与检修铭牌', clueBody('garden') + actions(button('轻敲铜钟', 'bell-tone', '', 'secondary'))],
  towerDoor: () => ['温室尽头的塔门', paragraph('一扇潮湿的铁门封住旋梯。锁孔外刻着灯塔的轮廓。')],
  lookout: () => ['西侧瞭望窗', state.flags.complete ?
    paragraph('渡船已经越过白礁。甲板上的人朝这里晃了三次灯。') :
    paragraph('浪在白礁上碎成一线银光。渡船只剩一点模糊的红灯。')],
  beacon: () => ['菲涅耳航标', state.flags.complete ?
    paragraph('光穿过雨幕。航标在长久的沉默之后重新转动。') :
    paragraph(state.flags.lensSet ? '透镜已卡回原位。只等最后一次发报。' : '主灯还在。聚光卡座里却缺了一块小透镜，光束无法投向海面。')],
  weights: () => ['配重柜', state.flags.weightsOpen ?
    paragraph('配重已经校好。手柄从柜中的卡座上弹了出来。') :
    paragraph('从上到下共有三个配重读数。轻触读数调节配重。') + dials('weights', ['上', '中', '下'], roman) +
    actions(button('校准配重', 'submit', 'weights'))],
  console: () => ['三轮信号台', state.flags.complete ?
    paragraph('最后一道信号已经发往雾港。') + actions(button('查看结局', 'panel', 'ending')) :
    paragraph('避礁暗号由三枚符号组成。每一轮都能转到海鸟、潮线或北星。') +
    dials('console', ['左轮', '中轮', '右轮'], SIGNAL_SYMBOLS.map(([, label]) => label), SIGNAL_SYMBOLS.map(([name]) => name)) +
    `<div class="connection-state"><span class="${state.flags.lensSet ? 'connected' : ''}">${icon(state.flags.lensSet ? 'check' : 'dot')}透镜</span><span class="${state.flags.leverSet ? 'connected' : ''}">${icon(state.flags.leverSet ? 'check' : 'dot')}手柄</span><span class="${state.flags.radioFixed ? 'connected' : ''}">${icon(state.flags.radioFixed ? 'check' : 'dot')}电台中继</span></div>` +
    actions(button('发出信号', 'submit', 'console'))],
};

function journalView() {
  const current = objective();
  const logs = state.clues.slice().reverse().map(id => `<details class="clue"><summary><span>${CLUES[id].name}<small>${CLUES[id].room}</small></span>${icon('right')}</summary>${clueBody(id)}</details>`);
  const tools = actions(button('查看地图', 'panel', 'map', 'secondary'), current.hints ?
    button('查看提示', 'panel', 'hints', 'secondary') :
    button(state.flags.campaignDone ? '重看结局' : '决定发送内容', 'panel', state.flags.campaignDone ? 'finale' : 'dispatch', 'secondary'));
  return ['观测站档案', '调查手记',
    `<div class="journal-brief"><span class="small-label">当前任务</span><h3>${current.title}</h3>${paragraph(current.copy)}</div>
    ${tools}<h3 class="small-label dialog-section-label">已记录线索 · ${logs.length}</h3>
    ${logs.length ? '<input class="clue-search" id="clue-search" type="search" aria-label="搜索线索" placeholder="搜索房间、物件或关键词">' +
      logs.join('') + '<p class="dialog-copy" id="no-clues" hidden>没有找到匹配的线索。</p>' : paragraph('在房间里找到线索后，调查手记会自动记录。')}`];
}

function hintsView(current = objective(), returning = '') {
  if (!current.hints) return ['调查手记', '线索提示', paragraph(current.copy) + (state.flags.campaignDone ? '' : actions(button('决定发送内容', 'panel', 'dispatch')))];
  const shown = hintProgress(current.id);
  return ['调查手记', '线索提示', paragraph(current.copy) +
    (shown ? `<ol class="hint-list">${current.hints.slice(0, shown).map(hint => `<li>${hint}</li>`).join('')}</ol>` : paragraph('提示会从方向到具体步骤逐条揭晓。')) +
    actions(shown < current.hints.length ? button(shown ? '显示下一条' : '揭晓第一条线索', 'reveal-hint', current.id) : '',
      returning ? button('回到机关', 'puzzle-return', returning, 'secondary') : '')];
}

const PANEL_VIEWS = {
  journal: journalView,
  hints: hintsView,
  puzzleHints: () => {
    const puzzle = EXPANSION_PUZZLES[panel.reference];
    return hintsView({ id: puzzle.id, copy: puzzle.title, hints: puzzle.help }, puzzle.id);
  },
  map: () => ['北汐观测站', '观测站地图', `<div class="dialog-map">${mapMarkup()}</div>`],
  settings: () => ['观测站', '游戏设置', `<div class="settings-list">
    <div><span>环境声音</span>${button(state.sound ? '开启' : '关闭', 'sound', '', 'secondary')}</div>
    <div><span>场景热点</span>${button(state.markers ? '显示' : '隐藏', 'markers', '', 'secondary')}</div>
    <div><span>当前调查进度</span>${button('重新开始', 'panel', 'restart', 'secondary')}</div></div>`],
  restart: () => ['观测站', '重新开始调查？', paragraph('当前浏览器的调查进度、道具与线索会清空。') +
    actions(button('取消', 'panel', 'settings', 'secondary'), button('清空并重新开始', 'restart'))],
  lockedRoom: () => {
    const room = ROOMS[lockedRoomIndex];
    const gate = room?.unlock === 'complete' ? '先在灯塔顶层发出避礁信号。' :
      `先完成「${puzzleTitle(room?.unlock)}」，才能前往${room?.name || '此处'}。`;
    return ['观测站地图', '这条路还没打通', paragraph(lockedRoomIndex >= 4 ? gate : '先打开值夜室的木门，才能前往这一侧。')];
  },
  item: () => ['随身物品', ITEMS[selected][0], `<div class="item-portrait">${icon(ITEMS[selected][1])}</div>${paragraph(ITEMS[selected][2])}${actions(button('拿在手中', 'close'))}`],
  ending: () => ['第一章 · 暴风夜', '灯火穿过海雾',
    `<div class="ending-image"></div>${paragraph('航标慢慢转过白礁。雾中的红光停了片刻，向左转向。来电只剩短短一句：“这里是雾港渡船。看见灯了。”')}
    ${paragraph('你正要离开，检修灯忽然闪了两下。灯塔旋梯下还有一层机务间。静电背后，响起了另一艘船的呼号。')}
    ${actions(button('去机务间', 'room', '4'), button('继续巡查', 'close', '', 'secondary'))}`],
  dispatch: () => ['第三章 · 零号航道', '把航线发出去', paragraph('无论怎样决定，驳船都会先收到新的航线。港务署的抄送件里，可以附上三份压在档案库多年的报告。') +
    actions(button('救援并抄送案卷', 'send-dispatch', 'share'), button('仅发送救援报文', 'send-dispatch', 'keep', 'secondary'))],
  finale: () => ['第三章 · 调查结束', state.flags.sharedReports ? '海图上有了名字' : '留在灯下的抄件',
    `<div class="ending-image finale-image"></div>${paragraph('接应驳船沿新航迹穿过白礁。在第一道晨光里，学生们挨个走过跳板，最后一个回头向灯塔挥手。')}
    ${paragraph(state.flags.sharedReports ? '港务署收到三份卷宗，封存的航道重新画回母图。杜槐的名字和遇险记录一起印进了新版潮汐册。' : '你把卷宗抄件留在值班簿旁。下一班会知道，这条水道从来没有从海里消失。')}
    ${state.clues.includes('watch') ? paragraph('阿澜来取走了那只停在午夜的表，把“已归”两个字写进交班簿。') : ''}
    ${actions(button('继续巡查', 'close'), button('翻看调查手记', 'panel', 'journal', 'secondary'))}`],
};

function renderDialog() {
  if (!panel) return;
  const focused = dialog.contains(document.activeElement) ? document.activeElement : null;
  const focusAction = focused?.dataset.action;
  const focusValue = focused?.dataset.value;
  let tag;
  let title;
  let body;
  if (panel.type === 'site') {
    tag = panel.id === 'towerDoor' ? '藏雨温室' : ROOMS[state.room].name;
    const puzzle = EXPANSION_PUZZLES[panel.id];
    [title, body] = puzzle ? expansionView(puzzle) : SITE_VIEWS[panel.id]();
    const hasClue = Object.hasOwn(CLUES, siteClue(panel.id));
    body = depiction(panel.id) + body + (hasClue ? `<p class="clue-saved">${icon('check')} 已记入调查手记</p>` : '');
  } else {
    [tag, title, body] = PANEL_VIEWS[panel.id]();
  }
  $('dialog-tag').textContent = tag;
  $('dialog-title').textContent = title;
  $('dialog-body').innerHTML = body + (dialogMessage ? `<p class="dialog-feedback" role="status">${dialogMessage}</p>` : '');
  if (focusAction) {
    const match = [...dialog.querySelectorAll('[data-action]')].find(el => el.dataset.action === focusAction && el.dataset.value === focusValue);
    if (!focused.isConnected) (match || dialog.querySelector('[data-action="close"]')).focus({ preventScroll: true });
  }
}

function open(type, id, message = '', reference) {
  dialogMessage = message;
  panel = { type, id, reference };
  if (!dialog.open) trigger = document.activeElement;
  renderDialog();
  $('dialog-body').scrollTop = 0;
  if (!dialog.open) dialog.showModal();
}

function close(restoreFocus = true) {
  if (!dialog.open) return;
  dialog.close();
  panel = undefined;
  dialogMessage = '';
  if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true });
}

function feedback(message) {
  dialogMessage = message;
  renderDialog();
}

function commit(message) {
  save();
  refresh();
  sound.success();
  if (dialog.open) feedback(message);
  else notify(message);
}

function visit(index) {
  if (!ROOMS[index]) return;
  if (!canEnter(index)) {
    if (index === 1 && state.room === 0) inspectSite('door');
    else if (index === 3 && state.room === 2) inspectSite('towerDoor');
    else if (index === 3 && state.flags.workshopOpen) {
      close(false);
      state.room = 2;
      save();
      renderRoom();
      renderJournal();
      inspectSite('towerDoor');
    } else {
      lockedRoomIndex = index;
      open('panel', 'lockedRoom');
    }
    return;
  }
  close(false);
  if (state.room === index) return;
  state.room = index;
  save();
  renderRoom();
  renderJournal();
  notify(ROOMS[index].caption);
}

const USES = {
  door: { key: ['workshopOpen', '长柄钥匙转动，木门应声打开。', 1] },
  towerDoor: { towerKey: ['towerOpen', '塔门打开，风沿着旋梯向下涌来。', 3] },
  radio: { fixedFuse: ['radioFixed', '接通电台。静电里传来渡船的呼叫。'] },
  phonograph: {
    needle: ['needleSet', '唱针落回了针臂。'],
    cylinder: ['cylinderSet', '蜡筒套进了转轴。'],
  },
  water: { lens: ['lensWashed', '盐霜在雨水中散开，露出清亮的透镜。'] },
  beacon: { clearLens: ['lensSet', '透镜卡进凹槽，玻璃发出一声轻响。'] },
  console: { lever: ['leverSet', '发报手柄稳稳插入轴座。'] },
};

function useOn(site) {
  const use = USES[site]?.[selected];
  if (!use) return false;
  const [flag, message, destination] = use;
  state.flags[flag] = true;
  take(selected);
  if (site === 'water') give('clearLens');
  if (site === 'radio') note('radio');
  if (destination !== undefined) visit(destination);
  else open('site', site);
  commit(message);
  return true;
}

function inspectSite(site) {
  const puzzle = EXPANSION_PUZZLES[site];
  if (puzzle && tryExpansionItem(puzzle, selected)) return;
  if (useOn(site)) return;
  const clue = siteClue(site);
  if (Object.hasOwn(CLUES, clue)) note(clue);
  open('site', site);
}

function selectItem(item) {
  const recipe = RECIPES.find(entry => entry.parts.includes(selected) && entry.parts.includes(item) && selected !== item);
  if (selected === item) selected = undefined;
  else if (recipe) {
    for (const part of recipe.parts) take(part);
    give(recipe.item);
    selected = recipe.item;
    commit(`组合成功，获得「${ITEMS[recipe.item][0]}」。`);
    return;
  } else selected = item;
  renderInventory();
  const focusItem = $('inventory-belt').querySelector(`[data-value="${item}"]`);
  focusItem?.focus({ preventScroll: true });
}

function collect(item) {
  if (item !== 'wire' && item !== 'lens') return;
  state.flags[`${item}Taken`] = true;
  give(item);
  commit(`获得「${ITEMS[item][0]}」。`);
}

function turn(index) {
  const site = panel.id;
  const count = { box: 10, weights: roman.length, console: SIGNAL_SYMBOLS.length }[site];
  adjustments[site][index] = (adjustments[site][index] + 1) % count;
  feedback('');
}

function strike(index) {
  const site = panel.id;
  const pots = site === 'pots';
  const pattern = pots ? POT_ORDER : [0, 2, 1];
  if (pots) sound.tone(TONES[index], 0, 0.42, 'triangle');
  const sequence = adjustments[site];
  sequence.push(index);
  if (sequence.length < pattern.length) {
    feedback('');
    return;
  }
  adjustments[site] = [];
  if (!pattern.every((value, i) => sequence[i] === value)) {
    feedback(pots ? '陶盆的回音消失了。可以再试一次。' : '弹簧弹开，三枚扣子回到了原位。');
    return;
  }
  if (pots) {
    state.flags.potsOpen = true;
    give('towerKey');
    commit('最后一声落下，暗格弹开。获得「塔门钥匙」。');
  } else {
    state.flags.cabinetOpen = true;
    give('needle', 'cylinder');
    commit('三扣都扣紧了。获得「旧唱针」和「蜡筒录音」。');
  }
}

function submit(site) {
  const correct = { box: [3, 1, 7], weights: [1, 3, 0], console: [2, 1, 0] }[site];
  if (!correct.every((value, i) => adjustments[site][i] === value)) {
    feedback({ box: '锁舌没有松开。再核对一下三枚符号。', weights: '配重还没有平衡。读数可能需要调整。', console: '校验轮卡住了，三个符号的顺序可能不对。' }[site]);
    return;
  }
  if (site === 'box') {
    state.flags.boxOpen = true;
    give('key', 'fuse');
    commit('锁盒打开。获得「长柄铜钥匙」和「烧断的熔芯」。');
  } else if (site === 'weights') {
    state.flags.weightsOpen = true;
    give('lever');
    commit('配重稳定。获得「发报手柄」。');
  } else {
    const missing = [['lensSet', '航标透镜'], ['leverSet', '发报手柄'], ['radioFixed', '值夜室的电台中继']]
      .filter(([flag]) => !state.flags[flag]).map(([, name]) => name);
    if (missing.length) {
      feedback(`发报之前还需要接好${missing.join('、')}。`);
      return;
    }
    state.flags.complete = true;
    save();
    refresh();
    sound.success();
    open('panel', 'ending');
  }
}

function playRecord() {
  POT_ORDER.forEach((tone, index) => sound.tone(TONES[tone], index * 0.43, 0.36, 'triangle'));
  state.flags.recordRead = true;
  note('record');
  save();
  renderJournal();
  feedback('录音和音高顺序已记入手记。');
}

const ACTIONS = {
  sound() {
    state.sound = !state.sound;
    sound.setEnabled(state.sound);
    save();
    renderSound();
    if (panel?.id === 'settings') renderDialog();
  },
  markers() {
    state.markers = !state.markers;
    save();
    renderRoom();
    if (panel?.id === 'settings') renderDialog();
  },
  panel(id) { open('panel', id); },
  site: inspectSite,
  close() { close(); },
  room(value) { visit(Number(value)); },
  move(value) { visit(state.room + Number(value)); },
  item: selectItem,
  'inspect-item'() { if (selected) open('panel', 'item'); },
  deselect() { selected = undefined; renderInventory(); },
  collect,
  dial(value) { turn(Number(value)); },
  strike(value) { strike(Number(value)); },
  submit,
  'play-record': playRecord,
  'bell-tone'() { sound.tone(568, 0, 1.2, 'sine'); feedback('钟声穿过潮湿的玻璃。'); },
  'radio-tone'() { [560, 620, 560].forEach((frequency, index) => sound.tone(frequency, index * 0.19, 0.16, 'square', 0.16)); },
  'reveal-hint'(id) { hintLevel[id] = hintProgress(id) + 1; feedback(''); },
  restart() {
    const { sound: audioEnabled, markers } = state;
    state = { ...makeState(), sound: audioEnabled, markers };
    for (const values of Object.values(adjustments)) values.fill(0);
    for (const key of ['cabinet', 'pots']) adjustments[key] = [];
    puzzleInputs.clear();
    hintLevel = {};
    selected = undefined;
    close(false);
    save();
    refresh();
    notify('新的调查开始了。');
  },
};

document.addEventListener('click', event => {
  const control = event.target.closest('button[data-action]');
  if (!control) return;
  const { action, value } = control.dataset;
  if (action !== 'sound') sound.wake();
  if (!['sound', 'strike', 'bell-tone', 'radio-tone', 'play-record'].includes(action)) sound.tap();
  (ACTIONS[action] || EXPANSION_ACTIONS[action])?.(value);
});

dialog.addEventListener('input', event => {
  if (event.target.id !== 'clue-search') return;
  const query = event.target.value.trim().toLocaleLowerCase();
  let matches = 0;
  for (const entry of dialog.querySelectorAll('.clue')) {
    entry.hidden = !entry.textContent.toLocaleLowerCase().includes(query);
    if (!entry.hidden) matches++;
  }
  $('no-clues').hidden = matches > 0;
});

dialog.addEventListener('cancel', event => {
  event.preventDefault();
  close();
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) close();
  }
});

document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });
refresh();
save();

// Warm the art cache after the first room has been displayed.
window.addEventListener('load', () => {
  for (const room of ROOMS) {
    if (room === ROOMS[state.room]) continue;
    const image = new Image();
    image.src = `assets/${room.id}.jpg`;
  }
});
