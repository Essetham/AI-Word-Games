'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {ROUNDS, STAGES, getStageOptions, getOptionLabel, createGameState, chooseAnswer, advanceGame, validateSavedState, renderAnimalSvg} = require('../game.js');

const categories = [
  ROUNDS.map(round => round[0]),
  ['棕色','奶白色','橘色','浅棕色','黑白色','粉色','灰色','黄色','绿色','金黄色','蓝色','紫色'],
  [...new Set(ROUNDS.map(round => round[2]))],
  [...new Set(ROUNDS.map(round => round[3]))]
];
const copy = value => JSON.parse(JSON.stringify(value));

test('every option has its exact unique English display label', () => {
  const labels = {
    '熊':'Bear', '兔子':'Rabbit', '猫咪':'Cat', '小狗':'Dog', '狐狸':'Fox', '熊猫':'Panda', '小猪':'Pig', '老虎':'Tiger', '绵羊':'Sheep', '大象':'Elephant',
    '鸭子':'Duck', '小鸡':'Chick', '企鹅':'Penguin', '青蛙':'Frog', '考拉':'Koala', '猴子':'Monkey', '松鼠':'Squirrel', '小鹿':'Deer', '狮子':'Lion', '浣熊':'Raccoon',
    '棕色':'Brown', '奶白色':'Cream', '橘色':'Orange', '浅棕色':'Light brown', '黑白色':'Black and white', '粉色':'Pink', '灰色':'Gray', '黄色':'Yellow', '绿色':'Green', '金黄色':'Golden yellow', '蓝色':'Blue', '紫色':'Purple',
    '跳舞':'Dancing', '浇花':'Watering flowers', '看书':'Reading', '画画':'Painting', '弹吉他':'Playing guitar', '吃竹子':'Eating bamboo', '吹泡泡':'Blowing bubbles', '打鼓':'Drumming', '睡觉':'Sleeping',
    '喷水':'Spraying water', '撑伞':'Holding an umbrella', '滑冰':'Ice skating', '唱歌':'Singing', '抱星星':'Hugging a star', '吃香蕉':'Eating a banana', '捧松果':'Holding a pine cone', '放风筝':'Flying a kite',
    '紧张':'Nervous', '开心':'Happy', '好奇':'Curious', '得意':'Proud', '害羞':'Shy', '满足':'Content', '惊讶':'Surprised', '兴奋':'Excited', '困倦':'Sleepy', '委屈':'Upset'
  };
  assert.deepEqual(new Set(categories.flat()), new Set(Object.keys(labels)));
  for (const [option, expected] of Object.entries(labels)) {
    const label = getOptionLabel(option);
    assert.equal(label, expected);
    assert.match(label, /^[A-Za-z]+(?: [A-Za-z]+)*$/);
    assert.notEqual(label, option);
  }
  ROUNDS.forEach((_, roundIndex) => STAGES.forEach((_, stageIndex) => {
    const displayed = getStageOptions(roundIndex, stageIndex).map(getOptionLabel);
    assert.equal(new Set(displayed).size, 4);
  }));
  assert.equal(getOptionLabel('未知选项'), '未知选项');
});

test('20 rounds and four stages have unique same-category options and unambiguous colors', () => {
  assert.equal(ROUNDS.length, 20);
  assert.equal(STAGES.length, 4);
  const positions = new Set();
  ROUNDS.forEach((round, r) => STAGES.forEach((_, s) => {
    const options = getStageOptions(r, s);
    assert.equal(options.length, 4);
    assert.equal(new Set(options).size, 4);
    assert.equal(options.filter(option => option === round[s]).length, 1);
    assert.ok(options.every(option => categories[s].includes(option)));
    positions.add(options.indexOf(round[s]));
    if (s === 1 && round[s] === '浅棕色') assert.ok(!options.includes('棕色'));
    if (s === 1 && round[s] === '金黄色') assert.ok(!options.includes('黄色') && !options.includes('橘色'));
  }));
  assert.equal(positions.size, 4);
  assert.deepEqual(getStageOptions(-1, 0), []);
  assert.deepEqual(getStageOptions(0, 4), []);
});

test('wrong attempts remain retryable, only first-try correct scores, and advance requires a correct answer', () => {
  let state = createGameState();
  assert.strictEqual(advanceGame(state), state);
  assert.strictEqual(chooseAnswer(state, '不属于选项'), state);
  const options = getStageOptions(0, 0);
  const wrong = options.filter(option => option !== ROUNDS[0][0]);
  state = chooseAnswer(state, wrong[0]);
  assert.equal(state.score, 0);
  assert.equal(state.answers.length, 1);
  assert.strictEqual(chooseAnswer(state, wrong[0]), state);
  assert.strictEqual(advanceGame(state), state);
  state = chooseAnswer(state, wrong[1]);
  assert.equal(state.answers.length, 2);
  assert.strictEqual(advanceGame(state), state);
  state = chooseAnswer(state, ROUNDS[0][0]);
  assert.equal(state.score, 0);
  assert.strictEqual(chooseAnswer(state, wrong[2]), state);
  assert.strictEqual(chooseAnswer(state, ROUNDS[0][0]), state);
  state = advanceGame(state);
  assert.equal(state.stageIndex, 1);
  state = chooseAnswer(state, ROUNDS[0][1]);
  assert.equal(state.score, 1);
  assert.strictEqual(chooseAnswer(state, ROUNDS[0][1]), state);
  state = advanceGame(state);
  state = advanceGame(chooseAnswer(state, ROUNDS[0][2]));
  state = advanceGame(chooseAnswer(state, ROUNDS[0][3]));
  assert.equal(state.roundIndex, 1);
  assert.equal(state.stageIndex, 0);
});

