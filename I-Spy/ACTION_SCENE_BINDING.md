# I-Spy 动作 × 场景绑定规范

> 版本：2026-12-07  
> 范围：只改 `I-Spy/`，不改 `shared/actions`、`shared/kits`、`shared/viewer`。  
> 状态：已按 2026-12-07 的用户确认修订。第 8 节是已确认项；第 13 节是练习/关卡模式；关卡词汇实现见 `LEVEL_VOCAB_SCENE_MAP.md`。

## 0. 一句话

**介词退出教学，位置只做舞台。**  
每个动词都必须在一个有理由的场景物上发生；孩子听到的、看到的、被判定的是“谁 + 做什么”，不是“在哪里”。

---

## 1. 教学目标与边界

### 1.1 保留

- 名词：`bear / rabbit / cat / dog / frog / boy`。
- 物品：12 件手持物（apple / banana / ball / balloon / cake / cookie / candy / ice cream / kite / flower / doll / car）。
- 动词：现有 39 个动作。
- “先听再找、点一下拍照、拍错再试”的循环。

### 1.2 去掉

- 菜单里的“介词 Preposition”词性。
- 挑战模式里的 `place` / `full` 关卡。
- 参考卡里的地点列（`on the bench / under the tree`）。
- 角色气泡里的地点后缀。
- 判定里的地点维度。
- 朗读里的地点短语。

### 1.3 位置仍然存在

位置不再承担教学责任，但仍然是画面可信度的基础：

- `sleep` 不能睡在半空中，必须落在床或长凳上。
- `look / listen` 优先用现有场景物（树/鸟/派对/电视/公交），不凭空出现新对象；树+鸟不是唯一解。
- `draw` 必须在画架桌旁。
- `kick` 必须面对球门。
- `swim` 必须在池塘里。

这些位置只由出题器内部选择，**不显示、不朗读、不判定**。

### 1.4 三条硬规则

1. **一动作一锚点**：每个动词有 1–3 个合法舞台，优先用场景里已经画出来的对象。
2. **场景物优先，动作道具其次**：场景已有树/桌/凳/门/画架/球门/沙坑/池塘时，剥掉动作里重复的 `tree / table / chair / door / easel / pool / radio / tv / sofa`；手持物和教学道具保留。
3. **位置不进题面**：题面永远是“名词 + 动词”；气泡永远不拼介词；`matches()` 永远不看地点。

### 1.5 已确认的修正（2026-12-07）

- **长凳**：复用中层三条长凳；不新增前景长凳。
- **look / listen**：不强制树+鸟；优先把动作落到现有场景物上（树、鸟、派对、电视、公交），不凭空造树/收音机。
- **watch**：用咖啡馆服务窗口里已有的电视；角色在门口/门阶坐下或站定，朝右看电视；剥动作自带沙发/电视。
- **play**：秋千固定在草地/树下，不再随角色凭空出现；剥动作自带秋千框，保留座板/绳子或改成场景秋千。
- **open / close**：新增一扇可开合的门，真正作用在门上。
- **start**：公交站固定启动按钮；按下后公交车驶离。
- **stop**：保留动作自带红绿灯，固定在公交站。
- **sing**：使用现有派对桌，新增固定麦克风架；剥动作手持麦克风。
- **dig**：绑草地/泥土，不在灰色广场或家里挖；保留铲子和土。
- **kiss**：保留动作原样的小熊玩偶。
- **wash**：仍待定（A 池塘边洗 / B 新增公共水槽 / C 保留动作水槽）。

---

## 2. 场景锚点清单

下表是建议的 `STAGES`。`landmark` 指向 `plaza-scene.js` 的 `LANDMARKS`；带“新增”的需要在 I-Spy 内补。

