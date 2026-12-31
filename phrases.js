/* Every line the voice coach can say. Used at build time to pre-record natural voice clips. */
window.hfPhrases = function () {
  const out = new Set(), add = t => out.add(t);
  const burstNames = ['Doorway press or towel pull', 'Doorway press', 'Towel pull'];
  for (const id of Object.keys(EX)) {
    const ex = EX[id];
    if (ex.type === 'weights' || ex.type === 'flow' || ex.type === 'move') add(`${ex.name}.`);
    else ex.levels.forEach(l => add(`${ex.name}. ${l.v}`));
    if (ex.type === 'flow') ex.steps.forEach(s => add(s.name));
    if (ex.type === 'move') { add(ex.name); add(`${ex.name}. Go!`); add(`Rest. Next: ${ex.name}.`); }
    if (ex.type === 'cardio') ex.levels.forEach(l => l.seg.forEach(([lbl, , mph, inc]) => add(`${lbl}. ${mph} miles per hour, ${inc} percent incline.`)));
  }
  for (let n = 2; n <= 6; n++) add(`Rest. Round ${n}.`);
  add('One minute left.');
  ['Left leg forward', 'Get in position', 'Switch: right leg forward', 'Get into the bottom of a push-up', ...burstNames].forEach(add);
  ['Left leg forward', 'Get back in position', ...burstNames].forEach(n => add(`Rest. ${n}.`));
  for (let t = 2; t <= 5; t++) for (let s = 2; s <= t; s++) add(`Rest. Set ${s} of ${t}.`);
  ['Hold. Stay low.', 'Hold. Push hard.', 'Halfway. Keep pushing.', 'Ten seconds.', 'Five. Fight!', 'Five. Finish strong.',
   'Push.', 'Go! All out!', 'Relax.', 'Hold!', 'Workout complete. Great work.', 'Saved.', 'Voice coach on.'].forEach(add);
  for (let i = 0; i <= 180; i++) add(`${i} seconds.`);
  return [...out];
};
window.hfVoiceKey = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
