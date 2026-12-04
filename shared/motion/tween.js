(function (root) {
  'use strict';
  const easing = {
    linear: t => t,
    easeIn: t => t * t,
    easeOut: t => 1 - (1 - t) * (1 - t),
    easeInOut: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
  };
  function tween(key, from, to, duration, ease = 'linear') {
    return { type: 'tween', key, from, to, duration, ease };
  }
  function sequence(...children) {
    return { type: 'sequence', children, duration: children.reduce((sum, child) => sum + child.duration, 0) };
  }
  function parallel(...children) {
    return { type: 'parallel', children, duration: Math.max(0, ...children.map(child => child.duration)) };
  }
  function loop(child, count = Infinity, yoyo = false) {
    return { type: 'loop', child, count, yoyo, duration: child.duration * count };
  }
  function sampleTimeline(timeline, time) {
    const result = {};
    function visit(node, elapsed) {
      const t = Math.max(0, Math.min(node.duration, elapsed));
      if (node.type === 'tween') {
        const progress = node.duration ? t / node.duration : 1;
        result[node.key] = node.from + (node.to - node.from) * (easing[node.ease] || easing.linear)(progress);
      } else if (node.type === 'sequence') {
        let remaining = t;
        for (const child of node.children) {
          if (remaining < 0) break;
          visit(child, remaining);
          remaining -= child.duration;
        }
      } else if (node.type === 'parallel') {
        for (const child of node.children) visit(child, t);
      } else if (node.type === 'loop' && node.child.duration > 0 && node.count > 0) {
        const final = Number.isFinite(node.duration) && t >= node.duration;
        const iteration = final ? node.count - 1 : Math.floor(t / node.child.duration);
        let local = final ? node.child.duration : t % node.child.duration;
        if (node.yoyo && iteration % 2 === 1) local = node.child.duration - local;
        visit(node.child, local);
      }
    }
    visit(timeline, time);
    return result;
  }
  function createClock(requestFrame, cancelFrame, now) {
    let frame = null, current = null, started = 0, elapsed = 0, paused = false;
    const clockNow = now || (() => performance.now());
    function schedule() {
      if (frame === null && current && !paused) frame = requestFrame(tick);
    }
    function tick(timestamp) {
      frame = null;
      if (!current || paused) return;
      elapsed = Math.max(0, timestamp - started);
      const active = current;
      active.update(sampleTimeline(active.timeline, elapsed), elapsed);
      if (current !== active) return;
      if (elapsed >= active.timeline.duration) {
        current = null;
        if (active.complete) active.complete();
      } else schedule();
    }
    function cancel() {
      if (frame !== null) cancelFrame(frame);
      frame = null;
      current = null;
      paused = false;
      elapsed = 0;
    }
    function play(timeline, update, complete) {
      cancel();
      current = { timeline, update, complete };
      started = clockNow();
      update(sampleTimeline(timeline, 0), 0);
      schedule();
    }
    function pause() {
      if (!current || paused) return;
      elapsed = Math.max(0, clockNow() - started);
      paused = true;
      if (frame !== null) cancelFrame(frame);
      frame = null;
    }
    function resume() {
      if (!current || !paused) return;
      paused = false;
      started = clockNow() - elapsed;
      schedule();
    }
    function seek(time) {
      if (!current) return;
      elapsed = Math.max(0, Math.min(current.timeline.duration, time));
      started = clockNow() - elapsed;
      current.update(sampleTimeline(current.timeline, elapsed), elapsed);
    }
    return { play, pause, resume, cancel, seek };
  }
  const api = { tween, sequence, parallel, loop, sampleTimeline, createClock, easing };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    const repo = root.ActionRepo = root.ActionRepo || {};
    Object.assign(repo, api);
    repo.tween = Object.assign(tween, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
