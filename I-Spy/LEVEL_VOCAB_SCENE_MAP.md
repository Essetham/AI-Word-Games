# I-Spy 关卡词汇 × 场景实现

> 版本：2026-12-07  
> 范围：Level 2 / Level 3 / Level 16；只改 `I-Spy/`，不改 `shared/`。  
> 状态：设计稿。先确认本表与 `ACTION_SCENE_BINDING.md` 第 8.2 节的 5 个问题，再进入代码。

## 0. 结论速览

| 关卡 | 单词数 | 现有可直接用 | 需要新增/改造 | 最大成本 |
|---|---|---|---|---|
| Level 2 | 9 | `rabbit`；草地/广场/池塘/沙坑/树 | 6 个动物 species（pig / chicken / horse / sheep / cow / giraffe）+ big/small 尺寸系统 | 6 个动物画法，giraffe 长脖子最高 |
| Level 3 | 10 | `bed / pillow / blanket / lamp`（咖啡馆二楼卧室）+ `hug / kiss / sleep` 动作 | 夜景 overlay、moon/star、场景热点、卧室近景取景 | 夜景 + 近景取景 |
| Level 16 | 10 | `sand / shell / bucket / boat / sun / sky`（沙坑/池塘/天空）+ `play / dig` 动作 | 固定秋千、草地土坑、小沙滩带、场景热点；`beach / sea` 语义扩展 | beach/sea 的场景语义 |

**一句话：** Level 3 和 Level 16 大部分能用现有场景物；Level 2 的主要工作量是 6 个新动物。所有关卡仍然只考“听到的词”，不考介词。

---

## 1. 关卡模式怎么出题

### 1.1 与练习模式的分工

- **练习模式**：完整 360° 广场，全部名词/物品/动词，自由练习。
- **关卡模式**：先选 Level 2 / 3 / 16；目标词和干扰词只来自该关卡词表；每关 12 张；完成后记录进度。
- 场景里的陪衬角色可以继续做任意动作，但**只有该关卡的词**会成为可点击目标或干扰项。

### 1.2 目标类型

| 类型 | 用于 | 点击对象 | 例子 |
|---|---|---|---|
| `animal` | Level 2 | 角色 | pig / cow / giraffe |
| `adjective` | Level 2 | 角色 | big pig / small sheep |
| `sceneObject` | Level 3 / 16 | 场景热点 | bed / pillow / moon / sand / boat |
| `verb` | Level 3 / 16 | 角色 | sleep / hug / play / dig |
| `heldItem` | 可选 | 角色 | shell / bucket（如果不想做场景热点） |

### 1.3 场景热点

固定物体（bed / pillow / blanket / lamp / moon / star / sand / shell / bucket / boat / sun / sky / beach / sea）需要 `SCENE_TARGETS`：

```js
const SCENE_TARGETS = {
  bed:     { word: 'bed',     zh: '床',   layer: 'back', worldX: 368, worldY: 145, hitW: 100, hitH: 60 },
  pillow:  { word: 'pillow',  zh: '枕头', layer: 'back', worldX: 347, worldY: 130, hitW: 50,  hitH: 32 },
  blanket: { word: 'blanket', zh: '毯子', layer: 'back', worldX: 384, worldY: 145, hitW: 60,  hitH: 36 },
  lamp:    { word: 'lamp',    zh: '台灯', layer: 'back', worldX: 422, worldY: 135, hitW: 40,  hitH: 50 },
  // ...
};
```

- 热点是透明可点击 DOM，和角色一样随镜头平移。
- 提示/拍错时高亮热点；镜头可 pan 到它。
- 小物体（pillow / blanket / shell）用比实际画大一圈的 hit area，保证孩子点得到。

---

## 2. Level 2：pig, chicken, horse, rabbit, big, small, sheep, cow, giraffe

### 2.1 场景

- **场景**：白天草坪 + 广场 + 池塘边；不新建农场建筑。
- **落点**：`grass` / `plaza` / `pond` 边 / `tree` 下；动物在草地上站、走、吃、跑、跳。
- **陪衬**：现有树、长凳、池塘、沙坑、小路；不需要谷仓。
- **题面**：`pig`、`big pig`、`small sheep` 等；只考动物和大小。

### 2.2 逐词实现