| stage id | landmark | 层 | 接触面 | 现状 | 说明 |
|---|---|---|---|---|---|
| `bed` | `in_bedroom` | back | bed | **新增** | 咖啡馆二楼切开的卧室，`worldX≈374, ay≈170, indoor:true`；小床已画在场景里。给 `sleep / wake up`。 |
| `bench` | `on_bench` | mid | seat | 现有 | 中层走道三条长凳，`ay≈422`；给 `sleep / wake up / sit / listen / watch`。**复用，不新增前景长凳。** |
| `stool` | `on_stool` | back | seat | 现有 | 咖啡桌旁两张圆凳，`ay≈344`；给 `sit / eat / drink`。 |
| `table` | `on_stool` + 桌沿覆盖 | back | seat | **新增组合** | 树下新增一组 `pcTableSet`，两凳一桌；两人对坐，桌沿覆盖压腿。 |
| `tree` | `under_tree` | back | ground | 现有 | 7 个树下落点，`ay≈372`；给 `look / listen / sing / play / hug`。 |
| `bush` | `by_bush` | mid | ground | **新增** | 复用中层 `pcBush` 的位置，`ay≈440`；给 `see / find`。 |
| `grass` | `on_grass` | back | ground | 现有 | 草坪落点，`ay≈368`；给 `walk / run / jump / roll / play / sit / dig`。 |
| `soil` | `on_grass` + 土坑 | back | ground | **新增组合** | 草地上的小土坑；给 `dig`，不在沙坑/广场/家里挖。 |
| `plaza` | `on_plaza` | front | ground | 现有 | 前景广场，`ay≈522`；给 `walk / run / jump / clean / give / thank`。 |
| `stairs` | `on_stairs` | mid | ground | 现有 | 台阶，`ay≈436`；给 `walk / clean / find / help`。 |
| `door` | `in_front_of_house` | back | ground | 现有 | 咖啡馆/小屋/面包屋门前，`ay≈376`；给 `go / come / open / close / welcome`。 |
| `easel` | `by_easel` | back | ground | 现有 | 画架桌，`ay≈370`；给 `draw / cut`。 |
| `goal` | `by_goal` | back | ground | 现有 | 球门，`ay≈368`；给 `kick`。 |
| `sandbox` | `in_sandbox` | back | ground | 现有 | 沙坑，`ay≈342`；给 Level 16 的 `sand / shell / bucket`；`dig` 已改草地。 |
| `pond` | `in_pond` | back | water | 现有 | 池塘，`ay≈352`；给 `swim / wash`，以及 Level 16 的 `sea / boat`。 |
| `sky` | `in_sky` | back | air | 现有 | 天空，`ay≈150`；给 `fly`，以及 Level 16 的 `sun / sky`。 |
| `party` | `by_party_table` | back | ground | 现有 | 派对桌，`ay≈370`；给 `sing`（固定麦克风架）/ `give / thank / hug / welcome`。 |
| `picnic` | `by_picnic` | back | ground | **新增 landmark** | 野餐垫在 `worldX≈1004, ay≈342`；给 `sit / eat / drink`。 |
| `bike` | `by_bike_rack` | back | ground | **新增 landmark** | 自行车架 `worldX≈3265, ay≈356`；给 `ride`。 |
| `bus` | `by_bus_stop` | back | ground | 现有 | 公交站/公交 `ay≈374`；给 `stop / start`；固定红绿灯 + 启动按钮。 |
| `fruit` | `by_fruit_stall` | back | ground | 现有 | 水果摊 `ay≈374`；给 `welcome / wash`。 |
| `lamp` | `by_lamp` | mid | ground | 现有 | 路灯，`ay≈440`；给 `stand / stop` 备用；Level 3 的 `lamp` 优先用卧室台灯。 |
| `balcony` | `on_balcony` | back | ground | 现有 | 二楼阳台 `ay≈198`；保留给 `showcase.js`，游戏里暂不作为主锚点。 |
| `boat` | `in_boat` | back | water | 现有 | 池塘小船 `ay≈346`；给 Level 16 的 `boat`。 |
| `house` | `in_the_house` | back | indoor | 现有 | 咖啡馆服务窗口电视（local≈286,253 → worldX≈513, worldY≈262–298）；给 `watch`。角色在门口/门阶（worldX≈369）朝右看电视。 |

### 2.2 新增固定场景互动物

这些是“固定位置”的场景物，不再由角色随身带出：

| id | 位置 | 用途 | 说明 |
|---|---|---|---|
| `fixed_swing` | 草地/树下 | `play` | 固定 A 字秋千；框不动，座板/绳子随动作摆动。 |
| `openable_door` | 咖啡馆/小屋门 | `open / close` | 覆盖场景门；可开合，不重复画第二扇门。 |
| `bus_start_button` | 公交站 | `start` | 固定启动按钮；按下后公交车驶离。 |
| `traffic_light` | 公交站 | `stop` | 固定红绿灯；保留动作灯/pole 的视觉。 |
| `party_mic` | 派对桌 | `sing` | 固定麦克风架；剥动作手持麦克风。 |
| `cafe_tv` | 咖啡馆服务窗口 | `watch` | 场景已有电视；角色在门口朝右看。 |
| `soil_patch` | 草地 | `dig` | 小土坑；铲子/土落在土坑上。 |
| `night_sky` | 天空 | Level 3 `night / moon / star` | 夜景 overlay：深蓝天空、月亮、星星、灯光变暖。 |
| `beach_patch` | 池塘/沙坑岸边 | Level 16 `beach / sea / sand` | 小沙滩带；复用池塘+沙坑，不新增大海。 |

### 2.1 容量

出题器必须先看容量，再决定能放几个同动词角色：

