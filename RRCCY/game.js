'use strict';

const ROUNDS = [
  ['熊','棕色','跳舞','紧张'], ['兔子','奶白色','浇花','开心'], ['猫咪','橘色','看书','好奇'], ['小狗','浅棕色','画画','得意'],
  ['狐狸','橘色','弹吉他','害羞'], ['熊猫','黑白色','吃竹子','满足'], ['小猪','粉色','吹泡泡','惊讶'], ['老虎','橘色','打鼓','兴奋'],
  ['绵羊','奶白色','睡觉','困倦'], ['大象','灰色','喷水','开心'], ['鸭子','黄色','撑伞','委屈'], ['小鸡','黄色','跳舞','兴奋'],
  ['企鹅','黑白色','滑冰','紧张'], ['青蛙','绿色','唱歌','得意'], ['考拉','灰色','抱星星','困倦'], ['猴子','棕色','吃香蕉','满足'],
  ['松鼠','棕色','捧松果','害羞'], ['小鹿','浅棕色','浇花','好奇'], ['狮子','金黄色','放风筝','开心'], ['浣熊','灰色','看书','惊讶']
];
const STAGES = [
  {name:'动物', question:'它是哪位小伙伴？', hint:'先看看轮廓，猜猜是谁来了。', scene:'神秘剪影'},
  {name:'颜色', question:'它穿着什么颜色？', hint:'颜色悄悄出现啦，再仔细看看。', scene:'色彩初现'},
  {name:'动作', question:'它正在做什么？', hint:'看一看小伙伴身边的线索。', scene:'动作线索'},
  {name:'表情', question:'它现在是什么心情？', hint:'留意它的眼睛和嘴角吧。', scene:'表情时刻'}
];
const OPTION_LABELS = {
  '熊':'Bear', '兔子':'Rabbit', '猫咪':'Cat', '小狗':'Dog', '狐狸':'Fox', '熊猫':'Panda', '小猪':'Pig', '老虎':'Tiger', '绵羊':'Sheep', '大象':'Elephant',
  '鸭子':'Duck', '小鸡':'Chick', '企鹅':'Penguin', '青蛙':'Frog', '考拉':'Koala', '猴子':'Monkey', '松鼠':'Squirrel', '小鹿':'Deer', '狮子':'Lion', '浣熊':'Raccoon',
  '棕色':'Brown', '奶白色':'Cream', '橘色':'Orange', '浅棕色':'Light brown', '黑白色':'Black and white', '粉色':'Pink', '灰色':'Gray', '黄色':'Yellow', '绿色':'Green', '金黄色':'Golden yellow', '蓝色':'Blue', '紫色':'Purple',
  '跳舞':'Dancing', '浇花':'Watering flowers', '看书':'Reading', '画画':'Painting', '弹吉他':'Playing guitar', '吃竹子':'Eating bamboo', '吹泡泡':'Blowing bubbles', '打鼓':'Drumming', '睡觉':'Sleeping',
  '喷水':'Spraying water', '撑伞':'Holding an umbrella', '滑冰':'Ice skating', '唱歌':'Singing', '抱星星':'Hugging a star', '吃香蕉':'Eating a banana', '捧松果':'Holding a pine cone', '放风筝':'Flying a kite',
  '紧张':'Nervous', '开心':'Happy', '好奇':'Curious', '得意':'Proud', '害羞':'Shy', '满足':'Content', '惊讶':'Surprised', '兴奋':'Excited', '困倦':'Sleepy', '委屈':'Upset'
};
function getOptionLabel(option) {
  return Object.prototype.hasOwnProperty.call(OPTION_LABELS, option) ? OPTION_LABELS[option] : option;
}
const CATEGORIES = [
  ROUNDS.map(round => round[0]),
  ['棕色','奶白色','橘色','浅棕色','黑白色','粉色','灰色','黄色','绿色','金黄色','蓝色','紫色'],
  [...new Set(ROUNDS.map(round => round[2]))],
  [...new Set(ROUNDS.map(round => round[3]))]
];
const COLOR_CONFLICTS = {
  '棕色':['浅棕色'], '浅棕色':['棕色'], '黄色':['金黄色','橘色'],
  '金黄色':['黄色','橘色'], '橘色':['金黄色','黄色']
};
function getStageOptions(roundIndex, stageIndex) {
  if (!ROUNDS[roundIndex] || !STAGES[stageIndex]) return [];
  const correct = ROUNDS[roundIndex][stageIndex];
  const pool = CATEGORIES[stageIndex].filter(value => value !== correct && !(stageIndex === 1 && (COLOR_CONFLICTS[correct] || []).includes(value)));
  const start = (roundIndex * 7 + stageIndex * 3) % pool.length;
  const distractors = [0, 1, 2].map(offset => pool[(start + offset * 3) % pool.length]);
  const unique = [...new Set(distractors)];
  for (let i = 0; unique.length < 3; i++) {
    const candidate = pool[(start + i) % pool.length];
    if (!unique.includes(candidate)) unique.push(candidate);
  }
  unique.splice((roundIndex * 3 + stageIndex) % 4, 0, correct);
  return unique;
}
function createGameState() {
  return {version:1, roundIndex:0, stageIndex:0, answers:[], score:0, finished:false};
}
function currentAttempts(state) {
  return state.answers.filter(answer => answer.roundIndex === state.roundIndex && answer.stageIndex === state.stageIndex);
}
function chooseAnswer(state, option) {
  if (state.finished || !getStageOptions(state.roundIndex, state.stageIndex).includes(option)) return state;
  const attempts = currentAttempts(state);
  if (attempts.some(answer => answer.correct || answer.choice === option)) return state;
  const correct = option === ROUNDS[state.roundIndex][state.stageIndex];
  return {...state, answers:[...state.answers, {roundIndex:state.roundIndex, stageIndex:state.stageIndex, choice:option, correct}], score:state.score + (correct && attempts.length === 0 ? 1 : 0)};
}
function advanceGame(state) {
  if (state.finished || !currentAttempts(state).some(answer => answer.correct)) return state;
  if (state.roundIndex === 19 && state.stageIndex === 3) return {...state, finished:true};
  return {...state, roundIndex:state.stageIndex === 3 ? state.roundIndex + 1 : state.roundIndex, stageIndex:(state.stageIndex + 1) % 4};
}
function validateSavedState(value) {
  if (!value || typeof value !== 'object' || value.version !== 1 || !Number.isInteger(value.roundIndex) || value.roundIndex < 0 || value.roundIndex >= 20 || !Number.isInteger(value.stageIndex) || value.stageIndex < 0 || value.stageIndex >= 4 || !Array.isArray(value.answers) || value.answers.length > 320 || !Number.isInteger(value.score) || value.score < 0 || value.score > 80 || typeof value.finished !== 'boolean') return null;
  let replay = createGameState();
  for (const answer of value.answers) {
    if (!answer || typeof answer !== 'object' || !Number.isInteger(answer.roundIndex) || !Number.isInteger(answer.stageIndex) || typeof answer.choice !== 'string' || typeof answer.correct !== 'boolean') return null;
    if (answer.roundIndex !== replay.roundIndex || answer.stageIndex !== replay.stageIndex) replay = advanceGame(replay);
    if (replay.finished || answer.roundIndex !== replay.roundIndex || answer.stageIndex !== replay.stageIndex) return null;
    const next = chooseAnswer(replay, answer.choice);
    if (next === replay || next.answers[next.answers.length - 1].correct !== answer.correct) return null;
    replay = next;
  }
  if (value.roundIndex !== replay.roundIndex || value.stageIndex !== replay.stageIndex || value.finished !== replay.finished) replay = advanceGame(replay);
  if (value.roundIndex !== replay.roundIndex || value.stageIndex !== replay.stageIndex || value.finished !== replay.finished || value.score !== replay.score) return null;
  return replay;
}