| 单词 | 词性 | 现有资产 | 场景落点 | 实现方式 | 新增/改造 | 难度 | 备注 |
|---|---|---|---|---|---|---|---|
| **pig** | 名词/动物 | 无 | 草地/广场 | 新 `pig` species：粉色皮毛、圆/垂耳、猪鼻、卷尾；用现有 chibi 骨架 | 新 species（snout/ears/tail） | 中 | 复用 `tail:'curl'`；猪鼻用新 `snout:'pig'`。 |
| **chicken** | 名词/动物 | 鸟的 `birdFigure` | 草地 | 新 `chicken` species：白/黄身体、红鸡冠、橙喙、小翅膀；复用 birdFigure 的鸟形 | 新 species + 鸡冠 | 中 | 可走 `birdFigure` 分支；不要用旧黄鸟 prop。 |
| **horse** | 名词/动物 | 无 | 草地/广场 | 新 `horse` species：棕色、鬃毛、长口鼻、细尾；用现有 chibi 骨架 | 新 species + 鬃毛/长鼻 | 中 | 跑/走动作直接复用。 |
| **rabbit** | 名词/动物 | `bunny` 已有 | 草地 | 直接复用 `bunny`；站/走/跳 | 无 | 易 | 现有 NOUNS 已含 rabbit。 |
| **big** | 形容词 | 无 | 同种动物旁 | 同一 species 的 `size:'big'`，整体约 1.25×；题面 `big pig` | 形容词/尺寸系统 | 中 | 与 small 成对出现，干扰项只差尺寸或物种。 |
| **small** | 形容词 | 无 | 同种动物旁 | 同一 species 的 `size:'small'`，整体约 0.75×；题面 `small sheep` | 形容词/尺寸系统 | 中 | 尺寸只影响渲染和判定，不影响动作锚点。 |
| **sheep** | 名词/动物 | 无 | 草地 | 新 `sheep` species：白色蓬松毛、圆耳、奶油脸、球尾；用现有 chibi 骨架 | 新 species + 蓬松轮廓 | 中 | 可复用 bear 的圆身 + 锯齿边。 |
| **cow** | 名词/动物 | 无 | 草地 | 新 `cow` species：白底黑斑、角、宽口鼻、细尾带毛；用现有 chibi 骨架 | 新 species + 角/斑 | 中 | 角用两个小三角；斑点用椭圆。 |
| **giraffe** | 名词/动物 | 无 | 草地/广场 | 新 `giraffe` species：黄/橙底、斑点、长脖子、小角、长腿；用现有 chibi 骨架 + 脖子拉伸 | 新 species + 长颈 | 高 | 长脖子需要在 I-Spy 内加 `neck` 缩放；最高成本项。 |

### 2.3 Level 2 的出题建议

- 先做 `pig / chicken / horse / sheep / cow / rabbit`，`giraffe` 用简化长颈版。
- `big/small` 用**同种动物大小对比**：同屏放一只 big pig 和一只 small pig，题面 `big pig`；干扰项可以是 small pig 或 big cow。
- 动物动作只用 `stand / walk / eat / run / jump` 做舞台，不作为关卡词；题面只考动物/大小。
- 场景不新增农场建筑；草地/广场/池塘边已经足够。

---

## 3. Level 3：night, moon, star, bed, pillow, blanket, lamp, hug, kiss, sleep

### 3.1 场景

- **场景**：夜晚的咖啡馆二楼卧室（近景）或 360° 咖啡馆扇区。
- **现有资产**：床、枕头、毯子、床头灯、墙钟、切开的卧室、阳台。
- **夜景**：深蓝天空、月亮、星星、灯光变暖；太阳隐藏。
- **题面**：`bed`、`pillow`、`moon`、`sleep`、`hug`、`kiss` 等；只考 Level 3 词。
- **角色**：`sleep` 在床上；`hug / kiss` 在床边/长凳；角色 species 可以是任意陪衬，不作为关卡词。

### 3.2 逐词实现

| 单词 | 词性 | 现有资产 | 场景落点 | 实现方式 | 新增/改造 | 难度 | 备注 |
|---|---|---|---|---|---|---|---|
| **night** | 名词/时间 | 白天场景 | 整个 Level 3 场景 | 夜景 overlay：深蓝天空、隐藏太阳、月亮/星星、灯光变暖 | 夜景 API/overlay | 中 | 只影响 Level 3；练习模式仍白天。 |
| **moon** | 名词 | 无 | 夜空 | 新剪纸月亮（弯月/满月）+ 可点击热点 | 新 moon def/热点 | 易-中 | 放在天空右上/左上，避开太阳位置。 |
| **star** | 名词 | 无 | 夜空 | 5–8 颗剪纸星星 + 可点击热点 | 新 star def/热点 | 易 | 可复用 `find` 的星星路径，但不要用动作 prop。 |
| **bed** | 名词 | 咖啡馆二楼小床（已有） | 卧室 | 可点击热点；`sleep` 的落点 | 热点 + 近景 | 易 | 床已画在切开的卧室里；`in_bedroom` 的 ay 需按床面调到约 145–155，不能直接用地板 170。 |
| **pillow** | 名词 | 卧室枕头（已有） | 卧室床头 | 可点击热点 | 热点 + 近景 | 易 | 很小，hot area 要放大。 |
| **blanket** | 名词 | 卧室毯子（已有） | 卧室床上 | 可点击热点 | 热点 + 近景 | 易 | 很小，hot area 要放大。 |
| **lamp** | 名词 | 床头灯（已有）；路灯也可 | 卧室床头 | 可点击热点；优先床头灯 | 热点 | 易 | 床头灯比路灯更贴 Level 3。 |
| **hug** | 动词 | 现有动作（friend） | 卧室/长凳/床边 | 两个角色拥抱；共享 friend | 无 | 易 | 角色 species 可任意；题面只考 hug。 |
| **kiss** | 动词 | 现有动作（小熊玩偶） | 卧室/长凳/床边 | 保留小熊玩偶 | 无 | 易 | 你已确认保留小熊。 |
| **sleep** | 动词 | 现有动作 | 床/长凳 | 床上用共享睡姿；夜景；zzz | 无 | 易 | 不出现动作自带月亮/被子。 |