| stage | 可用槽位 | 建议上限 |
|---|---|---|
| `bed` | 1 | 1 个睡/醒角色 |
| `bench` | 3 | 3 个（sleep/wake/sit/listen/watch 共用） |
| `stool` / `table` | 2 组 × 2 凳 | 4 个 |
| `tree` | 7 | 7 个 |
| `bush` | 4–6 | 4 个 |
| `soil` / `fixed_swing` | 1 / 1 | 1 / 1 |
| `sandbox` / `pond` / `sky` | 1 / 1 / 3 | 1 / 1 / 3 |
| `easel` / `goal` / `bus` / `bike` | 1 | 1 个 |

放不下就换动词/名词，不能硬塞。

---

## 3. 39 个动作的绑定表

第 8 节是已确认项；只有 `wash` 仍待定。代码阶段按本表实现，`wash` 先按 A（池塘边洗）或暂时跳过。

| # | 动词 | 场景锚点 | 保留动作道具 | 剥离/替换 | 互动与朝向 | 备注 |
|---|---|---|---|---|---|---|
| 1 | wake up | `bed` / `bench` | 无 | `bed, blanket, clock, sun` | 坐起伸懒腰；面向房间/镜头 | 中层长凳复用；共享 `wake-up` 只取到 0.62 的“坐起/伸懒腰”，不站到床上；无闹钟/太阳 |
| 2 | look | `tree` / `plaza` / `bus`（现有场景物） | 无 | `tree, bird, sight` | 优先树+鸟；也可看公交/派对/画架；面向目标 | 树+鸟不是唯一解；不凭空造对象；旧黄鸟不再出现 |
| 3 | see | `bush` | `butterfly` | `bush` | 面向草丛；蝴蝶从草丛方向出现 | 蝴蝶保留；草丛用场景里的 |
| 4 | watch | `house`（咖啡馆服务窗口电视） | `remote, popcorn`（可选） | `sofa, tv` | 门口/门阶坐下或站定，朝右看电视 | 现有电视；不加沙发/电视；若电视看起来像咖啡机，再补一个小电视 |
| 5 | listen | `tree`（鸟唱）/ `party`（音乐）/ `bus`（现有声源） | 无 | `radio, table, arcs` | 优先树上唱歌的鸟；也可听派对/公交；音符从声源发出 | 不强制树+鸟；不凭空造收音机 |
| 6 | sing | `party`（现有派对桌 + 固定麦克风架） | 无（固定麦克风架） | `mic`（动作手持） | 面向观众/麦克风 | 新增固定麦克风架；剥动作手持麦克风，避免两把 |
| 7 | play | `grass` / `tree`（固定秋千） | 无（场景秋千） | `swing`（动作秋千框） | 面向秋千 | 固定秋千，不随角色凭空出现；座板/绳子可动 |
| 8 | draw | `easel` | `pencil` | `easel, canvas` | 面向画架桌 | 场景已有画架桌和纸，只留铅笔 |
| 9 | eat | `stool` / `picnic` / `party` | `burger` | `table, chair` | 同桌时两人对坐；桌沿盖住腿 | 桌子用覆盖道具压住腿部 |
| 10 | drink | 同上 | `cup, stream` | `table, chair` | 同上 | 同上 |
| 11 | sleep | `bed` / `bench` | 无 | `bed, blanket, moon` | 床上用共享睡姿；长凳用 local doze | 不出现月亮；中层长凳复用 |
| 12 | wash | `pond`（A）/ `door` / `fruit`（待定） | `water, foam, dirt` | `sink, faucet`（池塘版） | 面向水面/水槽 | 待定：A 池塘边洗；B 新增公共水槽；C 保留动作水槽 |
| 13 | sit | `bench` / `stool` / `picnic` / `grass` | 无 | `chair` | 同桌时两人对坐 | 用 `sit_dangle / sit_floor` |
| 14 | stand | `plaza` / `grass` / `stairs` | 无 | `chair` | 面向镜头或动作对象 | 共享 stand 的椅子不合理，剥掉 |
| 15 | walk | `plaza` / `grass` / `stairs` | 无 | 无 | 沿路径方向 | 不额外加道具 |
| 16 | run | `plaza` / `grass` | `dust, speed` | 无 | 沿路径方向 | 不额外加道具 |
| 17 | jump | `plaza` / `grass` | `shadow` | 无 | 面向镜头 | 不额外加道具 |
| 18 | fly | `sky` | `cape`（可选） | `cloud` | 与天空飞鸟同域 | 天空已有云，剥 cloud；cape 可保留 |
| 19 | go | `door` | `backpack` | `door` | 面向门；共享 friend | 用场景门，不画第二扇门 |
| 20 | come | `door` | 无 | `door` | 面向门；共享 friend | 同上 |
| 21 | stop | `bus` | `light, pole` | `skid` | 面向公交 | 固定红绿灯在公交站 |
| 22 | find | `bush` / `stairs` | `magnifier, star` | `bush` | 面向草丛/台阶 | 用场景草丛 |
| 23 | give | `plaza` / `party` | `gift` | 无 | 面向朋友；镜像成对 | 共享 friend |
| 24 | help | `plaza` / `stairs` | `tears` | 无 | 面向朋友 | 共享 friend |
| 25 | clean | `plaza` / `stairs` | `broom, dirt` | 无 | 面向脏处 | 不额外加道具 |
| 26 | cut | `easel` / `plaza` | `paper, scissors` | 无 | 面向纸 | 画架桌有纸，优先画架桌 |
| 27 | dig | `grass`（土坑） | `shovel, dirt` | 无 | 面向土坑 | 不在沙坑/广场/家里挖；草地土坑合理 |
| 28 | ride | `bike` / `plaza` | `bikeFront, crank, spin` | 无 | 面向路径 | 动作自带自行车；场景车架做背景 |
| 29 | thank | `plaza` / `party` | 无 | 无 | 面向朋友 | 共享 friend |
| 30 | kick | `goal` | `ball, flying` | 无 | 面向球门 | 场景球门做目标 |
| 31 | welcome | `door` / `fruit` / `party` | `balloon` | `door` | 面向客人；共享 friend | 用场景门/摊位 |
| 32 | open | `door`（新增可开合门） | `twist` | `door`（动作门） | 面向门 | 门真正开合；不重复画门 |
| 33 | close | `door`（新增可开合门） | `wind` | `door`（动作门） | 面向门 | 同上 |
| 34 | roll | `grass` / `plaza` | `mat` | 无 | 沿路径方向 | 垫子可保留 |
| 35 | hug | `plaza` / `party` / `tree` | 无 | 无 | 面向朋友；镜像成对 | 共享 friend |
| 36 | kiss | `bench` / `tree` | `bear, blush` | 无 | 面向玩偶/伙伴 | 保留小熊玩偶 |
| 37 | swim | `pond` | `goggles`（可选） | `pool` | 面向池塘 | 池塘已有水/船/鸭；剥动作泳池 |
| 38 | lose | `plaza` / `grass` | `backpack, key` | 无 | 面向地面 | 不额外加道具 |
| 39 | start | `bus`（固定启动按钮） | `button, panel` | `car` | 面向公交 | 按下后公交车驶离；不加小车 |

