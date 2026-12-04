(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const TV_WATCH_X = {
    'wake-up': 805, sleep: 790, watch: 605, sit: 370, stand: 370,
    wash: 390, play: 385, ride: 275, roll: 405, swim: 400,
    dig: 365, clean: 395, kick: 430, start: 430,
    open: 460, close: 460, welcome: 775,
    give: 430, help: 430, thank: 430, hug: 430, go: 500, come: 460,
    walk: 480, run: 480, jump: 480
  };
  function mergedOverrides(base, overrides) {
    return overrides ? { ...base, ...overrides } : base;
  }
  function tvWatchX(id, overrides) {
    const table = mergedOverrides(TV_WATCH_X, overrides);
    return id in table ? table[id] : 430;
  }
  const STARTS_AT_K0_RULES = {
    'wake-up': '*',
    sit: ['manga'],
    stand: ['manga']
  };
  function startsAtK0(mode, id, overrides) {
    const rules = mergedOverrides(STARTS_AT_K0_RULES, overrides);
    const rule = rules[id];
    if (rule === true || rule === '*') return true;
    if (Array.isArray(rule)) return rule.indexOf(mode) !== -1;
    if (typeof rule === 'string') return rule === mode;
    if (typeof rule === 'function') return Boolean(rule(mode, id));
    return false;
  }
  const MANGA_STAGE_RULES = {
    'wake-up': { wait: 'sleep-k0', chair: null, hideDoor: false, directorChair: false },
    sit: { wait: 'k0', chair: null, hideDoor: false, directorChair: true },
    stand: { wait: 'k0', chair: null, hideDoor: false, directorChair: true },
    come: { wait: 'chair', chair: { x: 848, y: 560, scale: 0.5, yaw: -38 }, hideDoor: true, directorChair: false },
    go: cx => ({ wait: 'chair', chair: { x: cx, y: 678, scale: 1, yaw: 38 }, hideDoor: false, directorChair: false }),
    default: cx => ({ wait: 'chair', chair: { x: cx - 455, y: 678, scale: 1, yaw: 38 }, hideDoor: false, directorChair: false })
  };
  function cloneStageSpec(spec) {
    return { ...spec, chair: spec.chair ? { ...spec.chair } : null };
  }
  function mangaStageSpec(id, cx, overrides) {
    const rules = mergedOverrides(MANGA_STAGE_RULES, overrides);
    const rule = rules[id] || rules.default;
    const spec = typeof rule === 'function' ? rule(cx, id) : rule;
    return cloneStageSpec(spec);
  }
  const ADAPTER_PROFILES = {
    default: { supports: { views: ['front', 'side', 'back'], cues: '*', anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'], allowsFlip: true, usesSnap: false } },
    tv: { supports: { views: ['front', 'side', 'back'], cues: '*', anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'], allowsFlip: true, usesSnap: true } },
    dream: { supports: { views: ['front', 'side', 'back'], cues: '*', anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'], allowsFlip: true, usesSnap: true } },
    stage: { supports: { views: ['front', 'side', 'back'], cues: '*', anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'], allowsFlip: true, usesSnap: true } },
    manga: { supports: { views: ['front', 'side', 'back'], cues: '*', anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'], allowsFlip: true, usesSnap: true } },
    shadow: { supports: { views: ['front', 'side', 'back'], cues: '*', anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'], allowsFlip: true, usesSnap: true } },
    mirror: { supports: { views: ['front', 'side', 'back'], cues: '*', anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'], allowsFlip: true, usesSnap: true } },
    robot: { supports: { views: ['front', 'side', 'back'], cues: '*', anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'], allowsFlip: true, usesSnap: true } },
    dojo: { supports: { views: ['front', 'side', 'back'], cues: '*', anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'], allowsFlip: true, usesSnap: true } },
    fever: { supports: { views: ['front', 'side', 'back'], cues: '*', anchors: ['rightHand', 'leftHand', 'handsMid', 'head', 'shoulder', 'hip', 'leftFoot', 'rightFoot', 'ground'], allowsFlip: false, usesSnap: true } }
  };
  const api = { TV_WATCH_X, tvWatchX, STARTS_AT_K0_RULES, startsAtK0, MANGA_STAGE_RULES, mangaStageSpec, ADAPTER_PROFILES };
  if (isNode) module.exports = api;
  else {
    root.ActionRepo = root.ActionRepo || {};
    root.ActionRepo.profiles = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
