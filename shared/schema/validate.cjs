#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const rig = require('../motion/rig.js');
const kp = require('../actions/keyframes.js');
const sample = require('../motion/sample.js');
const meta = require('../actions/meta.js');
const profiles = require('../adapters/profiles.js');

function finiteNumbers(value, label, errors) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) errors.push(`${label} is not finite`);
    return;
  }
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) finiteNumbers(child, `${label}.${key}`, errors);
}
function angleOf(from, to) {
  return Math.atan2(to.x - from.x, to.y - from.y) * 180 / Math.PI;
}
function relAngle(start, mid, end) {
  return rig.normalizeYaw(angleOf(mid, end) - angleOf(start, mid));
}
function checkSkeleton(pose, label, errors) {
  let sk;
  try { sk = rig.skeleton(pose); } catch (err) { errors.push(`${label}: skeleton throws ${err.message}`); return; }
  for (const [i, bone] of sk.bones.entries()) {
    const actual = Math.hypot(bone.to.x - bone.from.x, bone.to.y - bone.from.y);
    const expected = bone.base * bone.scale * pose.scale;
    if (Math.abs(actual - expected) > 0.25) errors.push(`${label}: bone ${i} length ${actual.toFixed(3)} != ${expected.toFixed(3)}`);
  }
  const sigma = Math.abs(Math.sin(pose.yaw * Math.PI / 180)) >= 0.3 ? Math.sign(Math.sin(pose.yaw * Math.PI / 180)) : 0;
  if (sigma) {
    for (const side of ['left', 'right']) {
      const shoulder = sk[`${side}Shoulder`], elbow = sk[`${side}Elbow`], hand = sk[`${side}Hand`];
      const elbowRel = relAngle(shoulder, elbow, hand);
      const ev = sigma * elbowRel;
      if (ev < -0.75 || ev > 165.75) errors.push(`${label}: ${side} elbow reverse/over-bent (${elbowRel.toFixed(2)})`);
      const hip = sk[`${side}Hip`], knee = sk[`${side}Knee`], foot = sk[`${side}Foot`];
      const kneeRel = relAngle(hip, knee, foot);
      const kv = sigma * kneeRel;
      if (kv < -165.75 || kv > 0.75) errors.push(`${label}: ${side} knee reverse/over-bent (${kneeRel.toFixed(2)})`);
    }
  }
}
function adapterEntries(opts) {
  if (opts && Array.isArray(opts.adapters)) return opts.adapters.map(a => [a.name || a.id || 'custom', a]);
  if (opts && opts.adapters && typeof opts.adapters === 'object') return Object.entries(opts.adapters);
  return Object.entries(profiles.ADAPTER_PROFILES);
}
function validateRepo(opts = {}) {
  const errors = [];
  const warnings = [];
  const checks = {};
  const schemaPath = path.join(__dirname, 'action.schema.json');
  try { JSON.parse(fs.readFileSync(schemaPath, 'utf8')); } catch (err) { errors.push(`schema unreadable: ${err.message}`); }

  const structureErrors = [];
  if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(kp.ACTION_PACK_VERSION || '')) structureErrors.push(`invalid pack version ${kp.ACTION_PACK_VERSION}`);
  const ids = Object.keys(kp.KEYFRAMES).sort();
  for (const id of ids) {
    const action = kp.KEYFRAMES[id];
    if (!action.cloud || !['x', 'y', 'w', 'h'].every(k => Number.isFinite(action.cloud[k]))) structureErrors.push(`${id}: invalid cloud`);
    if (!Number.isInteger(action.prepare) || action.prepare < 0) structureErrors.push(`${id}: invalid prepare`);
    if (!Number.isInteger(action.success) || action.success < 0 || action.success >= action.keys.length) structureErrors.push(`${id}: invalid success`);
    if (!Array.isArray(action.keys) || action.keys.length < 2) structureErrors.push(`${id}: keys missing`);
    let last = -1;
    for (const key of action.keys || []) {
      if (!Number.isFinite(key.t) || key.t < 0 || key.t > 1) structureErrors.push(`${id}.${key.id}: key t out of range`);
      if (!(key.t > last)) structureErrors.push(`${id}.${key.id}: key t not strictly increasing`);
      last = key.t;
      finiteNumbers(key.pose, `${id}.${key.id}.pose`, structureErrors);
      if (key.friend) finiteNumbers(key.friend, `${id}.${key.id}.friend`, structureErrors);
    }
    if (action.loop === true) {
      if (!Array.isArray(action.keys) || action.keys.length === 0 || action.keys[0].t !== 0 || action.keys[action.keys.length - 1].t !== 1) structureErrors.push(`${id}: loop keys must span exactly t=0 to t=1`);
      if (!action.loopOf || !kp.KEYFRAMES[action.loopOf] || kp.KEYFRAMES[action.loopOf].loop) structureErrors.push(`${id}: invalid loopOf ${action.loopOf}`);
      try {
        const first = rig.skeleton(action.keys[0].pose);
        const last = rig.skeleton(action.keys[action.keys.length - 1].pose);
        for (const joint of ['head', 'shoulder', 'hip', 'leftHand', 'rightHand', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftFoot', 'rightFoot']) {
          const distance = Math.hypot(first[joint].x - last[joint].x, first[joint].y - last[joint].y);
          if (distance > 0.1) structureErrors.push(`${id}: loop seam ${joint} differs by ${distance.toFixed(3)}px`);
        }
      } catch (err) { structureErrors.push(`${id}: loop seam skeleton throws ${err.message}`); }
    }
    if (!meta.ACTION_META[id]) structureErrors.push(`${id}: missing ACTION_META`);
    else if (meta.ACTION_META[id].requires.climaxKey !== action.success) structureErrors.push(`${id}: ACTION_META climax mismatch`);
  }
  for (const id of Object.keys(meta.ACTION_META)) if (!kp.KEYFRAMES[id]) structureErrors.push(`ACTION_META has unknown action ${id}`);
  errors.push(...structureErrors);
  checks.structure = { ok: structureErrors.length === 0, errors: structureErrors };

  const matrixErrors = [];
  const entries = adapterEntries(opts);
  let l3Count = 0, total = 0;
  const matrix = {};
  for (const id of ids) {
    matrix[id] = {};
    for (const [name, profile] of entries) {
      total++;
      const report = meta.negotiateCompatibility(id, profile, opts);
      matrix[id][name] = report;
      if (!report.l1.ok) matrixErrors.push(`${id}/${name}: L1 ${report.l1.reasons.join('; ')}`);
      if (!report.l2.ok) matrixErrors.push(`${id}/${name}: L2 degraded cues/fx in strict mode`);
      if (report.level === 'L3') l3Count++;
      else if ((opts.requireL3 !== false) && report.l1.ok) matrixErrors.push(`${id}/${name}: only ${report.level}, missing views ${report.l3.missingViews.join('|') || '-'}, anchors ${report.l3.missingAnchors.join('|') || '-'}`);
      if (report.l2.degradedCues.length || report.l2.degradedFx.length) warnings.push(`${id}/${name}: degraded cues ${report.l2.degradedCues.join('|') || '-'} fx ${report.l2.degradedFx.join('|') || '-'}`);
    }
  }
  errors.push(...matrixErrors);
  checks.capability = { ok: matrixErrors.length === 0, errors: matrixErrors, adapters: entries.length, l3Count, total, matrix };

  const bioErrors = [];
  for (const id of ids) {
    for (const key of kp.KEYFRAMES[id].keys) {
      const p = key.pose;
      if (!(p.scale >= rig.SCALE_RANGE[0] && p.scale <= rig.SCALE_RANGE[1])) bioErrors.push(`${id}.${key.id}: scale ${p.scale} outside ${rig.SCALE_RANGE}`);
      checkSkeleton(p, `${id}.${key.id}`, bioErrors);
      if (key.friend) {
        if (!(key.friend.scale >= rig.SCALE_RANGE[0] && key.friend.scale <= rig.SCALE_RANGE[1])) bioErrors.push(`${id}.${key.id}.friend: scale outside range`);
        checkSkeleton(key.friend, `${id}.${key.id}.friend`, bioErrors);
      }
    }
  }
  errors.push(...bioErrors);
  checks.biomechanics = { ok: bioErrors.length === 0, errors: bioErrors };

  const samplingErrors = [];
  const steps = opts.samples || 21;
  for (const id of ids) {
    for (let i = 0; i < steps; i++) {
      const t = steps === 1 ? 0 : i / (steps - 1);
      try {
        finiteNumbers(sample.sampleAction(id, t), `${id}.sampleAction(${t})`, samplingErrors);
      } catch (err) { samplingErrors.push(`${id}.sampleAction(${t}): ${err.message}`); }
      try {
        finiteNumbers(sample.sampleSnappyHero(id, t), `${id}.sampleSnappyHero(${t})`, samplingErrors);
      } catch (err) { samplingErrors.push(`${id}.sampleSnappyHero(${t}): ${err.message}`); }
    }
  }
  errors.push(...samplingErrors);
  checks.sampling = { ok: samplingErrors.length === 0, errors: samplingErrors, steps };

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    actions: ids.length,
    adapters: entries.length,
    l3Coverage: total ? l3Count / total : 0,
    checks
  };
}
function formatReport(result) {
  const lines = [];
  lines.push(`Action repository validation`);
  lines.push(`actions: ${result.actions}`);
  lines.push(`adapters: ${result.adapters}`);
  lines.push(`L3 coverage: ${Math.round(result.l3Coverage * 100)}%`);
  for (const [name, check] of Object.entries(result.checks)) lines.push(`${name}: ${check.ok ? 'PASS' : 'FAIL'}${check.errors.length ? ` (${check.errors.length} errors)` : ''}`);
  if (result.warnings.length) lines.push(`warnings: ${result.warnings.length}`);
  for (const err of result.errors.slice(0, 30)) lines.push(`ERROR ${err}`);
  if (result.errors.length > 30) lines.push(`ERROR ... ${result.errors.length - 30} more`);
  lines.push(`overall: ${result.ok ? 'PASS' : 'FAIL'}`);
  return lines.join('\n');
}
if (require.main === module) {
  const result = validateRepo();
  console.log(formatReport(result));
  process.exit(result.ok ? 0 : 1);
}
module.exports = { validateRepo, formatReport };