---

## 4. 鸟的规范

### 4.1 画风

复用 `plaza-scene.js` 天空飞鸟的蓝白剪纸配色：

- 身体：`#fff8eb`
- 翅膀：`#8fd0ee` / `#6db9df`
- 喙：`#f0a13f`
- 描边：`#3b2b25`

**不要**再用 `shared/kits/props.js` 里的黄色 `bird: 'sit'`。旧鸟 prop 在所有渲染路径都剥掉。

### 4.2 三个状态

| 状态 | 用途 | 画面 |
|---|---|---|
| `perch` | 默认停在树上 | 收翅、脚抓树枝、尾羽下垂，身体略前倾 |
| `look` | `look` 动作 | 头左右小幅转动，眼睛跟随角色方向 |
| `sing` | `listen` 动作 | 张嘴、点头、尾巴轻摆，旁边冒 2–3 个音符 |

### 4.3 落点与层

- 每个 `under_tree` 锚点上方 110–130px 的树冠内。
- 鸟与树同属 back 层，随镜头一起平移；不另做屏幕固定层。
- 音符从鸟的位置飘向角色；`listen` 不再使用 `arcs` 指向收音机。

### 4.4 代码位置

- `plaza-scene.js`：新增 `pcPerchBird` def、`PlazaScene.perchBirdMarkup(state)`、`addPerchBird(worldX, y, state)`。
- `game.js`：只负责把 `look / listen` 绑定到 `tree`，并驱动状态。
- **不改 shared。**

---

## 5. 同桌、镜像与朝向

### 5.1 同桌槽位

- `table` / `stool` / `bench` / `picnic` 这类“共享面”定义两个对坐槽位。
- 槽位坐标来自场景锚点，不新造随机点。
- 树下新增一组 `pcTableSet`（两凳一桌），给“树下一张桌子两条凳子两个人坐着”用。

### 5.2 第二个人是谁

| 题型 | 第二个人 | 可点击 | 判定 |
|---|---|---|---|
| 名词关 | 纯互动伙伴 | 否 | 不参与 |
| 动词/综合关 | 真实干扰项（同动作不同名词） | 是 | 拍错提示 `That is rabbit` |

### 5.3 镜像

- 给 host 增加 `mirror`。
- 在角色 SVG 内绕锚点做 `translate(2*anchorX 0) scale(-1 1)`。
- 标签位置按 `2*a - original` 修正，保证气泡仍指着头。
- 点击区域不变；键盘 1–5 排序仍按屏幕 x。