test('all 80 first-try correct answers finish only on final advance', () => {
  let state = createGameState();
  for (let r = 0; r < 20; r++) for (let s = 0; s < 4; s++) {
    assert.equal(state.roundIndex, r);
    assert.equal(state.stageIndex, s);
    state = chooseAnswer(state, ROUNDS[r][s]);
    assert.equal(state.finished, false);
    state = advanceGame(state);
  }
  assert.equal(state.score, 80);
  assert.equal(state.answers.length, 80);
  assert.equal(state.finished, true);
  assert.equal(state.roundIndex, 19);
  assert.equal(state.stageIndex, 3);
  assert.strictEqual(advanceGame(state), state);
  assert.strictEqual(chooseAnswer(state, ROUNDS[19][3]), state);
  assert.deepEqual(validateSavedState(copy(state)), state);
});

test('wrong then correct in every stage finishes with zero stars', () => {
  let state = createGameState();
  for (let r = 0; r < 20; r++) for (let s = 0; s < 4; s++) {
    const wrong = getStageOptions(r, s).find(option => option !== ROUNDS[r][s]);
    state = chooseAnswer(state, wrong);
    assert.strictEqual(advanceGame(state), state);
    state = chooseAnswer(state, ROUNDS[r][s]);
    state = advanceGame(state);
  }
  assert.equal(state.score, 0);
  assert.equal(state.answers.length, 160);
  assert.equal(state.finished, true);
  assert.deepEqual(validateSavedState(copy(state)), state);
});

test('saved state validates retries, solved and advanced partial states, and rejects tampering', () => {
  let state = createGameState();
  const wrong = getStageOptions(0, 0).find(option => option !== ROUNDS[0][0]);
  state = chooseAnswer(state, wrong);
  assert.deepEqual(validateSavedState(copy(state)), state);
  const unsolved = copy(state);
  state = chooseAnswer(state, ROUNDS[0][0]);
  assert.deepEqual(validateSavedState(copy(state)), state);
  const solved = copy(state);
  state = advanceGame(state);
  assert.deepEqual(validateSavedState(copy(state)), state);
  const cases = [
    null, {}, {...state, version:2}, {...state, roundIndex:20}, {...state, stageIndex:4},
    {...state, score:1}, {...state, finished:true}, {...state, answers:'bad'},
    {...unsolved, stageIndex:1}, {...solved, roundIndex:1, stageIndex:0},
    {...unsolved, answers:[{...unsolved.answers[0], choice:'熊猫大王'}]},
    {...unsolved, answers:[{...unsolved.answers[0], correct:true}]},
    {...unsolved, answers:[unsolved.answers[0], unsolved.answers[0]]},
    {...solved, answers:[...solved.answers, solved.answers[0]]},
    {...state, answers:[{...state.answers[0], roundIndex:1}]},
    {...state, answers:[...state.answers].reverse()}
  ];
  for (const value of cases) assert.equal(validateSavedState(value), null, JSON.stringify(value));
});

test('all illustrations render variant shapes, action props, safe labels, and stage filters', () => {
  const firstStages = new Set();
  for (let r = 0; r < 20; r++) for (let s = 0; s < 4; s++) {
    const svg = renderAnimalSvg(r, s, false);
    assert.match(svg, /^<svg/);
    assert.doesNotMatch(svg, /undefined|NaN/);
    assert.match(svg, new RegExp(`data-animal="${r + 1}"`));
    assert.match(svg, new RegExp(`url\\(#${['silhouette','blur9','blur3','blurSoft'][s]}\\)`));
    assert.ok(!svg.includes(ROUNDS[r][s]));
    if (s === 0) firstStages.add(svg.replace(/data-animal="\d+"/, '').replace(/第 \d+ 轮/, '第 N 轮'));
    if (s === 3) assert.doesNotMatch(renderAnimalSvg(r, s, true), /url\(#blurSoft\)/);
  }
  assert.equal(firstStages.size, 20);
  assert.match(renderAnimalSvg(0, 0, false), /values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/);
  const pig = renderAnimalSvg(6, 3, true);
  assert.match(pig, /M301 105 Q287 86 291 62/);
  assert.match(pig, /M399 105 Q413 86 409 62/);
  assert.match(pig, /M405 230 Q425 233 435 223 Q444 212 435 207/);
  assert.doesNotMatch(pig, /<circle cx="305" cy="86" r="22"/);
  assert.match(renderAnimalSvg(9, 0, false), /Q407 193 414 170/);
  const duck = renderAnimalSvg(10, 3, true);
  assert.match(duck, /Q409 132 425 142/);
  assert.doesNotMatch(duck, /M337 144 Q350 136 363 144/);
  assert.match(renderAnimalSvg(11, 0, false), /Q337 52 346 54/);
  assert.match(renderAnimalSvg(11, 3, true), /M337 144 Q350 136 363 144/);
  assert.match(renderAnimalSvg(12, 3, true), /M337 144 Q350 136 363 144/);
  assert.equal(renderAnimalSvg(20, 0, false), '');
});