### 3.3 Level 3 的出题建议

- 推荐**卧室近景**：镜头框住咖啡馆二楼切开的卧室，床/枕头/毯子/台灯足够大，孩子点得到。
- 如果保持 360° 全景：给 bed/pillow/blanket/lamp 加放大的透明热点，并在提示时 pan 到咖啡馆扇区。
- 夜景只用于 Level 3；练习模式保持白天，避免孩子混淆。
- `night / moon / star` 是场景/时间词，不做角色动作；`hug / kiss / sleep` 是动作词，点角色。

---

## 4. Level 16：play, beach, sea, sand, shell, bucket, boat, sun, dig, sky

### 4.1 场景

- **场景**：白天池塘 + 沙坑 + 小沙滩带（“海滩角”）。
- **现有资产**：池塘、水波、睡莲、鸭子、小鱼、小船、沙坑、桶、铲子、贝壳、草地、太阳、天空。
- **新增**：小沙滩带、固定秋千、草地土坑、场景热点。
- **题面**：`sand`、`shell`、`boat`、`sun`、`sky`、`play`、`dig` 等；只考 Level 16 词。

### 4.2 逐词实现

| 单词 | 词性 | 现有资产 | 场景落点 | 实现方式 | 新增/改造 | 难度 | 备注 |
|---|---|---|---|---|---|---|---|
| **play** | 动词 | 现有动作（秋千） | 草地/树下 | 固定秋千：框固定，座板/绳子随动作摆动 | 固定秋千 + 剥动作秋千框 | 中 | 秋千不再凭空出现。 |
| **beach** | 名词 | 沙坑 + 池塘岸边 | 沙坑/池塘之间 | 小沙滩带 + 可点击热点；可加一条沙滩巾/小伞 | 小沙滩带/热点 | 中 | 复用现有沙坑和池塘，不新增大海。 |
| **sea** | 名词 | 池塘（唯一水域） | 池塘 | 池塘作为“海”；可加一条更宽的水带/蓝色背景 | 可选水带扩展 + 热点 | 中-高 | 语义折中：池塘较小；如果要真海，需新增海岸场景。 |
| **sand** | 名词 | 沙坑（已有） | 沙坑 | 可点击热点 | 热点 | 易 | 沙坑就是 sand。 |
| **shell** | 名词 | 沙坑贝壳（已有） | 沙坑 | 可点击热点；可放大一颗贝壳 | 热点 | 易 | 贝壳很小，hot area 放大。 |
| **bucket** | 名词 | 沙坑桶（已有） | 沙坑 | 可点击热点 | 热点 | 易 | 桶已画在沙坑里。 |
| **boat** | 名词 | 池塘小船（已有） | 池塘 | 可点击热点 | 热点 | 易 | 船已画在池塘里。 |
| **sun** | 名词 | 天空太阳（已有） | 天空 | 可点击热点 | 热点 | 易 | Level 16 用白天；Level 3 才换月亮。 |
| **dig** | 动词 | 现有动作（铲子/土） | 草地土坑 | 草地上的小土坑；铲子/土落在土坑 | 土坑 + 剥沙坑绑定 | 易 | 不在灰色广场/家里/沙坑挖。 |
| **sky** | 名词 | 天空（已有） | 天空 | 大范围可点击热点 | 热点 | 易 | hit area 覆盖上半屏，避免点不到。 |

### 4.3 Level 16 的出题建议