### 5.4 朝向

- 给 host 增加 `yawOffset`（小幅 ±10–25°）或 `faceDir: 'left' | 'right' | 'auto'`。
- `auto` 根据互动对象（树/鸟/画架/球门/同桌）在角色左边还是右边决定镜像。
- 同桌两人强制相对。
- 共享 friend（`go / come / give / help / thank / welcome / hug`）继续用动作自带 friend；不额外生成第二个 game item。

### 5.5 桌子遮挡

- 同层覆盖道具容器（back / mid / front 各一个）。
- z-index 与角色同层（6 / 9 / 12），DOM 排在角色之后。
- 用 `<use href="#pcTableSet">` 或自绘桌沿压住角色腿部。
- 不改变场景层 z 顺序（back 1 / mid 8 / floor 10 / near 13）。

---

## 6. 道具策略

### 6.1 原则

- **场景物优先**：场景已有对象时，剥掉动作里重复的家具。
- **手持物保留**：burger / cup / ball / magnifier / gift / balloon / pencil / scissors / shovel / bike / key 等。
- **教学道具保留**：蝴蝶、星星、礼物、气球、放大镜等。
- **环境重复剥掉**：tree / table / chair / door / easel / canvas / pool / radio / tv / sofa / sink / faucet / cloud / sun / moon / clock / bird。

### 6.2 三条渲染路径都要过滤

1. rhythm clip：`renderHost` 的 `raw.props`。
2. local clip：`eatDeco / drinkDeco / zzzDeco` 等。
3. blend 路径：`res.sampleU / res.sampleL.props` 与 `BE.*PropsSvg`。

任何一条漏掉，都会出现太阳/月亮/旧鸟/收音机。

---

## 7. 去介词改造清单

### 7.1 UI

- 删除 `介词 Preposition` chip。
- 挑战模式文案：`连续 12 张，从名词→物品→动词递进。`
- 自由模式只留 `名词 Noun` / `动词 Verb`。
- 删除参考卡地点列 `#colPlace / #wPlace / #zPlace / #sep1 / #sep2`。
- 删除 `.wordCol.place` 等 CSS。

### 7.2 数据

- `PLACES` → `STAGES`（id / landmark / layer / kind / indoor）。
- 删除 `PLACE_VERBS`、`COMBOS` 的“名词×动词×地点”笛卡尔积。
- `INTERACTIVE_PROP` → `VERB_STAGE`。
- `normalizePlaceFor` → `stageFor(pose, noun, occupied)`。
- `validCombo` → `validStage(pose, stage)`。

### 7.3 题面与判定

- `ROUND_PLAN` 去掉 `place / full`：2 名词 + 2 物品 + 8 动作。
- `modeOf` 只保留 `noun / item / action`。
- `clueEn / clueZh` 不再拼地点。
- 气泡只显示 `noun` 或 `noun · verb`。
- `matches / specMatches / modeKey / placementKey / diffVariants / diffHint` 去掉地点维度。
- `assignSpots / needsSceneAnchor / layerOfPlace / blendFor / variantOf` 改为按 `stage` 工作。

---

## 8. 已确认的修正

| 条目 | 决定 | 落地 |
|---|---|---|
| 前景长凳 | **复用中层三条长凳** | 不新增前景长凳；`sleep / wake up` 用 `bed / bench`。 |
| look / listen | **不强制树+鸟** | 优先现有场景物；树+鸟是首选，不是唯一；不凭空造树/收音机。 |
| watch | **咖啡馆服务窗口电视** | 角色在门口/门阶坐下或站定，朝右看电视；剥动作沙发/电视。 |
| play | **固定秋千** | 草地/树下固定秋千；剥动作秋千框，座板/绳子可动。 |
| open / close | **新增可开合门** | 门真正开合；不重复画门。 |
| start | **公交站启动按钮** | 按下后公交车驶离；剥动作小车。 |
| stop | **公交站固定红绿灯** | 保留动作灯/pole；固定位置。 |
| sing | **派对桌 + 固定麦克风架** | 剥动作手持麦克风，避免两把。 |
| dig | **草地/泥土** | 不在沙坑/广场/家里挖；小土坑 + 铲子/土。 |
| kiss | **保留小熊玩偶** | 不改双人亲吻。 |
| wash | **仍待定** | A 池塘边洗（推荐，零新增）/ B 新增公共水槽 / C 保留动作水槽。 |

### 8.1 watch 室内电视可行性

**可行。** 场景里咖啡馆服务窗口已经有一块深色屏幕（local≈286,253 → worldX≈513, worldY≈262–298），可以当作电视：

