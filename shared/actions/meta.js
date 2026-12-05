(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('../motion/rig.js') : root.ActionRepo.rig;
  const kp = isNode ? require('./keyframes.js') : root.ActionRepo.keyposes;
  const propsKit = isNode ? require('../kits/props.js') : root.ActionRepo.props;
  const ACTION_PACK_VERSION = kp.ACTION_PACK_VERSION || '1.0.0';
  const sorted = set => Array.from(set).sort();
  function viewOf(yaw) {
    const a = Math.abs(rig.normalizeYaw(yaw || 0));
    if (a <= 30) return 'front';
    if (a <= 120) return 'side';
    return 'back';
  }
  function anchorName(spec, out) {
    if (!spec) return;
    if (typeof spec === 'string') out.add(spec);
    else if (typeof spec === 'object' && spec.joint) out.add(spec.joint);
  }
  function deriveMeta(id, v) {
    const views = new Set(), contacts = new Set(), cues = new Set(), fx = new Set(), anchors = new Set();
    let hasFriend = false;
    for (const key of v.keys || []) {
      const pose = key.pose || {};
      views.add(viewOf(pose.yaw));
      const targets = pose.targets || {};
      for (const name of ['leftFoot', 'rightFoot']) {
        if (Object.prototype.hasOwnProperty.call(targets, name)) contacts.add('footPin');
        if (Object.prototype.hasOwnProperty.call(targets, name)) anchors.add(name);
      }
      for (const name of ['leftHand', 'rightHand']) {
        if (Object.prototype.hasOwnProperty.call(targets, name)) contacts.add('handTarget');
        if (Object.prototype.hasOwnProperty.call(targets, name)) anchors.add(name);
      }
      if (pose.ground) contacts.add('ground');
      else {
        try {
          const sk = rig.skeleton(pose);
          const shoe = rig.BASE.shoe * (pose.scale || 1);
          if (Math.abs((Math.max(sk.leftFoot.y, sk.rightFoot.y) + shoe) - rig.GROUND) <= 8) contacts.add('ground');
        } catch (_) {}
      }
      for (const cue of Object.keys(key.props || {})) cues.add(cue);
      for (const f of key.fx || []) if (f && f.type) fx.add(f.type);
      if (key.friend) hasFriend = true;
    }
    const rules0 = propsKit.STAGING_CUES[id];
    const stagingBase = v.keys && v.keys[0] ? v.keys[0].props || {} : {};
    for (const rule of Array.isArray(rules0) ? rules0 : rules0 ? [rules0] : []) {
      for (const key of ['from', 'to']) {
        let spec = rule[key];
        if (typeof spec === 'function') {
          try { spec = spec(stagingBase); } catch (_) { spec = null; }
        }
        if (typeof spec === 'string' || (spec && typeof spec === 'object')) anchorName(spec, anchors);
      }
    }
    return {
      id,
      rev: 1,
      ...(v.loop ? { loop: true, loopOf: v.loopOf } : {}),
      requires: {
        views: sorted(views),
        contacts: sorted(contacts),
        cues: sorted(cues),
        fx: sorted(fx),
        anchors: sorted(anchors),
        hasFriend,
        climaxKey: v.success
      }
    };
  }
  const ACTION_META = Object.fromEntries(Object.entries(kp.KEYFRAMES).map(([id, v]) => [id, deriveMeta(id, v)]));
  function validPoseStructure(pose) {
    return !!(pose && Number.isFinite(pose.x) && Number.isFinite(pose.y) && Number.isFinite(pose.scale) &&
      pose.arms && pose.arms.left && pose.arms.right && pose.legs && pose.legs.left && pose.legs.right &&
      pose.head && pose.face && pose.targets && pose.layer);
  }
  function hasSupport(list, value) {
    return list === '*' || (Array.isArray(list) && list.indexOf(value) !== -1);
  }
  function kitHasAction(kit, id) {
    if (!kit) return true;
    if (typeof kit.get === 'function') return !!kit.get(id);
    if (kit.renderers) return !!kit.renderers[id];
    return true;
  }
  function registryHas(registry, type) {
    if (!registry) return true;
    if (typeof registry.get === 'function') return !!registry.get(type);
    return !!registry[type];
  }
  function negotiateCompatibility(actionId, adapterProfile, opts) {
    const options = opts || {};
    const profile = adapterProfile || {};
    const supports = profile.supports || {};
    const meta = ACTION_META[actionId];
    const action = kp.KEYFRAMES[actionId];
    const reasons = [];
    if (!meta || !action) reasons.push('unknown action');
    else {
      if (!Array.isArray(action.keys) || action.keys.length < 2) reasons.push('keys missing');
      if (!Number.isInteger(action.success) || action.success < 0 || action.success >= action.keys.length) reasons.push('invalid climax key');
      for (const key of action.keys || []) if (!validPoseStructure(key.pose)) reasons.push(`invalid pose in ${key.id}`);
    }
    const l1 = { ok: reasons.length === 0, reasons };
    const requires = meta ? meta.requires : { views: [], cues: [], fx: [], anchors: [] };
    const cueSupported = cue => hasSupport(supports.cues, cue);
    const propKit = options.propKit || profile.propKit;
    const actionRendererMissing = propKit && !kitHasAction(propKit, actionId);
    const degradedCues = sorted(new Set((requires.cues || []).filter(cue => !cueSupported(cue) || actionRendererMissing)));
    const fxRegistry = options.fxRegistry || profile.fxRegistry;
    const fxDeclared = supports.fx !== undefined;
    const degradedFx = sorted(new Set((requires.fx || []).filter(type => (fxDeclared && !hasSupport(supports.fx, type)) || !registryHas(fxRegistry, type))));
    const l2 = {
      ok: !(options.strictCues && (degradedCues.length || degradedFx.length)),
      degradedCues,
      degradedFx
    };
    const missingViews = (requires.views || []).filter(view => !hasSupport(supports.views, view));
    const missingAnchors = (requires.anchors || []).filter(anchor => !hasSupport(supports.anchors, anchor));
    const l3 = { ok: missingViews.length === 0 && missingAnchors.length === 0, missingViews, missingAnchors };
    const level = !l1.ok ? 'incompatible' : !l2.ok ? 'L1' : !l3.ok ? 'L2' : 'L3';
    return { level, l1, l2, l3 };
  }
  function parseVersion(v) {
    const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v || '');
    return m ? m.slice(1).map(Number) : null;
  }
  function cmpVersion(a, b) {
    for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
    return 0;
  }
  function checkPackVersion(requiredRange, packVersion = ACTION_PACK_VERSION) {
    const current = parseVersion(packVersion);
    let ok = !!current;
    const range = String(requiredRange || '').trim();
    if (!range) ok = ok && false;
    else if (range.startsWith('^')) {
      const base = parseVersion(range.slice(1));
      ok = ok && !!base && current[0] === base[0] && cmpVersion(current, base) >= 0;
    } else {
      const parts = range.split(/\s+/).filter(Boolean);
      ok = ok && parts.length > 0;
      for (const part of parts) {
        const m = /^(>=|<=|>|<|=)?(\d+\.\d+\.\d+)$/.exec(part);
        if (!m) { ok = false; break; }
        const c = cmpVersion(current, parseVersion(m[2]));
        const op = m[1] || '=';
        if (op === '>=' && c < 0) ok = false;
        if (op === '<=' && c > 0) ok = false;
        if (op === '>' && c <= 0) ok = false;
        if (op === '<' && c >= 0) ok = false;
        if (op === '=' && c !== 0) ok = false;
      }
    }
    return { ok, current: packVersion, required: requiredRange };
  }
  const api = { ACTION_PACK_VERSION, ACTION_META, negotiateCompatibility, checkPackVersion };
  if (isNode) module.exports = api;
  else {
    root.ActionRepo = root.ActionRepo || {};
    root.ActionRepo.meta = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
