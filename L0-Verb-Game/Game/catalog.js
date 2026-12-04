(function (root) {
  'use strict';
  const rows = [
    ['wake up', '动词短语', '醒来'], ['look', '动词', '看'], ['listen', '动词', '听'],
    ['sing', '动词', '唱歌'], ['play', '动词', '玩耍'], ['draw', '动词', '画画'],
    ['eat', '动词', '吃'], ['drink', '动词', '喝'], ['sleep', '动词', '睡觉'],
    ['wash', '动词', '洗'], ['sit', '动词', '坐'], ['stand', '动词', '站'],
    ['walk', '动词', '走路'], ['run', '动词', '跑'], ['jump', '动词', '跳'],
    ['fly', '动词', '飞'], ['go', '动词', '去'], ['come', '动词', '来'],
    ['stop', '动词', '停下'], ['find', '动词', '找到'], ['give', '动词', '给'],
    ['help', '动词', '帮助'], ['want', '动词', '想要'], ['like', '动词', '喜欢'],
    ['clean', '动词', '清洁、弄干净'], ['cut', '动词', '剪'], ['dig', '动词', '挖'],
    ['ride', '动词', '骑'], ['thank', '动词', '感谢'], ['kick', '动词', '踢'],
    ['can', '动词', '能，会'], ['welcome', '动词', '欢迎'], ['open', '动词', '打开'],
    ['see', '动词', '看见'], ['watch', '动词', '观看'], ['roll', '动词', '滚动'],
    ['hug', '动词', '拥抱'], ['kiss', '动词', '亲吻'], ['swim', '动词', '游泳'],
    ['close', '动词', '关上'], ['lose', '动词', '弄丢'], ['start', '动词', '开始、启动']
  ];
  const deferred = new Set(['want', 'like', 'can']);
  const VOCABULARY = rows.map(([word, partOfSpeech, meaning]) => {
    const id = word.replace(/ /g, '-');
    return Object.freeze({ id, word, meaning, partOfSpeech, status: deferred.has(word) ? 'deferred' : 'active', sceneId: id });
  });
  const ACTIVE_VERBS = VOCABULARY.filter(item => item.status === 'active');
  const conflictPairs = [
    ['look', 'see'], ['look', 'watch'], ['see', 'watch'], ['go', 'come'],
    ['find', 'see'], ['find', 'look'], ['wash', 'clean'], ['give', 'help'],
    ['welcome', 'come'], ['start', 'go'], ['play', 'kick'], ['play', 'roll'], ['play', 'ride'], ['sit', 'stand'], ['open', 'close'], ['sleep', 'wake-up']
  ];
  const CONFLICTS = Object.fromEntries(ACTIVE_VERBS.map(({ id }) => [id, []]));
  for (const [a, b] of conflictPairs) {
    CONFLICTS[a].push(b);
    CONFLICTS[b].push(a);
  }
  function hash(text) {
    let value = 2166136261;
    for (let i = 0; i < text.length; i++) value = Math.imul(value ^ text.charCodeAt(i), 16777619);
    return value >>> 0;
  }
  function shuffle(values, seed) {
    const result = values.slice();
    let state = seed >>> 0;
    for (let i = result.length - 1; i > 0; i--) {
      state = (state + 0x6d2b79f5) >>> 0;
      let x = state;
      x = Math.imul(x ^ x >>> 15, x | 1);
      x ^= x + Math.imul(x ^ x >>> 7, x | 61);
      const j = Math.floor(((x ^ x >>> 14) >>> 0) / 4294967296 * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function getOrder(seed) {
    return shuffle(ACTIVE_VERBS.map(item => item.id), hash(`${seed}:order`));
  }
  function getOptions(seed, id) {
    if (!CONFLICTS[id]) return [];
    const result = [id];
    for (const candidate of shuffle(ACTIVE_VERBS.map(item => item.id), hash(`${seed}:${id}:options`))) {
      if (!result.includes(candidate) && result.every(other => !CONFLICTS[other].includes(candidate))) result.push(candidate);
      if (result.length === 4) break;
    }
    return shuffle(result, hash(`${seed}:${id}:placement`));
  }
  const VERB_GROUPS = {
    daily: ['wake-up', 'sleep', 'eat', 'drink', 'wash', 'sit', 'stand', 'listen', 'watch'],
    move: ['walk', 'run', 'jump', 'fly', 'go', 'come', 'stop', 'ride', 'kick', 'roll', 'swim', 'play'],
    hands: ['look', 'see', 'sing', 'draw', 'find', 'clean', 'cut', 'dig', 'open', 'close', 'lose', 'start'],
    social: ['give', 'help', 'thank', 'welcome', 'hug', 'kiss']
  };
  const GROUP_LABELS = { daily: '日常起居', move: '运动位移', hands: '手部操作', social: '社交互动' };
  const groupOf = {};
  for (const [g, list] of Object.entries(VERB_GROUPS)) for (const id of list) groupOf[id] = g;
  function getDistinctOptions(seed, id, count = 4) {
    if (!CONFLICTS[id]) return [];
    count = Math.max(2, Math.min(5, count));
    const result = [id];
    const usedGroups = new Set([groupOf[id]]);
    const candidates = shuffle(ACTIVE_VERBS.map(v => v.id), hash(`${seed}:${id}:${count}:dist`));
    const ok = c => !result.includes(c) && result.every(other => !CONFLICTS[other].includes(c));
    for (const c of candidates) {
      if (result.length >= count) break;
      if (ok(c) && !usedGroups.has(groupOf[c])) { result.push(c); usedGroups.add(groupOf[c]); }
    }
    if (result.length < count) {
      for (const c of candidates) {
        if (result.length >= count) break;
        if (ok(c) && groupOf[c] !== groupOf[id]) result.push(c);
      }
    }
    if (result.length < count) {
      for (const c of candidates) {
        if (result.length >= count) break;
        if (ok(c)) result.push(c);
      }
    }
    return shuffle(result, hash(`${seed}:${id}:${count}:place`));
  }
  const api = { VOCABULARY, ACTIVE_VERBS, CONFLICTS, getOrder, getOptions, VERB_GROUPS, GROUP_LABELS, getDistinctOptions };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root.L0VerbGame = root.L0VerbGame || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