- 角色放在咖啡馆门口/门阶 `in_the_house`（worldX≈369, ay≈366），**朝右**看向电视。
- 电视在角色头部高度（角色头顶约 266，电视 262–298），视线自然。
- 用 `watch` 的上半身（按遥控器/前倾）+ `sit` 或 `stand` 的下半身；剥掉动作自带 `sofa / tv`，`remote / popcorn` 作为手持物可选保留。
- 门口有一级台阶（local 116–216, y 334 → world 309–429, y 359），可以坐；也可以站着看。
- 如果实机看起来那块屏幕更像咖啡机，就在同一窗口补一个小电视，不加沙发。

### 8.2 新的待确认项（关卡模式）

1. **关卡模式是否新增“场景物点击”题型？**  
   `bed / pillow / blanket / lamp / moon / star / sand / shell / bucket / boat / sun / sky / beach / sea` 是固定场景物，只靠角色点击覆盖不了；需要可点击的场景热点。推荐：新增 `scene` 题型。
2. **Level 3 是否用“卧室近景/特写”？**  
   枕头/毯子/台灯在 360° 全景里很小；近景更清楚，但会改变“找遍广场”的玩法。推荐：Level 3 用咖啡馆卧室近景，其余关卡保持全景。
3. **Level 2 是否接受 6 个新动物 species？**  
   `pig / chicken / horse / sheep / cow / giraffe` 需要新画法；`giraffe` 长脖子成本最高。推荐：先做 pig / chicken / horse / sheep / cow，giraffe 用简化长颈版。
4. **Level 16 的 beach / sea 是否接受用池塘+沙坑岸边代替？**  
   推荐：把池塘+沙坑+小沙滩带作为 beach/sea/sand 的教学区；如果要真正的海岸，需要新增海岸场景。
5. **Level 2 的 big / small 是否用“同种动物大小对比”？**  
   推荐：同种动物 big（约 1.25×）vs small（约 0.75×），题面 `big pig` / `small pig`；这是最自然的教法。

---

## 9. 实现架构（代码阶段）

### 9.1 数据形状

```js
const STAGES = {
  bed:     { landmark: 'in_bedroom',       layer: 'back',  kind: 'bed',    indoor: true },
  bench:   { landmark: 'on_bench',         layer: 'mid',   kind: 'seat' },
  stool:   { landmark: 'on_stool',         layer: 'back',  kind: 'seat' },
  table:   { landmark: 'on_stool',         layer: 'back',  kind: 'seat', pair: 'table' },
  tree:    { landmark: 'under_tree',       layer: 'back',  kind: 'ground' },
  bush:    { landmark: 'by_bush',          layer: 'mid',   kind: 'ground' },
  grass:   { landmark: 'on_grass',         layer: 'back',  kind: 'ground' },
  soil:    { landmark: 'on_grass',         layer: 'back',  kind: 'ground', patch: 'soil' },
  plaza:   { landmark: 'on_plaza',         layer: 'front', kind: 'ground' },
  stairs:  { landmark: 'on_stairs',        layer: 'mid',   kind: 'ground' },
  door:    { landmark: 'in_front_of_house', layer: 'back', kind: 'ground', fixed: 'openable_door' },
  easel:   { landmark: 'by_easel',         layer: 'back',  kind: 'ground' },
  goal:    { landmark: 'by_goal',          layer: 'back',  kind: 'ground' },
  sandbox: { landmark: 'in_sandbox',       layer: 'back',  kind: 'ground' },
  pond:    { landmark: 'in_pond',          layer: 'back',  kind: 'water' },
  sky:     { landmark: 'in_sky',           layer: 'back',  kind: 'air' },
  party:   { landmark: 'by_party_table',   layer: 'back',  kind: 'ground', fixed: 'party_mic' },
  picnic:  { landmark: 'by_picnic',        layer: 'back',  kind: 'ground' },
  bike:    { landmark: 'by_bike_rack',     layer: 'back',  kind: 'ground' },
  bus:     { landmark: 'by_bus_stop',      layer: 'back',  kind: 'ground', fixed: 'traffic_light' },
  fruit:   { landmark: 'by_fruit_stall',   layer: 'back',  kind: 'ground' },
  lamp:    { landmark: 'by_lamp',          layer: 'mid',   kind: 'ground' },
  house:   { landmark: 'in_the_house',     layer: 'back',  kind: 'indoor', fixed: 'cafe_tv' },
  swing:   { landmark: 'under_tree',       layer: 'back',  kind: 'seat',   fixed: 'fixed_swing' }
};

const VERB_STAGE = {
  'wake-up': { stages: ['bed', 'bench'], strip: ['bed', 'blanket', 'clock', 'sun'], maxT: 0.62 },
  look:      { stages: ['tree', 'plaza', 'bus'], strip: ['tree', 'bird', 'sight'], actor: 'auto', preferredActor: 'perch_bird_look', face: 'auto' },
  see:       { stages: ['bush'], strip: ['bush'], keep: ['butterfly'], face: 'bush' },
  watch:     { stages: ['house'], strip: ['sofa', 'tv'], keep: ['remote', 'popcorn'], face: 'right' },
  listen:    { stages: ['tree', 'party', 'bus'], strip: ['radio', 'table', 'arcs'], actor: 'auto', preferredActor: 'perch_bird_sing', face: 'auto' },
  sing:      { stages: ['party'], strip: ['mic'], fixed: 'party_mic', face: 'mic' },
  play:      { stages: ['swing', 'grass', 'tree'], strip: ['swing'], fixed: 'fixed_swing', face: 'swing' },
  dig:       { stages: ['soil', 'grass'], keep: ['shovel', 'dirt'], face: 'soil' },
  open:      { stages: ['door'], strip: ['door'], keep: ['twist'], fixed: 'openable_door', face: 'door' },
  close:     { stages: ['door'], strip: ['door'], keep: ['wind'], fixed: 'openable_door', face: 'door' },
  start:     { stages: ['bus'], strip: ['car'], keep: ['button', 'panel'], fixed: 'bus_start_button', face: 'bus' },
  stop:      { stages: ['bus'], strip: ['skid'], keep: ['light', 'pole'], fixed: 'traffic_light', face: 'bus' }
  // ...
};
```