- 把池塘 + 沙坑 + 小沙滩带做成“海滩角”：沙、贝壳、桶、船、水都在同一扇区，孩子一转镜头就能看到。
- `beach / sea` 是语义扩展：先用池塘+沙坑岸边；如果确认要“真正的海”，再新增海岸背景。
- `play` 的固定秋千放在草地/树下，靠近海滩角但不挡镜头；框固定，座板/绳子动。
- `dig` 用草地土坑；沙坑保留给 `sand / shell / bucket`。
- `sun / sky` 用大热点；`sun` 在天空右上，`sky` 覆盖整个上半屏。

---

## 5. 资产清单

### 5.1 现有可直接用

- 动物：`rabbit`（bunny）。
- 动作：`hug / kiss / sleep / play / dig`。
- 场景：草地、广场、台阶、池塘、小船、沙坑、贝壳、桶、太阳、天空、咖啡馆二楼卧室、床、枕头、毯子、床头灯、派对桌、咖啡馆服务窗口电视、公交站、公交。

### 5.2 需要新增/改造

| 资产 | 用于 | 类型 | 说明 |
|---|---|---|---|
| 6 个动物 species | Level 2 | 角色画法 | pig / chicken / horse / sheep / cow / giraffe；giraffe 最高成本。 |
| big/small 尺寸系统 | Level 2 | 渲染/判定 | 同种动物 1.25× / 0.75×；题面 `big pig` / `small sheep`。 |
| 夜景 overlay | Level 3 | 场景 | 深蓝天空、隐藏太阳、月亮/星星、暖灯。 |
| moon / star | Level 3 | 场景物 | 剪纸月亮/星星 + 热点。 |
| 场景热点 | Level 3 / 16 | 交互 | bed / pillow / blanket / lamp / moon / star / sand / shell / bucket / boat / sun / sky / beach / sea。 |
| 固定秋千 | Level 16 | 场景物 | 框固定，座板/绳子动。 |
| 草地土坑 | Level 16 | 场景物 | dig 用；不在沙坑/广场/家里。 |
| 小沙滩带 | Level 16 | 场景物 | 沙坑/池塘岸边；beach/sea 的视觉支撑。 |
| 可开合门 | 练习/关卡 | 场景物 | open/close 用；已确认。 |
| 公交启动按钮 | 练习/关卡 | 场景物 | start 用；按下后公交驶离。 |
| 固定红绿灯 | 练习/关卡 | 场景物 | stop 用。 |
| 派对麦克风架 | 练习/关卡 | 场景物 | sing 用。 |

### 5.3 不改

- `shared/actions/keyframes.js`、`shared/kits/props.js`、`shared/viewer/*`：**不改**。
- 所有新动物/场景物/热点都在 `I-Spy/` 内实现。

---

## 6. 需要你确认的 5 个问题

1. **关卡模式是否新增“场景物点击”题型？**  
   推荐：是。否则 bed/pillow/blanket/lamp/moon/star/sand/shell/bucket/boat/sun/sky/beach/sea 无法覆盖。
2. **Level 3 是否用“卧室近景/特写”？**  
   推荐：是。枕头/毯子/台灯在全景里太小。
3. **Level 2 是否接受 6 个新动物 species？**  
   推荐：先做 pig / chicken / horse / sheep / cow，giraffe 用简化长颈版。
4. **Level 16 的 beach / sea 是否接受用池塘+沙坑岸边代替？**  
   推荐：是。若要真正的海，需要新增海岸场景。
5. **Level 2 的 big / small 是否用“同种动物大小对比”？**  
   推荐：是。题面 `big pig` / `small sheep`，同屏放大小两只。

---

## 7. 验收清单

### Level 2

- `pig / chicken / horse / rabbit / sheep / cow / giraffe` 都能出现在草地/广场。
- `big / small` 同种动物大小对比可点、可判定。
- 不出现 Level 2 以外的目标词。
- 动物动作只是舞台，不作为题面。

### Level 3

- 夜景生效：太阳隐藏、月亮/星星出现、灯光变暖。
- `bed / pillow / blanket / lamp` 热点可点；近景或放大 hit area 有效。
- `hug / kiss / sleep` 动作正确；`kiss` 保留小熊；`sleep` 在床上。
- 不出现 Level 3 以外的目标词；不出现动作自带月亮/被子。

### Level 16

- 固定秋千在草地/树下；`play` 不再凭空出现秋千。
- `dig` 在草地土坑；不在沙坑/广场/家里。
- `sand / shell / bucket / boat / sun / sky` 热点可点。
- `beach / sea` 用池塘+沙坑岸边；小沙滩带可见。
- 不出现 Level 16 以外的目标词。

### 全局

- 练习模式保留全部动作/场景物；关卡模式只出现所选关卡词。
- 所有题面/气泡不出现 `on / in / under`。
- `showcase.html` 仍能打开。
- 只改 `I-Spy/`，不改 `shared/`。