function renderAnimalSvg(roundIndex, stageIndex, revealed) {
  const round = ROUNDS[roundIndex];
  if (!round || !STAGES[stageIndex]) return '';
  const [animal, color, action, emotion] = round;
  const colors = {'棕色':'#a9714e','奶白色':'#f4e8cb','橘色':'#e7a067','浅棕色':'#d5a27b','黑白色':'#f5f1e7','粉色':'#eeb2ae','灰色':'#aeb3aa','黄色':'#f1d47c','绿色':'#9abb87','金黄色':'#e7ba6f'};
  const fill = colors[color];
  const dark = '#665344';
  const stroke = `stroke="${dark}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"`;
  const shape = (content, attrs = '') => `<g ${stroke} ${attrs}>${content}</g>`;
  const ellipse = (cx,cy,rx,ry,fillValue,extra='') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fillValue}" ${extra}/>`;
  let back = '', ears = '', details = '', front = '', arms = '';
  if (animal === '兔子') ears = `<path d="M306 92 Q282 12 305 13 Q326 13 337 91 M362 91 Q374 13 395 13 Q418 18 392 94" fill="${fill}"/><path d="M310 76 Q298 30 306 28 M389 76 Q403 31 395 29" fill="none" stroke="#dfada3" stroke-width="7"/>`;
  else if (animal === '小猪') ears = `<path d="M301 105 Q287 86 291 62 Q293 53 318 74 L327 89 M399 105 Q413 86 409 62 Q407 53 382 74 L373 89" fill="${fill}"/><path d="M299 86 Q296 75 298 69 L315 80 M401 86 Q404 75 402 69 L385 80" fill="#df9697" stroke="none"/>`;
  else if (['猫咪','狐狸','老虎','浣熊'].includes(animal)) ears = `<path d="M302 102 L304 52 Q308 44 339 71 M362 71 Q392 44 396 52 L399 103" fill="${fill}"/><path d="M312 85 L313 65 L328 76 M372 76 L387 65 L388 85" fill="#e6b1a1" stroke="none"/>`;
  else if (animal === '小鹿') ears = `<path d="M309 100 Q265 84 280 67 Q297 60 323 82 M391 100 Q435 84 420 67 Q403 60 377 82" fill="${fill}"/><path d="M319 75 Q307 52 307 30 M307 52 L292 43 M307 42 L317 31 M381 75 Q393 52 393 30 M393 52 L408 43 M393 42 L383 31" fill="none"/>`;
  else if (animal === '大象') ears = `<ellipse cx="292" cy="130" rx="44" ry="54" fill="${fill}"/><ellipse cx="408" cy="130" rx="44" ry="54" fill="${fill}"/><ellipse cx="288" cy="133" rx="25" ry="34" fill="#d7b4a8" stroke="none"/><ellipse cx="412" cy="133" rx="25" ry="34" fill="#d7b4a8" stroke="none"/>`;
  else if (animal === '考拉') ears = `<circle cx="294" cy="98" r="35" fill="${fill}"/><circle cx="406" cy="98" r="35" fill="${fill}"/><circle cx="294" cy="98" r="21" fill="#e8c7b9" stroke="none"/><circle cx="406" cy="98" r="21" fill="#e8c7b9" stroke="none"/>`;
  else if (animal === '小狗') ears = `<ellipse cx="292" cy="127" rx="27" ry="42" fill="#b07d5f" transform="rotate(20 292 127)"/><ellipse cx="408" cy="127" rx="27" ry="42" fill="#b07d5f" transform="rotate(-20 408 127)"/>`;
  else if (animal === '青蛙') ears = `<circle cx="310" cy="81" r="25" fill="${fill}"/><circle cx="390" cy="81" r="25" fill="${fill}"/>`;
  else if (animal === '绵羊') ears = `<ellipse cx="290" cy="114" rx="25" ry="15" fill="#d7b6a5"/><ellipse cx="410" cy="114" rx="25" ry="15" fill="#d7b6a5"/><path d="M297 101 Q279 72 302 63 Q305 39 327 48 Q350 30 370 48 Q394 39 399 64 Q420 74 402 101" fill="#f9f4e9"/>`;
  else if (!['鸭子','小鸡','企鹅'].includes(animal)) ears = `<circle cx="305" cy="86" r="22" fill="${animal === '熊猫' ? '#635952' : fill}"/><circle cx="395" cy="86" r="22" fill="${animal === '熊猫' ? '#635952' : fill}"/><circle cx="305" cy="86" r="10" fill="#dfb0a0" stroke="none"/><circle cx="395" cy="86" r="10" fill="#dfb0a0" stroke="none"/>`;
  if (animal === '狮子') back += `<path d="M350 42 Q374 28 390 49 Q416 48 420 74 Q442 91 427 113 Q441 139 420 152 Q423 177 397 181 Q375 201 350 189 Q325 201 303 181 Q277 177 280 152 Q259 139 273 113 Q258 91 280 74 Q284 48 310 49 Q326 28 350 42" fill="#c98552"/>`;
  if (animal === '松鼠') back += `<path d="M403 247 Q491 250 477 164 Q471 127 432 125 Q457 156 435 177 Q414 164 397 190Z" fill="#bd8056"/><path d="M447 149 Q470 193 438 222" fill="none" stroke="#e9ba91" stroke-width="9"/>`;
  if (animal === '狐狸') back += `<path d="M408 250 Q486 249 479 196 Q472 164 441 159 Q451 185 418 194Z" fill="#e7a067"/><path d="M459 168 Q477 178 479 196 Q476 208 460 210 Q451 190 459 168" fill="#f8ebd9" stroke="none"/>`;
  if (animal === '猴子') back += `<path d="M410 231 Q478 244 467 198 Q463 178 445 186 Q430 193 443 204" fill="none" stroke="#a9714e" stroke-width="15"/>`;
  if (animal === '小猪') back += `<path d="M405 230 Q425 233 435 223 Q444 212 435 207 Q425 202 424 213 Q424 222 433 220" fill="none" stroke="${dark}" stroke-width="8"/><path d="M405 230 Q425 233 435 223 Q444 212 435 207 Q425 202 424 213 Q424 222 433 220" fill="none" stroke="${fill}" stroke-width="5"/>`;
  const bodyFill = animal === '企鹅' ? '#676967' : fill;
  const headFill = animal === '企鹅' ? '#676967' : animal === '绵羊' ? '#e7cbb5' : fill;
  const body = `<ellipse cx="350" cy="217" rx="${animal === '小鸡' || animal === '鸭子' ? 70 : 62}" ry="64" fill="${bodyFill}"/><ellipse cx="350" cy="226" rx="39" ry="43" fill="#f9edda" stroke="none"/><ellipse cx="310" cy="267" rx="23" ry="12" fill="${bodyFill}"/><ellipse cx="390" cy="267" rx="23" ry="12" fill="${bodyFill}"/>`;
  if (animal === '小鸡') ears += `<path d="M340 74 Q337 52 346 54 Q352 59 352 73 Q357 51 365 57 Q369 65 362 77" fill="${fill}"/>`;
  if (animal === '企鹅') arms = `<path d="M292 193 Q263 206 270 250 Q295 244 307 219 M408 193 Q437 206 430 250 Q405 244 393 219" fill="#676967"/>`;
  else if (action === '跳舞') arms = `<path d="M296 196 Q271 177 270 155 M404 196 Q429 178 430 155" fill="none" stroke="${fill}" stroke-width="20"/><path d="M296 196 Q271 177 270 155 M404 196 Q429 178 430 155" fill="none" stroke="${dark}" stroke-width="2"/>`;
  else arms = `<ellipse cx="293" cy="217" rx="18" ry="32" fill="${bodyFill}" transform="rotate(30 293 217)"/><ellipse cx="407" cy="217" rx="18" ry="32" fill="${bodyFill}" transform="rotate(-30 407 217)"/>`;
  let head = `<ellipse cx="350" cy="125" rx="${animal === '青蛙' ? 70 : 61}" ry="${animal === '青蛙' ? 49 : 55}" fill="${headFill}"/>`;
  if (animal === '企鹅') head += `<path d="M350 91 Q333 71 316 91 Q299 106 307 138 Q314 165 350 171 Q386 165 393 138 Q401 106 384 91 Q367 71 350 91" fill="#f8f1e2" stroke="none"/>`;
  if (animal === '熊猫') head += `<ellipse cx="325" cy="128" rx="17" ry="22" fill="#635952" transform="rotate(18 325 128)" stroke="none"/><ellipse cx="375" cy="128" rx="17" ry="22" fill="#635952" transform="rotate(-18 375 128)" stroke="none"/>`;
  if (animal === '浣熊') head += `<path d="M295 117 Q318 99 345 120 L350 137 Q329 153 304 141 M405 117 Q382 99 355 120 L350 137 Q371 153 396 141" fill="#797d77" stroke="none"/>`;
  if (animal === '狐狸') head += `<path d="M294 132 Q303 177 350 180 Q397 177 406 132 Q384 150 350 141 Q316 150 294 132" fill="#f9edda" stroke="none"/>`;
  if (animal === '老虎') details += `<path d="M335 76 l6 17 M350 73 v18 M365 76 l-6 17 M296 120 l13 7 M404 120 l-13 7" fill="none" stroke="#a96d48" stroke-width="5"/>`;
  if (['猫咪','狐狸','老虎'].includes(animal)) details += `<path d="M311 146 l-25-4 M311 153 l-26 4 M389 146 l25-4 M389 153 l26 4" fill="none" stroke-width="2"/>`;
  if (animal === '小猪') details += `<ellipse cx="350" cy="148" rx="20" ry="13" fill="#e79591"/><circle cx="343" cy="148" r="2" fill="#a86761" stroke="none"/><circle cx="357" cy="148" r="2" fill="#a86761" stroke="none"/>`;
  if (animal === '大象') details += `<path d="M348 145 Q341 184 371 188 Q407 193 414 170" fill="none" stroke="${dark}" stroke-width="20"/><path d="M348 145 Q341 184 371 188 Q407 193 414 170" fill="none" stroke="${fill}" stroke-width="14"/>`;
  if (animal === '考拉') details += `<ellipse cx="350" cy="146" rx="11" ry="15" fill="#756d64" stroke="none"/>`;
  if (animal === '鸭子') details += `<path d="M387 140 Q409 132 425 142 Q417 155 390 154Z" fill="#e3a65d"/>`;
  if (['小鸡','企鹅'].includes(animal)) details += `<path d="M337 144 Q350 136 363 144 Q357 155 350 155 Q343 155 337 144Z" fill="#e3a65d"/>`;
  if (animal === '猴子') head += `<ellipse cx="350" cy="142" rx="42" ry="31" fill="#e8c6a3" stroke="none"/>`;
  const eyeColor = animal === '熊猫' || animal === '浣熊' ? '#fff8e8' : dark;
  let eyes = `<ellipse cx="327" cy="126" rx="3.5" ry="5" fill="${eyeColor}" stroke="none"/><ellipse cx="373" cy="126" rx="3.5" ry="5" fill="${eyeColor}" stroke="none"/>`;
  let brows = '', mouth = `<path d="M342 151 Q350 160 358 151" fill="none"/>`, extras = '';
  if (emotion === '紧张') { brows = `<path d="M319 114 l13-5 M368 109 l13 5" fill="none"/>`; mouth = `<path d="M341 154 q4-5 8 0 t9 0" fill="none"/>`; extras = `<path d="M405 102 Q416 116 405 120 Q395 116 405 102Z" fill="#a8cbd0" stroke="none"/>`; }
  if (emotion === '开心') { eyes = `<path d="M319 126 Q327 118 335 126 M365 126 Q373 118 381 126" fill="none"/>`; mouth = `<path d="M339 150 Q350 165 361 150" fill="none"/>`; }
  if (emotion === '好奇') { brows = `<path d="M319 112 l12-3 M369 113 l12 3" fill="none"/>`; mouth = `<ellipse cx="350" cy="153" rx="4" ry="5" fill="${dark}" stroke="none"/>`; }
  if (emotion === '得意') { eyes = `<path d="M319 125 Q327 129 335 125 M365 125 Q373 129 381 125" fill="none"/>`; brows = `<path d="M319 115 l13-3 M368 112 l13 3" fill="none"/>`; mouth = `<path d="M341 153 Q350 159 361 148" fill="none"/>`; }
  if (emotion === '害羞') { eyes = `<circle cx="330" cy="126" r="3.5" fill="${dark}" stroke="none"/><circle cx="376" cy="126" r="3.5" fill="${dark}" stroke="none"/>`; extras = `<ellipse cx="312" cy="143" rx="12" ry="7" fill="#e69c93" opacity=".65" stroke="none"/><ellipse cx="388" cy="143" rx="12" ry="7" fill="#e69c93" opacity=".65" stroke="none"/>`; }
  if (emotion === '满足' || emotion === '困倦') { eyes = `<path d="M319 124 Q327 132 335 124 M365 124 Q373 132 381 124" fill="none"/>`; if (emotion === '困倦') mouth = `<ellipse cx="350" cy="153" rx="3" ry="4" fill="${dark}" stroke="none"/>`; }
  if (emotion === '惊讶') { eyes = `<circle cx="327" cy="126" r="5" fill="${dark}" stroke="none"/><circle cx="373" cy="126" r="5" fill="${dark}" stroke="none"/>`; mouth = `<ellipse cx="350" cy="154" rx="6" ry="8" fill="#a76d60"/>`; brows = `<path d="M320 111 Q327 107 334 111 M366 111 Q373 107 380 111" fill="none"/>`; }
  if (emotion === '兴奋') { eyes = `<path d="M319 126 Q327 117 335 126 M365 126 Q373 117 381 126" fill="none"/>`; mouth = `<path d="M339 149 Q350 170 361 149Z" fill="#b76c5f"/>`; }
  if (emotion === '委屈') { brows = `<path d="M319 114 l13-5 M368 109 l13 5" fill="none"/>`; mouth = `<path d="M342 157 Q350 148 358 157" fill="none"/>`; extras = `<path d="M317 133 Q310 145 317 146 Q324 145 317 133 M383 133 Q376 145 383 146 Q390 145 383 133" fill="#a8cbd0" stroke="none"/>`; }
  if (!['小猪','大象','考拉','鸭子','小鸡','企鹅'].includes(animal)) details += `<ellipse cx="350" cy="147" rx="16" ry="10" fill="#fae9d7" stroke="none"/><path d="M346 143 Q350 148 354 143Z" fill="${dark}" stroke="none"/>`;
  if (action === '跳舞') front = `<path d="M250 128 l6-12 6 12 M450 130 l6-12 6 12" fill="none" stroke="#d59e7e" stroke-width="3"/><circle cx="252" cy="134" r="5" fill="#d59e7e" stroke="none"/><circle cx="452" cy="136" r="5" fill="#d59e7e" stroke="none"/>`;
  if (action === '浇花') front = `<path d="M402 214 h45 l-5 30 h-36Z" fill="#a7b9a1"/><path d="M446 220 l20-12 M408 216 q-2-18 14-18 q15 0 15 17" fill="none"/><path d="M275 260 v-29 M275 244 q-18-14-22-3 q12 10 22 8 M275 236 q15-16 21-6 q-6 11-21 12" fill="#9bb58d"/><circle cx="275" cy="225" r="11" fill="#e4a28e"/><circle cx="275" cy="225" r="4" fill="#f4d78e" stroke="none"/><path d="M456 221 l-3 5 M465 217 l-3 5" stroke="#98bfc0"/>`;
  if (action === '看书') front = `<path d="M350 224 Q331 208 304 216 L304 253 Q331 247 350 262 Q369 247 396 253 L396 216 Q369 208 350 224Z" fill="#d58e72"/><path d="M350 224 v38 M312 224 q14-2 27 5 M361 229 q13-7 27-5" fill="none" stroke="#f5e5cc" stroke-width="2"/>`;
  if (action === '画画') front = `<path d="M415 268 l24-79 24 79 M422 246 h34" fill="none"/><rect x="414" y="182" width="51" height="59" rx="4" fill="#f9efd9"/><path d="M423 226 q9-18 17-4 q8-18 16-5" fill="none" stroke="#a2bb9a" stroke-width="5"/><path d="M392 222 l37-35" stroke="#b87953" stroke-width="5"/><ellipse cx="319" cy="250" rx="25" ry="14" fill="#e7c7a5"/><circle cx="309" cy="249" r="4" fill="#d9866d" stroke="none"/><circle cx="324" cy="246" r="4" fill="#a3b897" stroke="none"/>`;
  if (action === '弹吉他') front = `<path d="M328 231 Q307 215 314 241 Q309 262 334 262 Q347 262 353 249 Q370 243 365 230 Q358 217 345 226Z" fill="#c98055"/><path d="M351 232 l44-39 7 7-45 39" fill="#a9704d"/><circle cx="337" cy="241" r="7" fill="#765646"/><path d="M332 237 l65-39 M333 241 l65-39 M334 245 l65-39" stroke="#f5deba" stroke-width="1"/>`;
  if (action === '吃竹子') front = `<path d="M385 263 l-24-79" stroke="#7b9b70" stroke-width="10"/><path d="M373 223 q-25-15-29-2 q13 12 29 8 M366 202 q14-22 25-17 q-3 17-23 23" fill="#8cab7e"/><path d="M372 225 l8-2 M365 203 l8-2" stroke="#d4dfb8" stroke-width="2"/>`;
  if (action === '吹泡泡') front = `<path d="M392 229 l27-50" fill="none" stroke="#b48668" stroke-width="4"/><circle cx="422" cy="173" r="9" fill="none" stroke="#b48668"/><circle cx="445" cy="134" r="17" fill="#dbedf0" fill-opacity=".55" stroke="#b1ced0"/><circle cx="474" cy="109" r="10" fill="#dbedf0" fill-opacity=".55" stroke="#b1ced0"/><path d="M438 129 q3-5 7-5" fill="none" stroke="#fff"/>`;
  if (action === '打鼓') front = `<path d="M313 224 h74 l-6 42 h-62Z" fill="#d78970"/><ellipse cx="350" cy="224" rx="37" ry="10" fill="#f2dcb9"/><path d="M322 238 l14 13 14-13 14 13 14-13 M304 206 l24 22 M396 206 l-24 22" fill="none" stroke="#f8ead7"/><circle cx="301" cy="203" r="4" fill="#b47e5b"/><circle cx="399" cy="203" r="4" fill="#b47e5b"/>`;
  if (action === '睡觉') front = `<path d="M281 258 Q314 239 350 259 Q386 239 419 258 L419 274 H281Z" fill="#d9b8a8"/><path d="M286 259 Q318 246 350 264 Q382 246 414 259" fill="none" stroke="#f8e9d9"/><path d="M417 106 h15 l-15 14 h15 M442 85 h12 l-12 11 h12" fill="none" stroke="#bca893" stroke-width="3"/>`;
  if (action === '喷水') front = `<path d="M416 167 Q433 143 453 147 M416 164 Q427 130 448 128 M416 169 Q440 156 460 161" fill="none" stroke="#9dc9ca" stroke-width="4"/><circle cx="456" cy="126" r="4" fill="#9dc9ca" stroke="none"/><circle cx="468" cy="157" r="3" fill="#9dc9ca" stroke="none"/>`;
  if (action === '撑伞') { back += `<path d="M425 244 V91 Q425 70 438 70" fill="none"/><path d="M364 103 Q425 35 486 103 Q470 96 455 105 Q440 96 425 105 Q410 96 395 105 Q379 96 364 103Z" fill="#dba08c"/><path d="M425 61 Q402 79 395 105 M425 61 Q448 79 455 105" fill="none" stroke="#f3d4bf"/>`; }
  if (action === '滑冰') front = `<path d="M291 270 h37 q0 10-12 10 h-29 M372 270 h37 q0 10-12 10 h-29" fill="none" stroke="#9db8ba" stroke-width="4"/><path d="M295 265 h29 M376 265 h29" stroke="#dfbba2" stroke-width="6"/>`;
  if (action === '唱歌') front = `<path d="M403 254 l24-67" fill="none" stroke="#8d8172" stroke-width="5"/><ellipse cx="431" cy="178" rx="12" ry="16" fill="#a5aaa0" transform="rotate(20 431 178)"/><path d="M449 137 v-19 l12-4 v17 M449 137 q-10 5-10-2 q0-5 10-5 M461 131 q-10 5-10-2 q0-5 10-5" fill="#d69b7e" stroke="none"/>`;
  if (action === '抱星星') front = `<path d="M350 207 l10 19 21 3-15 15 4 21-20-10-20 10 4-21-15-15 21-3Z" fill="#efd081" stroke="#c7a36a"/>`;
  if (action === '吃香蕉') front = `<path d="M325 226 Q349 259 383 220 Q373 261 343 259 Q327 255 325 226Z" fill="#f0d080"/><path d="M325 226 l-3-7 M383 220 l4-5" fill="none"/>`;
  if (action === '捧松果') front = `<path d="M350 218 Q374 229 368 251 Q360 266 350 269 Q340 266 332 251 Q326 229 350 218Z" fill="#b47b58"/><path d="M336 235 l24 15 M364 235 l-24 15 M339 246 l19 13 M361 246 l-19 13" fill="none" stroke="#e4b58c" stroke-width="2"/>`;
  if (action === '放风筝') front = `<path d="M397 230 Q437 220 439 159 Q440 112 463 81" fill="none" stroke="#b69d87" stroke-width="2"/><path d="M463 42 l30 28-30 31-30-31Z" fill="#df9a80"/><path d="M463 42 v59 M433 70 h60" fill="none" stroke="#f7e3cb" stroke-width="2"/><path d="M463 101 q18 10 6 17 q-10 7 4 13" fill="none" stroke="#b69d87" stroke-width="2"/>`;
  const filter = stageIndex === 0 ? 'silhouette' : stageIndex === 1 ? 'blur9' : stageIndex === 2 ? 'blur3' : revealed ? 'none' : 'blurSoft';
  const label = `第 ${roundIndex + 1} 轮，${stageIndex === 0 ? '动物剪影' : STAGES[stageIndex].scene}`;
  return `<svg viewBox="110 0 500 310" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <defs><filter id="silhouette" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter><filter id="blur9" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><filter id="blur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="blurSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".45"/></filter></defs>
    <rect x="110" width="500" height="310" fill="#f8e9da"/><circle cx="350" cy="143" r="128" fill="#f5decb" opacity=".6"/><path d="M110 252 Q210 223 289 252 T460 250 T610 242 V310 H110Z" fill="#f2dfcc"/><ellipse cx="350" cy="281" rx="132" ry="13" fill="#d7bda7" opacity=".35"/>
    <g fill="none" stroke="#d9b9a3" stroke-width="2" stroke-linecap="round" opacity=".65"><path d="M174 79 v17 M165 87 h18 M526 106 v13 M520 112 h13 M204 207 q10-12 20 0 M499 213 q10-12 20 0"/><circle cx="218" cy="59" r="3"/><circle cx="505" cy="65" r="3"/></g>
    <g filter="${filter === 'none' ? '' : `url(#${filter})`}" data-animal="${roundIndex + 1}">${shape(back + body + arms + ears + head + details + `<ellipse cx="311" cy="143" rx="9" ry="5" fill="#e8a49a" opacity=".45" stroke="none"/><ellipse cx="389" cy="143" rx="9" ry="5" fill="#e8a49a" opacity=".45" stroke="none"/>` + eyes + brows + mouth + extras + front)}</g>
    <g aria-hidden="true"><rect x="130" y="18" width="112" height="28" rx="14" fill="#fffaf2" opacity=".8"/><text x="143" y="37" fill="#aa8b78" font-size="10" font-family="sans-serif" letter-spacing="1">${String(stageIndex + 1).padStart(2,'0')} · ${STAGES[stageIndex].scene}</text></g>
  </svg>`;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {ROUNDS, STAGES, getStageOptions, getOptionLabel, createGameState, chooseAnswer, advanceGame, validateSavedState, renderAnimalSvg};
}

if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const storageKey = 'rongrong-game-v1';
  const soundKey = 'rongrong-sound-v1';
  let state = createGameState();
  let soundOn = false;
  let audioContext = null;
  let modalReturnFocus = null;
  let modalKind = '';
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) state = validateSavedState(JSON.parse(saved)) || state;
    soundOn = localStorage.getItem(soundKey) === 'on';
  } catch (_) {}
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (_) {}
  }
  function playSound(success = true) {
    if (!soundOn) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      audioContext = audioContext || new Audio();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const time = audioContext.currentTime;
      [success ? 523 : 330, success ? 659 : 294].forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.0001, time + index * .09);
        gain.gain.exponentialRampToValueAtTime(.025, time + index * .09 + .015);
        gain.gain.exponentialRampToValueAtTime(.0001, time + index * .09 + .14);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(time + index * .09);
        oscillator.stop(time + index * .09 + .15);
      });
    } catch (_) {}
  }
  function updateSound() {
    $('sound-button').setAttribute('aria-pressed', String(soundOn));
    $('sound-button').setAttribute('aria-label', soundOn ? '关闭声音' : '开启声音');
  }
  function render(animate = false) {
    const {roundIndex, stageIndex, answers, score, finished} = state;
    const attempts = currentAttempts(state);
    const solved = attempts.some(answer => answer.correct);
    const completed = finished ? 20 : roundIndex;
    $('round-counter').innerHTML = `${String(roundIndex + 1).padStart(2,'0')} <span>/ 20</span>`;
    $('completed-count').textContent = `已完成 ${completed} / 20`;
    $('overall-progress').style.width = `${completed / 20 * 100}%`;
    $('clue-counter').innerHTML = `线索 ${String(stageIndex + 1).padStart(2,'0')} <span>/ 04</span>`;
    $('steps').innerHTML = STAGES.map((stage, index) => `<span class="step ${index < stageIndex || (index === stageIndex && solved) ? 'done' : index === stageIndex ? 'active' : ''}">${index < stageIndex || (index === stageIndex && solved) ? '<span class="step-mark" aria-hidden="true">✓</span>' : ''}${stage.name}</span>`).join('');
    $('scene').innerHTML = renderAnimalSvg(roundIndex, stageIndex, solved && stageIndex === 3);
    $('scene').classList.remove('reveal');
    if (animate) { void $('scene').offsetWidth; $('scene').classList.add('reveal'); }
    $('question').textContent = STAGES[stageIndex].question;
    $('hint').textContent = STAGES[stageIndex].hint;
    $('options').innerHTML = '';
    getStageOptions(roundIndex, stageIndex).forEach((option, index) => {
      const attempt = attempts.find(answer => answer.choice === option);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `option${attempt ? attempt.correct ? ' correct' : ' wrong' : ''}`;
      button.disabled = solved || !!attempt || finished;
      button.innerHTML = `<span class="key" aria-hidden="true">${index + 1}</span><span class="option-label" lang="en">${getOptionLabel(option)}</span>`;
      button.addEventListener('click', () => select(option));
      $('options').appendChild(button);
    });
    const feedback = $('feedback');
    if (solved) {
      const label = stageIndex < 3 ? '下一条线索' : roundIndex < 19 ? '下一位小伙伴' : '看看观察报告';
      feedback.innerHTML = `<div class="feedback-message"><strong>答对啦！${ROUNDS[roundIndex][stageIndex]}</strong>${attempts.length === 1 ? '观察得真仔细，收获一颗星。' : '认真观察就发现啦，继续探索吧。'}</div><button type="button" class="next-button" id="next-button">${label} →</button>`;
      $('next-button').addEventListener('click', next);
    } else if (attempts.length) {
      feedback.innerHTML = '<div class="feedback-message wrong"><strong>再仔细看看</strong>答案就藏在画面里。答对后解锁下一条线索</div>';
    } else {
      feedback.innerHTML = '<div class="feedback-message">选一个答案，开始发现吧。<br>首次猜中收集一颗星</div>';
    }
    $('notes').innerHTML = STAGES.map((stage, index) => {
      const found = answers.some(answer => answer.roundIndex === roundIndex && answer.stageIndex === index && answer.correct);
      return `<div class="note-row"><span class="note-name"><i>${['01','02','03','04'][index]}</i>${stage.name}</span><span class="note-value${found ? ' found' : ''}">${found ? ROUNDS[roundIndex][index] : '等待发现'}</span></div>`;
    }).join('');
    $('star-count').textContent = score;
    $('round-dots').innerHTML = ROUNDS.map((_, index) => `<span class="round-dot ${index < completed ? 'done' : index === roundIndex && !finished ? 'current' : ''}" aria-label="第 ${index + 1} 轮${index < completed ? '已完成' : index === roundIndex && !finished ? '正在观察' : '未开始'}">${String(index + 1).padStart(2,'0')}</span>`).join('');
  }
  function select(option) {
    const nextState = chooseAnswer(state, option);
    if (nextState === state) return;
    state = nextState;
    const correct = state.answers[state.answers.length - 1].correct;
    save();
    playSound(correct);
    render(correct && state.stageIndex === 3);
  }
  function next() {
    if (state.finished) { openModal('report'); return; }
    const nextState = advanceGame(state);
    if (nextState === state) return;
    state = nextState;
    save();
    render(true);
    if (state.finished) openModal('report');
  }
  function closeModal() {
    $('modal-backdrop').hidden = true;
    modalKind = '';
    if (modalReturnFocus && modalReturnFocus.isConnected) modalReturnFocus.focus();
    else $('restart-button').focus();
  }
  function openModal(kind) {
    modalReturnFocus = document.activeElement;
    modalKind = kind;
    const modal = $('modal');
    if (kind === 'help') {
      modal.innerHTML = '<button class="modal-close" type="button" aria-label="关闭说明">×</button><div class="modal-symbol" aria-hidden="true">?</div><p class="side-kicker">HOW TO PLAY</p><h2 id="modal-title">一起发现小可爱</h2><p>从剪影到清晰的表情，一共四条线索：动物、颜色、动作和表情。每条线索答对后，才能继续发现下一条。猜错也没关系，可以继续尝试！</p><p>首次猜中收集一颗星。可以用键盘 1–4 选择答案，答对后按 Enter 继续。进度会自动保存在这台设备上。</p><div class="modal-actions"><button class="primary-button" type="button" data-close>知道啦</button></div>';
    } else if (kind === 'restart') {
      modal.innerHTML = '<button class="modal-close" type="button" aria-label="关闭确认">×</button><div class="modal-symbol" aria-hidden="true">↺</div><p class="side-kicker">A FRESH START</p><h2 id="modal-title">要重新开始吗？</h2><p>当前的观察进度和星星会被清空，声音设置会保留。</p><div class="modal-actions"><button class="secondary-button" type="button" data-close>再想想</button><button class="primary-button" type="button" data-restart>重新开始</button></div>';
    } else {
      const message = state.score >= 60 ? '你发现了好多小细节，真是一位细心的观察家！' : state.score >= 30 ? '每一次认真观察，都让你离小可爱更近一点。' : '慢慢来，每一次发现都值得开心。';
      modal.innerHTML = `<button class="modal-close" type="button" aria-label="关闭报告">×</button><div class="modal-symbol" aria-hidden="true">✦</div><p class="side-kicker">YOUR LITTLE REPORT</p><h2 id="modal-title">观察之旅完成啦！</h2><div class="report-score">${state.score}<span> / 80 颗星</span></div><div class="report-stats"><div><strong>${Math.round(state.score / 80 * 100)}%</strong>首次猜中率</div><div><strong>20</strong>完成观察</div></div><p>${message}</p><div class="modal-actions"><button class="primary-button" type="button" data-replay>再玩一次</button></div>`;
    }
    $('modal-backdrop').hidden = false;
    modal.querySelector('.modal-close').addEventListener('click', closeModal);
    const close = modal.querySelector('[data-close]');
    if (close) close.addEventListener('click', closeModal);
    const restart = modal.querySelector('[data-restart], [data-replay]');
    if (restart) restart.addEventListener('click', () => {
      state = createGameState();
      save();
      closeModal();
      render(true);
    });
    modal.querySelector('.modal-close').focus();
  }
  $('help-button').addEventListener('click', () => openModal('help'));
  $('restart-button').addEventListener('click', () => openModal('restart'));
  $('sound-button').addEventListener('click', () => {
    soundOn = !soundOn;
    try { localStorage.setItem(soundKey, soundOn ? 'on' : 'off'); } catch (_) {}
    updateSound();
    if (soundOn) playSound();
  });
  $('modal-backdrop').addEventListener('click', event => {
    if (event.target === $('modal-backdrop')) closeModal();
  });
  document.addEventListener('keydown', event => {
    if (!$('modal-backdrop').hidden) {
      if (event.key === 'Escape') { event.preventDefault(); closeModal(); return; }
      if (event.key === 'Tab') {
        const focusable = [...$('modal').querySelectorAll('button:not(:disabled), [href], input:not(:disabled), [tabindex]:not([tabindex="-1"])')];
        if (!focusable.length) { event.preventDefault(); $('modal').focus(); return; }
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !$('modal').contains(document.activeElement))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !$('modal').contains(document.activeElement))) { event.preventDefault(); first.focus(); }
      }
      return;
    }
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || /^(BUTTON|INPUT|TEXTAREA|SELECT|A)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable) return;
    if (/^[1-4]$/.test(event.key)) { event.preventDefault(); select(getStageOptions(state.roundIndex, state.stageIndex)[Number(event.key) - 1]); }
    else if (event.key === 'Enter' && currentAttempts(state).some(answer => answer.correct)) { event.preventDefault(); next(); }
  });
  updateSound();
  render();
  if (state.finished) openModal('report');
}