### 9.2 出题

- 先按题型抽 `noun + verb`。
- 用 `VERB_STAGE[verb].stages` 找可用舞台；按容量和已占槽位分配。
- 同一 `(noun, verb)` 场上唯一。
- 干扰项只差“谁”或“做什么”，不差地点。
- 舞台不足时换题，不硬塞。

### 9.3 渲染

- `renderRoundItems` 不再拼地点标签。
- `renderHost` 用 `h.stage` 选 `variantOf` 和 `PROP_POLICY`。
- `blendFor` 用 `stage.kind === 'seat'` 判断坐姿，不再看 `place.prop`。
- `layoutLabel` 支持镜像修正。

### 9.4 覆盖道具

- `stagePropsBack / Mid / Front` 三个容器，z-index 6 / 9 / 12。
- 容器在 DOM 里排在角色之后。
- 用 `<use href="#pcTableSet">` / `#pcBench` / `#pcDoor` / `#pcPerchBird`。
- 只做需要遮挡/固定的对象：桌沿、可开合门、固定秋千、固定麦克风、鸟。

---

## 10. 验收清单

### 10.1 自动

- `node --check I-Spy/js/game.js`
- `node --check I-Spy/js/plaza-scene.js`
- `node --check I-Spy/js/showcase.js`
- `node --check I-Spy/js/animals.js`
- `node --check I-Spy/js/action-adapter.js`
- 可选：`node --test I-Spy/tests/binding.test.cjs`

> 当前开发 shell 找不到 `node`；如果实现时仍然找不到，需要你提供 Node 路径，或用浏览器验证。

### 10.2 浏览器手测

- 菜单没有“介词”chip；练习/关卡模式可切换；12 张能走完。
- 每张题面只有名词/物品/动词；气泡不出现 `on / in / under`。
- `sleep / wake up` 在床或中层长凳；`look / listen` 优先树+鸟，也可用现有场景物；`see / find` 用场景草丛。
- `watch` 在咖啡馆服务窗口电视前，朝右看；`play` 在固定秋千上；`dig` 在草地土坑；`open / close` 门真正开合；`start` 后公交驶离；`stop` 在固定红绿灯旁；`sing` 在派对桌固定麦克风前。
- `draw / kick / swim / ride` 在对应场景物。
- 桌边两人对坐、朝向正确、镜像后气泡仍指头。
- 点错提示正确；提示镜头能转到目标。
- 不再出现太阳/月亮/闹钟/旧黄鸟/收音机/动作自带树/桌/椅/沙发/电视/秋千框。
- 关卡模式只出现所选关卡的词；练习模式保留全部动作/场景物。
- `showcase.html` 仍能打开（LANDMARKS/defs 兼容）。

---

## 11. 文件清单

| 文件 | 动作 |
|---|---|
| `I-Spy/ACTION_SCENE_BINDING.md` | 本文档（已修订） |
| `I-Spy/LEVEL_VOCAB_SCENE_MAP.md` | 新增：Level 2 / 3 / 16 单词 × 场景实现 |
| `I-Spy/js/game.js` | 主要改造：数据模型、出题、渲染、道具策略、同桌/镜像、练习/关卡模式 |
| `I-Spy/js/animals.js` | Level 2 新动物 species（pig / chicken / horse / sheep / cow / giraffe） |
| `I-Spy/js/plaza-scene.js` | 新增 landmarks、perch bird / 门 / 固定秋千 / 麦克风 / 夜景 / 沙滩 defs/API |
| `I-Spy/index.html` | 删除地点列，改菜单文案，加练习/关卡选择 |
| `I-Spy/css/game.css` | 删除地点样式，加 stage prop/actor/场景热点样式 |
| `I-Spy/tests/binding.test.cjs` | 可选新增 |
| `I-Spy/js/showcase.js` | 原则上不改，只验证兼容 |
| `shared/**` | **不改** |

---

## 12. 确认方式

第 8 节的 11 个动作修正已按你的回复写入；`wash` 仍待定。  
第 8.2 节是**关卡模式**的 5 个新问题；关卡词汇的逐项实现见 `LEVEL_VOCAB_SCENE_MAP.md`。  
你确认这两份文档后，我再进入代码阶段：先改数据模型和去介词，再改场景绑定、鸟、同桌/镜像、练习/关卡模式。

---

## 13. 练习模式 vs 关卡模式

### 13.1 练习模式（Practice）

- 保留现在“多样动作 + 多样场景物”的自由玩法。
- 词库：全部名词 / 物品 / 动词（以及后续可加的形容词）。
- 场景：完整 360° 小镇广场，所有动作和场景物都可能出现。
- 玩法：自由选择词性，连续练习不限张数；不计时、不扣命。
- 目的：熟悉操作、听词、拍照，不作为关卡进度。

### 13.2 关卡模式（Level）

- 入口先选关卡：Level 2 / Level 3 / Level 16。
- **只出现所选关卡的词**：目标词和干扰词都来自该关卡的词表；场景里的“陪衬角色/动作”可以是任何动作，但不作为可点击目标，除非它也是该关卡词。
- 每关 12 张，完成后记录该关进度；可以重复玩。
- 目的：把课堂教学词汇在场景里复现，形成“听到词 → 在场景里找到它”的闭环。

### 13.3 关卡包数据形状

```js
const LEVEL_PACKS = {
  2: {
    title: 'Level 2 · 农场动物与大小',
    words: ['pig','chicken','horse','rabbit','big','small','sheep','cow','giraffe'],
    types: ['animal','adjective'],
    scene: 'farm-day',
    stagingActions: ['stand','walk','eat','run','jump']
  },
  3: {
    title: 'Level 3 · 夜晚与卧室',
    words: ['night','moon','star','bed','pillow','blanket','lamp','hug','kiss','sleep'],
    types: ['sceneObject','verb','timeOfDay'],
    scene: 'night-bedroom',
    stagingActions: ['hug','kiss','sleep','sit']
  },
  16: {
    title: 'Level 16 · 海滩与玩耍',
    words: ['play','beach','sea','sand','shell','bucket','boat','sun','dig','sky'],
    types: ['verb','sceneObject'],
    scene: 'beach-pond',
    stagingActions: ['play','dig','walk','run','jump']
  }
};
```

### 13.4 目标类型

| 类型 | 例子 | 点击对象 | 判定 |
|---|---|---|---|
| `animal` | pig / cow / giraffe | 角色 | 物种匹配 |
| `adjective` | big / small | 角色 | 物种 + 尺寸匹配 |
| `sceneObject` | bed / pillow / moon / sand / boat | 场景热点 | 热点 id 匹配 |
| `verb` | sleep / hug / play / dig | 角色 | 动作匹配（可限定唯一角色） |
| `heldItem` | shell / bucket（可选） | 角色 | 手持物匹配 |

### 13.5 场景热点

- `SCENE_TARGETS`：`id / word / zh / layer / worldX / worldY / hitW / hitH / highlight`。
- 热点是透明可点击 DOM，和角色一样随镜头平移。
- 提示/拍错时高亮热点；镜头可 pan 到它。
- 固定物体（bed / pillow / blanket / lamp / moon / star / sand / shell / bucket / boat / sun / sky / beach / sea）必须用热点，不能只靠角色点击。

### 13.6 关卡场景配置

| 关卡 | 场景 | 现有资产 | 需要新增 |
|---|---|---|---|
| Level 2 | 白天草坪/广场 | 草地、广场、池塘、沙坑、树 | 6 个动物 species；big/small 尺寸系统 |
| Level 3 | 夜晚咖啡馆卧室近景 | 床、枕头、毯子、台灯、卧室切面 | 夜景 overlay、月亮/星星、场景热点、近景取景 |
| Level 16 | 白天池塘/沙坑海滩角 | 沙坑、贝壳、桶、池塘、小船、太阳、天空 | 小沙滩带、固定秋千、草地土坑、场景热点 |

### 13.7 与去介词的关系

- 关卡模式同样不教介词；`bed / sand / sea` 等是名词目标，不是“在……上/里”的介词教学。
- 场景热点只显示单词，不显示 `on / in / under`。
- 关卡模式的位置由关卡场景固定，不参与判定。

> 逐词实现见 `LEVEL_VOCAB_SCENE_MAP.md`。
