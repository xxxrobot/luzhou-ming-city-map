// 清代庐州府城（嘉庆八年，1803）示意复原 —— 空间数据与文案
// 坐标约定：x 向东，z 向南，y 向上；平面 1 单位约合 12 米。
// 城郭、七门、金斗河、九曲水、内湖与街道骨架，直接以清嘉庆八年（1803）《合肥县傅郭城图》为主要底图；
// 断代即嘉庆八年。清代新增/重修的贡院、天后宫，第二轮再据清志与寺观名录补入34处城内建筑；
// 清人习称的窦家池、鼓楼、奎楼据清代文献改写，
// 明万历图只作历史沿革对照，不再作为本地图的建筑布局底图。
import { RECENT_SITES, RECENT_SOURCES } from './recent-sites.js';
import { QING_OVERRIDES, QING_TOUR, QING_TIMELINE } from './qing-data.js';

export const WORLD = {
  unitMeters: 12,
  period: '清嘉庆八年',
  year: 1803,
  terrain: { minX: -215, maxX: 215, minZ: -170, maxZ: 170, radius: 30 },
  camera: {
    overview: { target: [0, 0, 4], position: [158, 318, 356] },
    minDistance: 55,
    maxDistance: 920,
  },
  opening: { target: [0, 0, 0], position: [320, 470, 560] },
};

export const CITY_RING = [
  { x: -80, z: -77, corner: true },
  { x: -54, z: -86 },
  { x: -22, z: -90 },
  { x: 15, z: -89, gate: 'gongchen' },
  { x: 47, z: -88 },
  { x: 80, z: -92, corner: true },
  { x: 102, z: -48, gate: 'weiwu' },
  { x: 107, z: -22 },
  { x: 104, z: 16, gate: 'shiyong' },
  { x: 102, z: 34, waterGate: 'shuiguanEast' },
  { x: 96, z: 53 },
  { x: 80, z: 70, corner: true },
  { x: 36, z: 87, gate: 'nanxun' },
  { x: 4, z: 88 },
  { x: -18, z: 86, gate: 'desheng' },
  { x: -58, z: 76, corner: true },
  { x: -101, z: 18, gate: 'xiping' },
  { x: -106, z: -10 },
  { x: -102, z: -36, gate: 'shuixi' },
  { x: -101, z: -49, waterGate: 'shuiguanWest' },
];

export const WALL = {
  height: 2.35,
  thickness: 0.86,
  parapetHeight: 0.28,
  merlonWidth: 0.26,
  merlonHeight: 0.24,
  merlonGap: 0.34,
  bermHeight: 0.08,
};

export const GATE_SPECS = {
  gongchen: {
    id: 'gongchen', name: '拱辰门', alias: '北门', gap: 4.6, width: 9.4, depth: 3.0, baseHeight: 2.7,
    floors: 1, bays: 3, roof: 'hip', bridge: 'stone', bridgeSpan: 8.0, bridgeWidth: 2.7,
  },
  weiwu: {
    id: 'weiwu', name: '威武门', alias: '大东门', gap: 5.6, width: 11.6, depth: 3.5, baseHeight: 3.0,
    floors: 2, bays: 5, roof: 'hip', bridge: 'wood', bridgeSpan: 10.0, bridgeWidth: 3.2,
    bailey: { width: 15.0, depth: 3.4, outerWidth: 7.4, outerDepth: 2.3, outerHeight: 2.1, outerTower: true },
    flags: true,
  },
  shiyong: {
    id: 'shiyong', name: '时雍门', alias: '小东门', gap: 4.8, width: 9.8, depth: 3.1, baseHeight: 2.7,
    floors: 1, bays: 3, roof: 'hip', bridge: 'stone', bridgeSpan: 9.2, bridgeWidth: 2.9,
    bailey: { width: 12.2, depth: 2.5, outerWidth: 6.6, outerDepth: 2.0, outerHeight: 2.0, outerTower: true },
  },
  desheng: {
    id: 'desheng', name: '德胜门', alias: '大南门 · 喜门', gap: 5.0, width: 10.4, depth: 3.1, baseHeight: 2.75,
    floors: 2, bays: 3, roof: 'hip', bridge: 'stone', bridgeSpan: 8.6, bridgeWidth: 2.8,
  },
  nanxun: {
    id: 'nanxun', name: '南薰门', alias: '小南门 · 南门', gap: 4.5, width: 9.4, depth: 2.9, baseHeight: 2.65,
    floors: 1, bays: 3, roof: 'hip', bridge: 'stone', bridgeSpan: 8.8, bridgeWidth: 2.6,
  },
  xiping: {
    id: 'xiping', name: '西平门', alias: '大西门', gap: 4.9, width: 10.2, depth: 3.1, baseHeight: 2.75,
    floors: 2, bays: 3, roof: 'hip', bridge: 'stone', bridgeSpan: 8.6, bridgeWidth: 2.8,
  },
  shuixi: {
    id: 'shuixi', name: '水西门', alias: '水西关', gap: 4.4, width: 9.0, depth: 2.9, baseHeight: 2.65,
    floors: 1, bays: 3, roof: 'hip', bridge: 'stone', bridgeSpan: 8.8, bridgeWidth: 2.6,
  },
};

export const WATER_GATES = {
  shuiguanWest: {
    id: 'shuiguanWest', name: '水关', alias: '金斗河入城', width: 3.6, depth: 2.6, height: 2.5,
    normal: [-1, 0.08],
  },
  shuiguanEast: {
    id: 'shuiguanEast', name: '水关', alias: '金斗河出城', width: 3.6, depth: 2.6, height: 2.5,
    normal: [1, -0.02],
  },
};

export const MOAT = { inner: 8.0, outer: 13.6 };

export const WATERWAYS = {
  jindou: [
    [-101, -49], [-88, -55], [-70, -58.4], [-45, -59], [-20, -60], [15, -59],
    [35, -59], [50, -56.6], [60, -51], [70, -38], [80, -19], [88, 1],
    [94, 22], [102, 34],
  ],
  jindouWidth: 2.5,
  // 九曲水：嘉庆《合肥县志·山水志》记“在德胜门内，汇城西诸水，东过廻龙、永乐、会仙、
  // 赤阑、聚仙五桥，折北过升仙、洛水、和平、指挥四桥，至藏舟浦入金斗河”。
  // 这里按旧志桥序和今益民街—六安路一带的桥址作示意拟合；河身很窄，名为水而形如溪。
  jiuqu: [
    [-34, 73], [-31, 68.5], [-27.5, 64.8], [-24, 61.2], [-20.5, 59], [-17, 57.6],
    [-13, 56.2], [-7.5, 54.5], [-4.5, 54], [-1.5, 53.3], [1.2, 52.6], [4.0, 51.8],
    [6.6, 49.2], [8.2, 46.8], [8.3, 43.8], [7.1, 40], [5.2, 34.5], [3.1, 30.0],
    [2.2, 25], [0.4, 18], [-1.4, 10], [-2.5, 2], [-3.2, -6], [-3.3, -14], [-3.5, -22],
    [-3.8, -30], [-4.2, -38], [-4.6, -46], [-4.9, -54], [-5.0, -59.3],
  ],
  jiuquWidth: 1.15,
  westMain: [
    [-215, -68], [-180, -63], [-150, -60], [-127, -57], [-114, -55], [-101, -49],
  ],
  westTributary: [
    [-205, -110], [-180, -92], [-160, -79], [-142, -70], [-127, -57],
  ],
  feishuiWidth: 7.0,
  // 南淝河干流不是城东另有一条河，而是从西北来、沿北护城河向东，再顺东护城河南下；
  // 过大东门（威武门）后不久便折向东方流出，并非从城东南角出濠。北、东两段环城水面本身就是干流。
  // 干流在环城水带内的那一段由 buildMoat 的连续水面承担，这里只画入濠前与出濠后的两截。
  feishuiUpstream: [
    [-215, -126], [-190, -114], [-165, -106], [-140, -101], [-120, -97], [-105, -94], [-94, -91], [-82, -88],
  ],
  feishuiDownstream: [
    [114.5, -40], [124, -38], [136, -35], [150, -32], [166, -29], [182, -26], [198, -22], [215, -18],
  ],
  // 两条城外支流仍只作大致来水方向与汇流位置示意，不照搬今水库、堤防和精确河口。
  // 四里河自西北来，在城西北外汇入南淝河上游；板桥河自北来，于城东北汇入北护城河偏东段（即干流）。
  silihe: [
    [-205, -164], [-188, -153], [-170, -142], [-154, -131], [-142, -120], [-133, -109], [-130, -99],
  ],
  siliheWidth: 3.0,
  banqiaohe: [
    [108, -172], [109, -158], [111, -145], [112, -132], [111, -120], [106, -110],
    [98, -104], [90, -102], [82, -103],
  ],
  banqiaoheWidth: 3.0,
  // 包河不是城外的独立湖塘：它是南薰门外偏东、城东南段护城河水面局部展宽的河湾，
  // 香花墩（包公书院）是这湾活水当中的沙洲。河湾直接与护城河连成一体，旧稿的引水沟已撤去。
  jiuquBridges: [
    { id: 'huilong', name: '廻龙桥', x: -27.5, z: 64.8, span: 2.6, width: 1.45, rotation: 0.88 },
    { id: 'yongle', name: '永乐桥', x: -17.0, z: 57.6, span: 2.5, width: 1.35, rotation: 0.36 },
    { id: 'huixian', name: '会仙桥', x: -7.5, z: 54.5, span: 2.5, width: 1.35, rotation: 0.25 },
    { id: 'chilan', name: '赤阑桥', x: -1.5, z: 53.3, span: 2.5, width: 1.32, rotation: 0.24 },
    { id: 'juxian', name: '聚仙桥', x: 4.0, z: 51.8, span: 2.5, width: 1.35, rotation: 0.56 },
    { id: 'shengxian', name: '升仙桥', x: 8.2, z: 46.8, span: 2.6, width: 1.38, rotation: 1.27 },
    { id: 'luoshui', name: '洛水桥', x: 3.1, z: 30.0, span: 2.6, width: 1.45, rotation: 1.88 },
    { id: 'heping', name: '和平桥', x: -3.3, z: -14.0, span: 2.6, width: 1.5, rotation: 1.61 },
    { id: 'zhihui', name: '指挥桥', x: -4.9, z: -54.0, span: 2.6, width: 1.5, rotation: 1.61 },
  ],
  jindouBridges: [
    { id: 'fengshuang', name: '凤凰桥', x: -10, z: -60, type: 'stone', span: 3.3, width: 1.5, rotation: 0 },
    { id: 'zhenhuai', name: '镇淮桥', x: 15, z: -59, type: 'stone', span: 3.4, width: 1.8, rotation: 0 },
    { id: 'huizheng', name: '惠政桥', x: 35, z: -59, type: 'stone', span: 3.4, width: 1.8, rotation: 0 },
    { id: 'jiushi', name: '九狮桥', x: 57, z: -52.2, type: 'stone', span: 3.4, width: 1.8, rotation: -0.51 },
    { id: 'fuqiao', name: '浮桥', x: 80, z: -19, type: 'pontoon', span: 3.8, width: 1.5, rotation: -0.84 },
  ],
};

export const ROADS = [
  {
    id: 'suzhou', name: '北门大街', modern: '宿州路', kind: 'street', primary: true, width: 2.25,
    points: [[15, -89], [15, -59], [15, -54], [15, -20], [15, 30], [15, 58]],
  },
  {
    id: 'huaibe', name: '东门大街', modern: '淮河路', kind: 'street', primary: true, width: 2.15,
    points: [[-90, -54], [-45, -54], [15, -54], [38, -54], [56, -52], [76, -49], [102, -46]],
  },
  {
    id: 'anqing', name: '后大街', modern: '安庆路', kind: 'street', primary: true, width: 1.95,
    points: [[-96, -20], [-70, -14], [-40, -14], [15, -14], [48, -13]],
  },
  {
    id: 'changjiang', name: '小东门大街', modern: '长江路', kind: 'street', primary: true, width: 2.35,
    points: [[-99, 20], [-78, 25], [-55, 30], [15, 30], [55, 27], [82, 22], [104, 16]],
  },
  {
    id: 'xianqiao', name: '县桥大街', modern: '今蒙城路一带', kind: 'street', width: 1.7,
    points: [[-25, -54], [-25, -14], [-25, 30]],
  },
  {
    id: 'nanmen', name: '南门大街', modern: '徽州大道', kind: 'street', primary: true, width: 1.8,
    points: [[36, 87], [36, 60], [36, 30], [36, -14], [36, -54]],
  },
  {
    id: 'huizhou', name: '九狮桥街', kind: 'lane', width: 1.35,
    points: [[70, -35], [70, -14], [61, 19], [50, 58]],
  },
  {
    id: 'deshengjie', name: '德胜门大街', kind: 'street', width: 1.9,
    points: [[-18, 86], [-23, 65], [-27, 45], [-30, 25], [-31, 8], [-30, -2]],
  },
  {
    id: 'shuixijie', name: '水西门街', kind: 'street', width: 1.65,
    points: [[-102, -36], [-88, -30], [-68, -20], [-55, -14]],
  },
  {
    id: 'xiaoximen', name: '小东门内街', kind: 'lane', width: 1.25,
    points: [[96, 18], [75, 20], [55, 27]],
  },
];

export const EXTERNAL_ROADS = [
  {
    id: 'ext-weiwu', name: '通长江东路', width: 2.0, fromGate: 'weiwu',
    points: [[102, -48], [126, -48], [150, -48], [178, -47], [212, -44]],
  },
  {
    id: 'ext-shiyong', name: '通店埠官道', width: 1.8, fromGate: 'shiyong',
    points: [[104, 16], [131, 13], [161, 11], [192, 7], [214, 5]],
  },
  {
    id: 'ext-desheng', name: '通三河官道', width: 1.8, fromGate: 'desheng',
    points: [[-18, 86], [-25, 109], [-36, 131], [-50, 151], [-62, 169]],
  },
  {
    id: 'ext-nanxun', name: '通派河官道', width: 1.8, fromGate: 'nanxun',
    points: [[36, 87], [42, 111], [51, 135], [63, 158], [72, 169]],
  },
  {
    id: 'ext-xiping', name: '通六安官道', width: 1.8, fromGate: 'xiping',
    points: [[-101, 18], [-128, 21], [-157, 28], [-187, 39], [-214, 48]],
  },
  {
    id: 'ext-shuixi', name: '通寿州官道', width: 1.8, fromGate: 'shuixi',
    points: [[-102, -36], [-130, -42], [-158, -50], [-187, -58], [-214, -64]],
  },
  {
    id: 'ext-gongchen', name: '通定远官道', width: 1.7, fromGate: 'gongchen',
    points: [[15, -89], [15, -116], [15, -142], [15, -169]],
  },
];

export const LAKES = {
  xiaoyao: {
    center: [66, -83.2], radii: [13, 5.0], seed: 9, name: '逍遥津',
  },
  jindouwei: {
    // 金斗圩在穿城金斗河之南的城西南低地；寺后的放生池是另一处独立池沼，两者池岸不相交，也不相连。
    center: [-62, 51], radii: [12, 7.2], seed: 23, name: '金斗圩',
  },
  baogong: {
    center: [62, 94.0], radii: [14.0, 9.4], seed: 5, name: '包河',
  },
  xianghuadun: {
    center: [62, 94.0], radii: [7.5, 4.8], seed: 4,
  },
  // 万历《庐州府治之图》在天王寺后（北侧）原题“放生池”。池形原图仅作写景符号，
  // 这里用天王寺以北的一处小型城中池沼示意；不画成包河、护城河的一部分。
  fangshengchi: {
    center: [-85.0, -2.6], radii: [6.5, 3.6], seed: 31, name: '放生池',
    pads: 30, flowers: 6, flowerEvery: 5,
  },
};

// 万历《庐州府治之图》西北官署带（大致自西向东）：
// 合肥县 — 庐州府 — 庐州卫 — 乡贤祠 — 府学 — 名宦祠 — 西察院 — 公馆 — 东察院。
// 本版将前三处官署与府学压缩重排，使其相对次序与图一致；县学、察院公馆群据图补入。
// 万历图中县学西侧题“景贤书院”（亦称包公祠），不是正学书院；后续已据校读版补入示意院落。坐标仍为示意，不是考古测绘。
export const SITE_AREAS = [
  { id: 'fushu', x1: -78, x2: -53.2, z1: -47.5, z2: -19.5 },
  { id: 'fuxue', x1: -46.2, x2: -24.8, z1: -48.5, z2: -18.6 },
  { id: 'xianshu', x1: -97.2, x2: -80.8, z1: -45.8, z2: -19.2 },
  { id: 'lvzhouwei', x1: -53.4, x2: -46.0, z1: -40.1, z2: -22.9 },
  { id: 'chayuan', x1: -24.6, x2: -7.3, z1: -43.3, z2: -20.6 },
  { id: 'xianxue', x1: 15.7, x2: 29.5, z1: -11.3, z2: 3.3 },
  { id: 'jiaochang', x1: -30, x2: -2, z1: -86, z2: -74 },
  { id: 'chenghuang', x1: -52, x2: -32, z1: -85, z2: -63 },
  { id: 'mingjiao', x1: 43, x2: 69, z1: -79, z2: -58 },
  { id: 'jindouwei', x1: -76, x2: -48, z1: 42, z2: 60 },
  { id: 'zhenhuai', x1: 4, x2: 26, z1: -31, z2: -14 },
  { id: 'sipailou', x1: 9, x2: 21, z1: 24, z2: 36 },
  { id: 'market', x1: 3, x2: 27, z1: -57, z2: -42 },
  { id: 'baogong', x1: 53.5, x2: 70.5, z1: 88.5, z2: 100.5 },
  { id: 'xiaoyao', x1: 50, x2: 83, z1: -93, z2: -76 },
  { id: 'fangshengchi', x1: -92.3, x2: -77.45, z1: -7.0, z2: 2.0 },
];
// 新补的三十二处明清建筑示意占位。由 recent-sites.js 的建造型制尺寸生成，
// 供 settlement.js 避让民居；此处的矩形只表示不生成民居的院界，不是考古遗址范围。
SITE_AREAS.push(...RECENT_SITES.map(({ id, build }) => ({
  id,
  x1: build.x - build.w / 2 - 0.45,
  x2: build.x + build.w / 2 + 0.45,
  z1: build.z - build.d / 2 - 0.45,
  z2: build.z + build.d / 2 + 0.45,
})));

export const LAYERS = [
  { id: 'walls', label: '城垣', hint: '城墙、七门、水关', color: '#8f8a7d' },
  { id: 'water', label: '水系', hint: '城河、金斗河、湖泊', color: '#5f8e88' },
  { id: 'roads', label: '街巷', hint: '街网与桥梁', color: '#b39a6d' },
  { id: 'houses', label: '民居', hint: '坊巷、市肆', color: '#b8a88b' },
  { id: 'sites', label: '官署寺观', hint: '府县衙署、学宫、寺祠', color: '#a74a36' },
  { id: 'trees', label: '林木', hint: '城内外树木', color: '#6d8262' },
];

export const SOURCES = [
  {
    id: 'mingfz',
    short: '《明庐州府志》卷三',
    title: '明·杜璁修，吴道明纂《庐州府志》卷三·建置志（城池、公署、学校）',
    url: 'https://www.shidianguji.com/book/NA02573/chapter/1m5tzhdc5766i',
    note: '七门二水关、城垣尺度、府县学与卫署相对方位的主要依据。',
  },
  {
    id: 'qingfz',
    short: '《清庐州府志》卷六',
    title: '清·张纯修《庐州府志》卷六·城池',
    url: 'https://www.shidianguji.com/book/NA02574/chapter/1kti8vxn9z6es',
    note: '记金斗河源流、正德筑埭、张瀚浚流及城内桥梁街巷。',
  },
  {
    id: 'jiaqing-map',
    short: '《合肥县傅郭城图》',
    title: '清·左辅修《嘉庆合肥县志》卷首《合肥县傅郭城图》（嘉庆八年，1803；1981年重印本页82-83）',
    url: 'https://commons.wikimedia.org/wiki/File:Old_Map_of_Hefei_City.png',
    note: '本图城郭、七门相对方位、金斗河两岸与内湖位置的主要校正底图。原件藏印信息见维基共享资源；晚于嘉靖三十五年约247年，只用于校订稳定的城市骨架。',
  },
  {
    id: 'hfwenbo',
    short: '合肥市文物保护中心',
    title: '合肥市文物保护中心《合肥市市区省级文物保护单位介绍》',
    url: 'http://www.hfwenbo.cn/display.php?id=1',
    note: '教弩台与明教寺沿革、包公祠始建年代、庐州府城隍庙位置与现存格局。',
  },
  {
    id: 'hflib',
    short: '合肥市图书馆·七门讲座',
    title: '合肥市图书馆《七门如珠串起城市记忆——"巷往庐州季"第四讲》',
    url: 'https://www.hflib.org.cn/xwdt/info_itemid_6642.html',
    note: '七门今地对照、威武门五凤楼、德胜门"喜门"等口述与今昔地名。',
  },
  {
    id: 'hfwb-men',
    short: '合肥晚报·庐州地名魅力"门"',
    title: '檀门口等《庐州地名魅力"门"》，《合肥晚报》2020年11月20日',
    url: 'https://newspaper.hf365.com/hfwb/pc/content/202011/20/content_210236.html',
    note: '七门今地、城周17华里、威武门月城与陷马坑、时雍门与西平门月城。',
  },
  {
    id: 'zhongan-minsu',
    short: '中安在线·数字民谣',
    title: '李云胜《数字民谣里的古庐州》，中安在线 2018年5月7日',
    url: 'http://cul.anhuinews.com/xwwh/201805/t20180507_3950158.html',
    note: '四牌楼、十字街、三孝口、九狮桥与金斗河的今昔位置关系。',
  },
  {
    id: 'hfwb-lou',
    short: '合肥晚报·老合肥的这些"楼"',
    title: '郎章正《老合肥的这些"楼"（上）》，《合肥晚报》2020年9月29日',
    url: 'https://newspaper.hf365.com/hfwb/pc/content/202009/29/content_199500.html',
    note: '镇淮楼遗址、形制与"镇淮角韵"；四牌楼（奎楼）沿革。',
  },
  {
    id: 'zhongan-wenmiao',
    short: '中安在线·文庙与小学堂',
    title: '李云胜《文庙、文昌宫与小学堂》，中安在线 2018年5月30日',
    url: 'http://cul.anhuinews.com/huixue/liupai/201805/t20180530_3942128.html',
    note: '合肥学宫的中轴布局、"前至安庆路、后至淮河路"的范围与笔架山。',
  },
  {
    id: 'hfwb-qiao',
    short: '合肥晚报·桥见庐州（中）',
    title: '黄琼《桥见庐州（中）》，《合肥晚报》2025年3月30日',
    url: 'https://newspaper.hf365.com/hfwb/pc/content/202503/30/content_503244.html',
    note: '嘉靖二十五年张瀚拆堤治水、建肥宁桥；嘉靖三十五年重修镇淮、惠政、浮桥。',
  },
  {
    id: 'jf-jiaochang',
    short: '中安在线·教场古今演绎',
    title: '《教场古今演绎》，中安在线 2016年4月6日',
    url: 'http://ls.anhuinews.com/lssyhm/yw/201604/t20160406_4482774.html',
    note: '明言《合肥县傅郭城图》在拱辰桥西南标注"教场"；并记今合肥市体育场（阜南路）即古教场一带。',
  },
  {
    id: 'baike-gongchen',
    short: '百度百科·拱辰门',
    title: '《拱辰门（合肥市历史遗迹）》，百度百科',
    url: 'https://baike.baidu.com/item/%E6%8B%B1%E8%BE%B0%E9%97%A8/66196094',
    note: '定位于今环城公园北路与宿州路交口附近；引嘉庆《合肥县志》"楼三楹，月城顶有石台"。',
  },
  {
    id: 'hfwb-xiaoyao-2',
    short: '网易·逍遥津变了',
    title: '《1800&70，逍遥津变了！》，网易号"合肥全攻略" 2023年7月10日',
    url: 'https://www.163.com/dy/article/I9A7O9IO05259OF7.html',
    note: '梳理唐末筑罗郭、五代修外罗城后逍遥津逐渐纳入城内；引嘉庆《合肥县志》"无源，入金斗河"，万历后称窦家池。',
  },
  {
    id: 'wenwu-baogong',
    short: '中国文物网·香花墩上包公祠',
    title: '刘东《香花墩上包公祠》，中国文物网 2017年6月29日',
    url: 'http://wenwuchina.com/article/201726/291257.html',
    note: '该文记明弘治改浮图寺为包公书院、嘉靖己亥杨瞻重修并增建包公祠。此处保留原说；2024年《合肥全攻略》据清晰书影考订1539年重修后仍称包公书院，包公祠另指县学西的景贤书院，详见 reference/wanli-reading/README.md。',
  },
  {
    id: 'hfwb-chenghuang',
    short: '合肥晚报·从城隍庙开始',
    title: '束文杰《合肥"年味"从城隍庙开始》，《合肥晚报》2024年12月31日',
    url: 'https://newspaper.hf365.com/hfwb/wap/content/202412/31/content_491857.html',
    note: '府城隍庙沿革、洪武三年定名、正德十年增建思惠楼。',
  },
  {
    id: 'hfwb-xiaoyao',
    short: '合肥晚报·逍遥津记忆',
    title: '《在合肥，有一种童年记忆叫"逍遥津"》，《合肥日报》2024年6月21日',
    url: 'https://newspaper.hf365.com/hfrb/pc/content/202406/21/content_465886.html',
    note: '古淝水津渡、215年逍遥津之战、明代归窦子偁改名"窦家池"。',
  },
  {
    id: 'wanli-map',
    short: '万历《庐州府治之图》',
    title: '明万历《庐州府志》卷首《庐州府治之图》（明万历刻本；国图藏本第13页）',
    url: 'http://read.nlc.cn/OutOpenBook/OpenObjectBook?aid=892&bid=207985.0',
    note: '本次校正城内主要官署、卫学与县学相对方位的首要图像依据，清晰校读图见 reference/wanli-reading/。万历刻本晚于1556年约17至64年，只用于校订主要建筑的大致方位。起初把模糊扫描中的几字误读为“道纪司”“正学书院”，又误置关王庙、马神祠；后据更清晰书影与《合肥全攻略》考订更正：第4项是乡贤祠，县学西为景贤书院（亦称包公祠），东北为东岳庙、白鹤观，真正的关王庙、马神祠在城中部。后续已将万历图新辨定的主要寺观祠祀、仓廪、公廨与城外坛祠补入三维示意模型（共32处），仍不据古图量距。',
  },
  {
    id: 'kangxi-map',
    short: '康熙《府治合肥》图',
    title: '清康熙三十六年（1697）《庐州府志·图考》府治合肥图（识典古籍本）',
    url: 'https://www.shidianguji.com/mid-page/7479549372947955738',
    note: '参校图：比嘉庆城图早106年，用于核对府学、县学、庐州卫与察院公馆群的相对方位；图为写景式木刻，不能量距。原书左、右两叶拼合本见 reference/chronology/。',
  },
  {
    id: 'guangxu-map',
    short: '光绪《庐州府城图》',
    title: '清光绪十一年（1885）《续修庐州府志》卷二《庐州府城图》（识典古籍本）',
    url: 'https://www.shidianguji.com/mid-page/7520368552651767818',
    note: '晚清参校图：用于观察府县学、庐州营等在同一城郭内的延续与变化。已经过太平天国战事，不能当作嘉靖原貌；仅作参照，不据此替换1556年布局。',
  },
  {
    id: 'hfwb-gongyuan',
    short: '网易·庐州贡院今何在',
    title: '《传承百年文脉，庐州贡院今何在？》，网易号"合肥全攻略" 2025年1月20日',
    url: 'https://m.163.com/dy/article/JMC3QLFC05259OF7.html',
    note: '该文据万历、康熙《庐州府志》梳理正学书院约建于嘉靖四十一至四十三年（1562—1564），并称之为县学西侧的书院。但2024年《合肥人，为什么要去包公祠？（上）》据清晰书影与原刻题名，考订图上此院实题“景贤书院”（亦称包公祠），不是正学书院。两说已分别保留；正学书院仍因晚于1556年不补入场景，详见 reference/wanli-reading/README.md。',
  },
  {
    id: 'hfwb-shuiqiao',
    short: '合肥晚报·水与桥',
    title: '鲍雷、筱铖《合肥城的“水”与“桥”》，《合肥晚报》2022年2月8日',
    url: 'https://newspaper.hf365.com/hfwb/pc/content/202202/08/content_306080.html',
    note: '引嘉庆《合肥县志·山水志》九曲水“无源，在德胜门内，汇城西诸水，东过廻龙桥、永乐桥、会仙桥、赤阑桥、聚仙桥，折北过升仙桥、洛水桥、和平桥、指挥桥至藏舟浦，入金斗河”；并记诸桥今地。',
  },
  {
    id: 'hfszx-huanqu',
    short: '合肥市政协·环城水系提案',
    title: '《关于实施环城水系治理 打造城市“翡翠项链”的提案》，合肥市政协',
    url: 'http://www.hfszx.org.cn/hfzx/web/article.jsp?strId=1773823329778397&strWebSiteId=1354153871125000&strColId=1508290187084002',
    note: '称合肥环城水系的北段及东段属南淝河干流的一部分，西段与南段为原有护城河；用于说明城北、城东环水与南淝河的关系。',
  },
  {
    id: 'anhuinews-baogong',
    short: '中安在线·最早包公祠',
    title: '鲍雷、程堂义《你知道历史上最早的包公祠吗？》，《合肥晚报》/中安在线 2019年3月15日',
    url: 'http://cul.anhuinews.com/huixue/baijia/201903/t20190315_3941281.html',
    note: '考证最早包公祠在北宋治平三年的兴化寺；今城南香花墩的包公书院为明弘治间知府宋鉴改建，文内称嘉靖十八年（1539）杨瞻重修并换额“包孝肃公祠”。此换额说与2024年《合肥全攻略》的考订有异（后者认为当时仍题包公书院，包公祠另指景贤书院）；两说并存，详见 reference/wanli-reading/README.md。',
  },
];
SOURCES.push(...RECENT_SOURCES);
SOURCES.push(
  {
    id: 'silihe-ahwang',
    short: '新安晚报·四里河施水枝津',
    title: '施维奇《四里河：与众不同的“施水枝津”》，《新安晚报》/安徽网 2024年5月8日',
    url: 'http://www.ahwang.cn/wenyuan/20240508/2679474.html',
    note: '记四里河源出长丰岗集青峰岭，南流注入南淝河；并讨论其与古施水枝津、秦汉合肥古城护城河的关系。今河道走向与水库等只作城外来水方位的参照，不能当作明万历河道实测。',
  },
  {
    id: 'nanfeihe-baike',
    short: '百度百科·南淝河支流',
    title: '《南淝河》，百度百科“主要支流”条',
    url: 'https://baike.baidu.com/item/%E5%8D%97%E6%B7%9D%E6%B2%B3/10967876',
    note: '列南淝河主要支流有板桥河、四里河；述板桥河自北向南穿合肥北城区，于双岗东侧入南淝河。仅作两条支流相对位置与汇流方向的线索，不作精确河口、河宽依据。',
  },
);

export const HOTSPOTS = [
  {
    id: 'weiwu', name: '威武门', alias: '大东门 · 五凤楼', kind: 'gate', layer: 'walls', priority: 1,
    position: [102, 8.7, -48], target: [102, 2.2, -48], view: [62, 78, 55],
    lede: '七门中最壮观的东门，旧时出师、操演多由此门出入。',
    body: '威武门在城东偏北，通称大东门，今淮河路东端一带。相传城楼为重檐五凤楼，外有月城、月城楼与吊桥，门外还设陷马坑。因"威武"之名吉利，守军出城操练或出征常从这里出发，再由德胜门"得胜"而归。\n\n图中以两重城楼、月城和木吊桥表现其制；各志对城楼开间所记略有出入，故不取单一数字。',
    facts: [{ k: '方位', v: '城东偏北' }, { k: '形制', v: '重檐城楼 · 月城 · 吊桥' }, { k: '今地', v: '淮河路、环城东路一带' }],
    sourceIds: ['mingfz', 'hflib', 'hfwb-men'],
    confidence: '位置较明确',
    posNote: '按今大东门、淮河路桥位置定点；门址范围与月城形状为示意。',
    ringRadius: 7.5,
  },
  {
    id: 'shiyong', name: '时雍门', alias: '小东门', kind: 'gate', layer: 'walls', priority: 2,
    position: [104, 6.8, 16], target: [104, 2.0, 16], view: [64, 74, 42],
    lede: '东面较小的城门，前有瓮城；金斗河出城之水关在其南侧。',
    body: '"时雍"出自《尚书·尧典》"黎民於变时雍"，寄望时世太平、百姓和睦。城上有楼三楹，城楼前设瓮城，顶有石台。城东地势低洼，金斗河由时雍门下的水关出城，春夏水涨时东关最易受泛溢之患。\n\n从时雍门入城，经前大街可西行至三孝口。图中城楼、瓮城与水关的相对位置依文献与今地名综合示意。',
    facts: [{ k: '方位', v: '城东' }, { k: '形制', v: '三楹城楼 · 瓮城' }, { k: '水关', v: '金斗河出城处' }],
    sourceIds: ['mingfz', 'hfwb-men', 'hflib', 'zhongan-minsu'],
    confidence: '位置较明确',
    posNote: '按今小东门（长江中路东口）及水关记载定位，瓮城范围待考。',
    ringRadius: 6.0,
  },
  {
    id: 'nanxun', name: '南薰门', alias: '小南门 · 南门', kind: 'gate', layer: 'walls', priority: 2,
    position: [36, 6.5, 87], target: [36, 2.0, 87], view: [50, 72, 78],
    lede: '城南二门之一，在东；门外东南不远为包公祠所在的香花墩。',
    body: '南薰门在城南偏东，与德胜门并列为南面二门。"南薰"取舜作《南风歌》"南风之薰兮，可以解吾民之愠兮"之意，面向南方温暖之风。\n\n清嘉庆八年《合肥县傅郭城图》显示南薰门位于城南二门中的东侧，南门大街由此向北直抵后大街。府志只记门名与方位，未详其楼制；图中以三间单檐城楼示意。',
    facts: [{ k: '方位', v: '城南偏东' }, { k: '形制', v: '三间城楼（示意）' }, { k: '今地', v: '南薰门桥、徽州大道与环城南路一带' }],
    sourceIds: ['mingfz', 'hflib', 'zhongan-minsu', 'jiaqing-map'],
    confidence: '位置较明确',
    posNote: '按今南薰门桥一带的旧地定位；南薰门为南面二门中的东门，门址与瓮城细节待考。',
    ringRadius: 6.0,
  },
  {
    id: 'desheng', name: '德胜门', alias: '大南门 · 喜门', kind: 'gate', layer: 'walls', priority: 2,
    position: [-18, 7.6, 86], target: [-18, 2.2, 86], view: [48, 76, 78],
    lede: '与威武门配对的南门，取"出师威武、得胜而归"之意。',
    body: '德胜门又称大南门，民间视之为"喜门"。军队出征由威武门出城，班师则从德胜门入城；知府上任、官员迎来送往也多经此门。\n\n德胜门在城南二门中的西侧，德胜门大街从城门向北经回龙桥、横街至卫山，并不是直通四牌楼；四牌楼所在的南北大街是北门一侧的街道。清嘉庆城图的南二门次序，纠正了早期版本把南薰、德胜方位互换的问题。图中城门为两重城楼的示意形制。',
    facts: [{ k: '方位', v: '城南偏西' }, { k: '别称', v: '大南门 · 喜门' }, { k: '道路', v: '德胜门大街北至卫山' }],
    sourceIds: ['mingfz', 'hflib', 'hfwb-men', 'jiaqing-map'],
    confidence: '位置较明确',
    posNote: '按今环城南路西段、金寨路一带的旧地定位；德胜门为南面二门中的西门。',
    ringRadius: 6.2,
  },
  {
    id: 'xiping', name: '西平门', alias: '大西门', kind: 'gate', layer: 'walls', priority: 2,
    position: [-101, 7.6, 18], target: [-101, 2.2, 18], view: [-58, 76, 68],
    lede: '西方主门，素称雄关；相传月城原宽，后缩为狭道。',
    body: '西平门通称大西门，寓意西方太平。旧时西门月城本来较为宽广，明末以后相传因堪舆之说，将月城缩成一条折转的狭道：出城须先从城内向南绕行，再折向西，以遮掩门洞之势。\n\n城楼上供关帝像，民间有"铁打庐州城，雄关西平门"之谚。门外即通往六安方向的官道。',
    facts: [{ k: '方位', v: '城西偏南' }, { k: '形制', v: '重檐城楼 · 月城' }, { k: '今地', v: '长江西路与环城西路交会处' }],
    sourceIds: ['mingfz', 'hfwb-men', 'hflib'],
    confidence: '位置较明确',
    posNote: '按今大西门遗址定位；月城折转关系为示意。',
    ringRadius: 6.2,
  },
  {
    id: 'shuixi', name: '水西门', alias: '水西关', kind: 'gate', layer: 'walls', priority: 2,
    position: [-102, 6.5, -36], target: [-102, 2.0, -36], view: [-58, 72, 50],
    lede: '金斗河由西入城的门户；嘉靖二十五年后水道重新疏通。',
    body: '庐州地势西高东下，蜀山、鸡鸣山、土山诸水汇于水西门，再经金斗河穿城而过。城门之北设有水关，是金斗河入城处。\n\n正德年间，为防流寇，水关曾筑埭堵塞，改导水为外濠。嘉靖二十五年（1546），知府张瀚拆除水西门阻水旧堤，疏通水道，并在水西门外建肥宁桥，水患与航运得以两利。',
    facts: [{ k: '方位', v: '城西偏北' }, { k: '水关', v: '金斗河入城' }, { k: '关键年', v: '1546 年复通' }],
    sourceIds: ['qingfz', 'hfwb-men', 'hfwb-qiao'],
    confidence: '位置较明确',
    posNote: '城门与水关相邻；图中水关置于城门北侧，间距为示意。',
    ringRadius: 6.0,
  },
  {
    id: 'gongchen', name: '拱辰门', alias: '北门', kind: 'gate', layer: 'walls', priority: 2,
    position: [15, 6.6, -89], target: [15, 2.0, -89], view: [34, 78, -92],
    lede: '城北唯一的城门；门外正北淝河上有拱辰桥，通定远、寿州方向。',
    body: '拱辰门是七门中唯一位于北面的城门，通称北门。"拱辰"出自《论语》"为政以德，譬如北辰，居其所而众星共之"，寓意众星拱卫北辰，也呼应城北拱卫府城的地位。\n\n城内北门大街向南，经四湾街、十字街、镇淮楼至奎星楼（四牌楼），是贯穿城北的南北街轴；其南接南门土街，止于左圣宫巷。北门外正北淝河上有拱辰桥，旧时北向官道经此通往定远、寿州一路。城楼三楹，前有月城，据清《合肥县志》月城顶有石台。',
    facts: [{ k: '方位', v: '城北' }, { k: '城门数', v: '北面仅此一门' }, { k: '今地', v: '环城公园北路与宿州路交口附近' }],
    sourceIds: ['mingfz', 'hflib', 'hfwb-men', 'baike-gongchen', 'jiaqing-map'],
    confidence: '位置较明确',
    posNote: '按今宿州路北端、环城公园北路一带的拱辰门旧地定点；门楼与月城为示意。',
    ringRadius: 6.0,
  },
  {
    id: 'shuiguanWest', name: '水关', alias: '入城水关', kind: 'watergate', layer: 'water', priority: 3,
    position: [-101, 4.0, -49], target: [-101, 0.6, -49], view: [-48, 56, 38],
    lede: '金斗河进入庐州城的水口，与城门相邻而设。',
    body: '明府志称"水关凡二，上跨水西，下跨时雍，为金斗河流出入之处"。西水关在城西水西门侧，是金斗河入城之口；东水关在时雍门侧，为出城之口。\n\n水关兼顾通行与城防。正德中曾因寇警筑埭闭塞，嘉靖时张瀚拆除旧堤、复通水道。图中水关为带铁栅的水门示意。',
    facts: [{ k: '位置', v: '水西门侧' }, { k: '功能', v: '引水入城 · 控水设防' }],
    sourceIds: ['mingfz', 'qingfz', 'hfwb-qiao'],
    confidence: '位置较明确',
    posNote: '水关与城门的确切距离、闸体形制无考。',
    ringRadius: 3.2,
  },
  {
    id: 'shuiguanEast', name: '水关', alias: '出城水关', kind: 'watergate', layer: 'water', priority: 3,
    position: [102, 4.0, 34], target: [102, 0.6, 34], view: [52, 56, 30],
    lede: '金斗河穿城后由时雍门下出水关，汇入淝水。',
    body: '东水关为金斗河出城口，紧邻时雍门南侧。城东低洼，每到春夏水涨，东关一带最易泛溢；府志记张瀚浚流以杀其势、胡震亨复建坝闸以防其涸。\n\n金斗河出关后向东南汇入淝水。图中水关、城墙与河道的交接仅作示意。',
    facts: [{ k: '位置', v: '时雍门南侧' }, { k: '功能', v: '泄水出城 · 通淝水' }],
    sourceIds: ['mingfz', 'qingfz', 'hfwb-qiao'],
    confidence: '位置较明确',
    posNote: '水关具体形制与闸坝细节无考。',
    ringRadius: 3.2,
  },
  {
    id: 'zhenhuailou', name: '镇淮楼', alias: '鼓楼 · 古金斗城北门楼', kind: 'tower', layer: 'sites', priority: 1,
    position: [15, 11.2, -20], target: [15, 4.2, -20], view: [64, 82, 58],
    lede: '庐州城中轴上的高标，宋元以来的报时、眺望之所。',
    body: '镇淮楼俗称鼓楼，原是古金斗城的北门城楼。南宋乾道五年（1169），郭振拓北城，楼独存于城中，仍临淮淝二水，故称"镇淮"。明弘治间知府马金、正德间知府龙诰先后重修，楼上有铜壶滴漏、铜钟与吹角报时之处。\n\n旧志称楼高五丈二尺，六楹，檐三重；"镇淮角韵"为庐阳八景之一。其遗址在今天安庆路与宿州路交会处。图中按三重檐楼阁示意，底层设门洞以通宿州路。',
    facts: [{ k: '高度', v: '五丈二尺（旧志）' }, { k: '形制', v: '六楹 · 三重檐' }, { k: '遗址', v: '安庆路与宿州路交会处' }],
    quote: { text: '楼之高凡五十有二尺，其楹则列于六，檐则重以三，规制雄伟，气象轩豁。', cite: '《重建镇淮楼记》' },
    sourceIds: ['hfwb-lou', 'mingfz', 'zhongan-minsu'],
    confidence: '位置较明确',
    posNote: '按今安庆路与宿州路交会处定点；楼体开间与高度为示意复原。',
    ringRadius: 6.5,
  },
  {
    id: 'sipailou', name: '四牌楼', alias: '魁楼 · 奎星楼', kind: 'tower', layer: 'sites', priority: 1,
    position: [15, 8.0, 30], target: [15, 3.2, 30], view: [50, 66, 52],
    lede: '十字街口奉奎星的二层木楼，明代庐州城的文运地标。',
    body: '四牌楼又名魁楼、奎星楼，因位于十字街口、四面临街而名。宋代始建，明代为二层木楼，楼上供奉奎星（文昌帝君），主文章兴衰。\n\n四牌楼与镇淮楼南北相望：镇淮楼在安庆路口，四牌楼在其南的长江路口。旧时楼上匾额有"文光射斗""毓秀淝津""奎璧联辉""辉映星垣"，明末以后屡毁屡建。图中以四向可通的台基和二层楼阁示意。',
    facts: [{ k: '功能', v: '奉奎星 · 文运地标' }, { k: '今地', v: '长江路与宿州路交会处' }, { k: '形制', v: '明代二层木楼' }],
    sourceIds: ['hfwb-lou', 'zhongan-minsu'],
    confidence: '位置较明确',
    posNote: '按今长江路与宿州路交会处定点；楼层与台基为示意。',
    ringRadius: 5.2,
  },
  {
    id: 'shizi', name: '十字街', alias: '市心 · 十字街桥', kind: 'market', layer: 'roads', priority: 2,
    position: [17, 1.1, -47.5], target: [15, 0.6, -51], view: [44, 54, 36],
    lede: '唐代以来的城市中心，金斗河流过，商铺与桥梁辐辏。',
    body: '十字街在淮河路与宿州路口。自唐代金斗城以来，这里长期是庐州城的中心；南宋斗梁城拓建后五百余年，十字街仍是城中最热闹的商业地带。金斗河在街北自西向东流过，河上设十字街桥（鼓楼桥），连接两岸市肆。\n\n2006年宿州路施工时，曾在地下发现旧桥石拱遗构。图中以河岸、摊棚和牌坊式小景表现市井气象，河道穿城位置为综合示意。',
    facts: [{ k: '今地', v: '淮河路与宿州路交会处' }, { k: '水系', v: '金斗河 · 十字街桥' }],
    sourceIds: ['zhongan-minsu', 'hfwb-qiao', 'qingfz'],
    confidence: '位置较明确',
    posNote: '街口位置明确；金斗河在街北的具体距离与桥址为示意。',
    ringRadius: 4.5,
  },
  {
    id: 'fushu', name: '庐州府署', alias: '府治', kind: 'office', layer: 'sites', priority: 2,
    position: [-65.5, 7.0, -33.5], target: [-65.5, 2.6, -33.5], view: [52, 72, 50],
    lede: '明代庐州府的行政中枢；万历府治图把它排在官署带中部，西邻合肥县，东接庐州卫与府学。',
    body: '庐州府治始建于明洪武三年（1370），正统、成化、弘治间相继增修。中轴自南而北有治门、仪门、戒石亭、正厅、后堂与知府宅；正厅三间，左右列经历司、照磨所、架阁库、书库与六房，仪门内左右为榜廊。府志记府治正前方有"江北上郡"坊。\n\n万历《庐州府志》卷首《庐州府治之图》在城内西北官署带中，自西而东列出合肥县、庐州府、庐州卫、乡贤祠、府学、名宦祠、西察院、公馆、东察院。本版据此重排官署带：府署略向西移并收窄院落，让出东侧给卫署、府学与察院公馆群；各院围界与单体仍为示意，不能从古图量取实际尺寸。',
    facts: [{ k: '始建', v: '洪武三年（1370）' }, { k: '图上方位', v: '合肥县东 · 庐州卫西' }, { k: '中轴', v: '治门—仪门—戒石亭—正厅' }],
    sourceIds: ['mingfz', 'wanli-map', 'kangxi-map', 'hfwb-qiao'],
    confidence: '万历图校正 · 相对位置',
    posNote: '以万历《庐州府治之图》的官署带排序为主，参校康熙《府治合肥》图；院落边界与单体比例为示意。',
    ringRadius: 10.0,
  },
  {
    id: 'fuxue', name: '府学文庙', alias: '学宫 · 景贤书院故地', kind: 'school', layer: 'sites', priority: 1,
    position: [-35.5, 9.0, -33.5], target: [-35.5, 3.0, -33.5], view: [48, 76, 46],
    lede: '庐州府学所在；万历府治图标在庐州卫之东、西察院之西，是府级官署带中的学宫。',
    body: '庐州府学在府治之东，相传始于唐会昌年间，宋代一度改为景贤书院。明宣德、正统以后屡加修葺，弘治间知府马金扩建；嘉靖十年（1531）改称先师庙。\n\n学宫中轴自南而北依次为棂星门、泮池与桥、戟门、大成殿、明伦堂、尊经阁、敬一亭，后方有笔架山，两侧列东西庑与号房。图中于此布置棂星门、半池、戟门、大成殿与尊经阁；院落范围按万历图的相对位置重新排定。\n\n万历《庐州府志》卷首《庐州府治之图》在城内西北官署带中把府学列于庐州卫、乡贤祠之东，名宦祠与西察院之西；本版据此把早期版本放在府署正东的学宫移回官署带西部，并略为收窄，以便与卫署、府署并排。',
    facts: [{ k: '图上方位', v: '庐州卫东 · 西察院西' }, { k: '中轴', v: '棂星门—泮池—大成殿—明伦堂—尊经阁' }, { k: '今地', v: '蒙城路与安庆路交口东北' }],
    sourceIds: ['mingfz', 'wanli-map', 'kangxi-map', 'zhongan-wenmiao', 'hflib'],
    confidence: '万历图校正 · 中轴示意',
    posNote: '按万历《庐州府治之图》中的府学位置、参校康熙图重排；学宫内部中轴据方志，院落尺度与单体位置为示意。',
    ringRadius: 9.5,
  },
  {
    id: 'xianshu', name: '合肥县署', alias: '县治', kind: 'office', layer: 'sites', priority: 2,
    position: [-89, 6.2, -32.5], target: [-89, 2.4, -32.5], view: [46, 68, 50],
    lede: '附郭合肥县的治所；万历府治图把它列在官署带最西端，东邻庐州府。',
    body: '合肥县为庐州府附郭县，县署在府治之西。明洪武三年（1370）知县张义创建，弘治间知府宋鉴改创，并将狱舍移于治内西隅；万历四年（1576）知县胡时化又建谯楼。\n\n万历《庐州府志》卷首《庐州府治之图》的西北官署带，最西即题"合肥县"，其东依次是庐州府、庐州卫、乡贤祠、府学。本版据此把县署略向西移并收窄院落，以容纳东侧重排的府署、卫署与学宫。图中仍以仪门、正厅、后堂组成的小院示意，不表示其完整规模与内部廨舍。',
    facts: [{ k: '图上方位', v: '官署带最西 · 庐州府西' }, { k: '始建', v: '洪武三年（1370）' }],
    sourceIds: ['mingfz', 'wanli-map', 'kangxi-map'],
    confidence: '万历图校正 · 相对位置',
    posNote: '以万历《庐州府治之图》的"合肥县"题名位置为主，参校康熙《府治合肥》图；院落范围待考。',
    ringRadius: 6.8,
  },
  {
    id: 'lvzhouwei', name: '庐州卫', alias: '卫署 · 旧江淮行省', kind: 'office', layer: 'sites', priority: 2,
    position: [-49.7, 5.8, -31.5], target: [-49.7, 2.2, -31.5], view: [40, 58, 42],
    lede: '庐州卫的军务中枢，旧为江淮行省治所；万历府治图把它列在庐州府与府学之间。',
    body: '庐州卫署在府治之东，其地旧为江淮行省。洪武元年（1368）改为合肥卫，洪武十三年（1380）改称庐州卫。正厅五间，东西翼司房各十二间，仪门外列五千户所；嘉靖间指挥汪文臣重修。\n\n早期版本只依"府治东"把卫署放在府治东南的独立大院；万历《庐州府志》卷首《庐州府治之图》却明确把"庐州卫"题在西北官署带中，位于庐州府之东，乡贤祠与府学之西。本版据此将卫署迁入官署带，并缩为一座纵向小院。其院落范围不能据古图量定，内部仍以正厅、门厅与旗杆示意；旧志所载的宏大规模未在图中硬塞进狭小地块。\n\n卫署与教场不作同一院落处理：万历府治图与清嘉庆《合肥县傅郭城图》都在城西北标"教场"，本图将教场置于拱辰门西南，详见教场条。',
    facts: [{ k: '沿革', v: '江淮行省 → 合肥卫 → 庐州卫' }, { k: '图上方位', v: '庐州府东 · 府学西' }, { k: '重修', v: '嘉靖间汪文臣' }],
    sourceIds: ['mingfz', 'wanli-map', 'kangxi-map'],
    confidence: '万历图校正 · 院落示意',
    posNote: '据万历《庐州府治之图》的"庐州卫"题名移入官署带，参校康熙图；院内建筑与院界为示意。',
    ringRadius: 5.4,
  },
  {
    id: 'chayuan', name: '察院 · 公馆', alias: '西察院／公馆／东察院', kind: 'office', layer: 'sites', priority: 3,
    position: [-16, 5.4, -32], target: [-16, 2.4, -32], view: [40, 60, 41],
    lede: '万历府治图在府学之东依次题写西察院、公馆、东察院，是城内官署带的东段。',
    body: '万历《庐州府志》卷首《庐州府治之图》在城内西北官署带中，于府学、名宦祠之东并列"西察院""公馆""东察院"三处题名。明制察院为巡按御史驻节、按临之所；公馆供往来官员止宿。旧志又记马政公馆在和平桥东（后改下察院），税课司在镇淮楼后、明万历末改为蔡公祠——它们与这里官署带中的“公馆”不是同一处；城中部另有一处图上只题“公馆”的公所，见新补的城中部公馆条。\n\n本版把三处合成一组小院，补在府学之东、城内官署群的东端，每院仅用门厅、正厅与后堂示意。旧志对嘉靖时各院的具体建置年代、院界和房舍数目记载不足；万历图也只是写景式标识，不能据此准确量取每一座房屋。',
    facts: [{ k: '图题', v: '西察院 · 公馆 · 东察院' }, { k: '性质', v: '监察驻节 · 接待公馆' }, { k: '图上方位', v: '府学东 · 官署带东段' }],
    sourceIds: ['wanli-map', 'kangxi-map', 'mingfz'],
    confidence: '万历图新增 · 建筑群示意',
    posNote: '据万历《庐州府治之图》三处相邻题名合为一组院落，并参校康熙图；各院沿革与边界待考。',
    ringRadius: 7.2,
  },
  {
    id: 'xianxue', name: '合肥县学', alias: '县学 · 儒学', kind: 'school', layer: 'sites', priority: 2,
    position: [22.6, 8.2, -4.0], target: [22.6, 2.8, -4.0], view: [44, 68, 44],
    lede: '附郭县的官学；万历府治图在城内中心偏东、景贤书院之东标作"县学"。',
    body: '合肥县学与庐州府学并称府、县两学。明洪武初先后诏天下立学，合肥县学在旧景贤书院基础上重建；嘉靖时县学已具规模，是附郭县的主要官学。\n\n万历《庐州府志》卷首《庐州府治之图》在城内中心偏东并列题写"景賢書院"与"縣學"：景贤书院在西，县学在东。景贤书院亦称包公祠，据《合肥全攻略》考订是附祀包拯的另一所书院；它与城南包河洲上的包公书院是两处。后续补校已据万历图在县学西侧补建景贤书院示意院落（见景贤书院条）。县学则是明初已有、嘉靖时仍存的官学，本版据图补入，以棂星门、门厅、明伦堂与尊经阁组成一座紧凑小院示意；单体名称与位置为示意，不表示实测格局。',
    facts: [{ k: '始建/重建', v: '明洪武初' }, { k: '图上位置', v: '城内中心偏东 · 景贤书院东' }, { k: '相邻书院', v: '景贤书院（亦称包公祠；已补示意院落）' }],
    sourceIds: ['mingfz', 'wanli-map', 'kangxi-map'],
    confidence: '万历图新增 · 位置示意',
    posNote: '据万历《庐州府治之图》的"县学"题名补入，参校康熙图；县学在图上位于景贤书院东侧。景贤书院已补建示意院落，两处校园之间的实际街巷距离不能据图量定。',
    ringRadius: 6.3,
  },
  {
    id: 'jiaochang', name: '教场', alias: '演武场 · 城西北', kind: 'military', layer: 'sites', priority: 3,
    position: [-16, 2.0, -80], target: [-16, 0.6, -80], view: [50, 52, 42],
    lede: '旧志所载教场，在城西北、拱辰门西南；万历府治图与清嘉庆城图都明确标注。',
    body: '明代卫所设有教场、演武厅；万历《庐州府志》卷首《庐州府治之图》在城内西北部明标"教场"，《合肥县傅郭城图》也在拱辰桥西南标出该地，约为今合肥市体育场（阜南路）一带。本图据此把早期版本置于卫署南侧的示意教场，移置到城西北、拱辰门西南，并以箭垛、旗杆与演武亭示意。\n\n两部方志都没有详记教场的四至。万历图比本图断代晚约17至64年，清图晚247年，因此可证"明后期至清代的教场在城西北"，尚不能坐实嘉靖三十五年时教场即已在此。图中为据两幅城图校正后的示意选址，特此标明。',
    facts: [{ k: '功能', v: '操练 · 演武' }, { k: '校正位置', v: '城西北 · 拱辰门西南' }, { k: '依据', v: '万历及清嘉庆城图' }],
    sourceIds: ['mingfz', 'jf-jiaochang', 'jiaqing-map', 'wanli-map'],
    confidence: '明、清城图互证 · 范围待考',
    posNote: '万历《庐州府治之图》与清嘉庆城图的"教场"位置互证；以今合肥市体育场一带为参照，嘉靖时四至仍待考。',
    ringRadius: 6.0,
  },
  {
    id: 'chenghuangmiao', name: '城隍庙', alias: '庐州府城隍庙 · 思惠楼', kind: 'temple', layer: 'sites', priority: 2,
    position: [-42, 7.0, -73], target: [-42, 2.6, -73], view: [55, 78, 58],
    lede: '庐州府城的守护神庙，庙后曾建思惠楼。',
    body: '庐州府城隍庙相传始建于北宋皇祐三年（1051）。元至元年间，明教寺僧祖桂恢复庙宇；洪武三年（1370）城隍制度厘定后，正式称庐州府城隍庙。正德十年（1515），知府徐钰用修庙余款在庙后临水处建思惠楼。\n\n庙址在今霍邱路中段。图中以山门、大殿与庙后思惠楼示意；明崇祯十五年（1642）庙毁于战火，清代重建的格局不在本图断代之内。',
    facts: [{ k: '始建', v: '北宋皇祐三年（1051）' }, { k: '今地', v: '霍邱路中段' }, { k: '增建', v: '正德十年（1515）思惠楼' }],
    sourceIds: ['hfwenbo', 'hfwb-chenghuang', 'mingfz'],
    confidence: '位置较明确',
    posNote: '按今城隍庙（霍邱路）位置定点；明代庙制与思惠楼形制为示意。',
    ringRadius: 7.5,
  },
  {
    id: 'mingjiao', name: '教弩台 · 明教寺', alias: '曹操点将台', kind: 'temple', layer: 'sites', priority: 1,
    position: [44, 9.0, -62], target: [56, 3.4, -67.6], view: [58, 78, 52],
    lede: '三国教弩台故址上的佛寺，"教弩松烟"为庐阳八景之一。',
    body: '教弩台相传为曹操抵御东吴水军时训练弓弩手之处，又称曹操点将台；古台高约五米，上建明教寺。寺始建于南朝梁天监年间，原名铁佛寺，唐代宗时重建后定名明教寺，历代屡有兴废。\n\n明时台、寺位于淮河路东段北侧，北临城内的逍遥津（后世称窦家池），南近金斗河与九狮桥。"教弩松烟"为庐阳八景之一。图中以高台、大殿、山门和松林示意；现存建筑为清末光绪年间重建，并非图中明构。',
    facts: [{ k: '台高', v: '约 5 米' }, { k: '寺始建', v: '南朝梁天监年间' }, { k: '今地', v: '淮河路东段' }, { k: '相邻', v: '北临逍遥津' }],
    sourceIds: ['hfwenbo', 'zhongan-minsu', 'jiaqing-map'],
    confidence: '位置较明确',
    posNote: '按今明教寺位置及清嘉庆城图校正；明代寺内建筑布局无详载。',
    ringRadius: 10.0,
  },
  {
    id: 'jiushiqiao', name: '九狮桥', alias: '岁丰桥', kind: 'bridge', layer: 'roads', priority: 3,
    position: [57, 1.5, -52.2], target: [57, 0.5, -52.2], view: [42, 50, 40],
    lede: '教弩台前的金斗河石桥，老街坊俗称九狮河上桥。',
    body: '九狮桥在教弩台前，跨金斗河，桥名又作"岁丰桥"。旧时此处河道称九狮河，两岸多毛行、货栈，桥头市声不绝。\n\n20世纪50年代填河修路，九狮桥及金斗河旧道逐渐消失，今天仍留下九狮桥街之名。图中以单孔石拱桥示意。',
    facts: [{ k: '别称', v: '岁丰桥' }, { k: '今地', v: '淮河路明教寺前一带' }],
    sourceIds: ['qingfz', 'zhongan-minsu'],
    confidence: '位置较明确',
    posNote: '按教弩台与旧九狮河相对位置推定桥址。',
    ringRadius: 3.0,
  },
  {
    id: 'zhenhuaiqiao', name: '镇淮桥', alias: '鼓楼桥', kind: 'bridge', layer: 'roads', priority: 3,
    position: [15, 1.4, -59], target: [15, 0.5, -59], view: [36, 42, 32],
    lede: '宿州路跨金斗河的旧桥，桥名由镇淮楼而来。',
    body: '镇淮桥原名鼓楼桥，因近镇淮楼得名，位于今宿州路与中菜市巷一带。弘治间知府马金曾修；嘉靖时桥圮，嘉靖三十五年（1556）知府张瀚重修镇淮、惠政、浮桥三桥。\n\n2006年宿州路施工时，旧桥石拱一度重见天日。图中石桥位于宿州路与金斗河交点。',
    facts: [{ k: '今地', v: '宿州路、中菜市巷附近' }, { k: '重修', v: '嘉靖三十五年（1556）' }],
    sourceIds: ['hfwb-qiao', 'qingfz'],
    confidence: '位置较明确',
    posNote: '按今宿州路与中菜市巷相对位置定点。',
    ringRadius: 3.0,
  },
  {
    id: 'huizhengqiao', name: '惠政桥', alias: '县桥', kind: 'bridge', layer: 'roads', priority: 3,
    position: [35, 1.4, -59], target: [35, 0.5, -59], view: [34, 42, 30],
    lede: '阜阳路一带跨金斗河的县桥，嘉靖三十五年重修。',
    body: '惠政桥俗称县桥，始建于五代，是庐州城内古老的桥梁之一。桥跨金斗河，连接城北街市与县治方向；旧时桥边有县桥街、县桥小学等地名。\n\n嘉靖三十五年（1556）张瀚重修三桥，惠政桥即在其中。今桥已不存，图中以单孔石拱桥示意。',
    facts: [{ k: '别称', v: '县桥' }, { k: '创建', v: '五代' }, { k: '重修', v: '嘉靖三十五年（1556）' }],
    sourceIds: ['hfwb-qiao', 'qingfz'],
    confidence: '位置较明确',
    posNote: '按今阜阳路、淮河路交会处一带的旧桥记载定点。',
    ringRadius: 3.0,
  },
  {
    id: 'fuqiao', name: '浮桥', alias: '三桥之一', kind: 'bridge', layer: 'roads', priority: 3,
    position: [80, 1.2, -19], target: [80, 0.5, -19], view: [40, 48, 32],
    lede: '城东南跨金斗河的舟桥，嘉靖三十五年重修。',
    body: '明嘉靖间庐州知府张瀚重修城中三桥，除镇淮、惠政二桥外，还有"跨于城之东南者"的浮桥。其始建于弘治间知府马金的修桥之举，至嘉靖时桥圮，复由张瀚修复。\n\n浮桥以舟船并排、上铺木板而成。图中以五舟载板、设栏索示意，位置依"城之东南"推定。',
    facts: [{ k: '形制', v: '舟船并排、木板上铺' }, { k: '方位', v: '城东南金斗河上' }],
    sourceIds: ['hfwb-qiao', 'qingfz'],
    confidence: '示意性选址',
    posNote: '文献仅言"跨于城之东南"，确切桥址无考。',
    ringRadius: 3.5,
  },
  {
    id: 'jindouhe', name: '金斗河', alias: '九狮河', kind: 'river', layer: 'water', priority: 1,
    position: [91, 0.7, 12], target: [-45, 0.5, -58], view: [-30, 64, 40],
    lede: '由西入城、穿街过桥的庐州母亲河，两岸是全城最繁忙的市肆。',
    body: '金斗河源出西乡诸山，汇于水西门，穿城东流，经镇淮、惠政、九狮诸桥，再由时雍门下水关出城，汇入淝水；城内九曲水自西南来，至藏舟浦汇入。府志说庐州"西高而东下"，山水易涨易竭；春夏水盛，东关常受其患。\n\n正德中水关一度筑埭障水，嘉靖二十五年（1546）张瀚拆除水西门旧堤，复通城河；嘉靖三十五年（1556）又重修城中三桥。图中河道与穿城路径按文献中的水口、桥位和街巷关系综合拟合，并以清嘉庆城图校核其与城垣、主要街道的相对位置，不代表逐段实测。',
    facts: [{ k: '入城', v: '西水关 · 水西门' }, { k: '出城', v: '时雍门下水关' }, { k: '主要桥', v: '镇淮 · 惠政 · 九狮' }],
    quote: { text: '郡址西高而东下，蜀山、鸡鸣山、土山诸水，汇于水西门，迳城中金斗河。', cite: '清·张纯修《庐州府志》卷六' },
    sourceIds: ['qingfz', 'mingfz', 'hfwb-qiao', 'zhongan-minsu', 'jiaqing-map'],
    confidence: '走向推定',
    posNote: '依水口、桥位与街巷关系拟合，个别河弯为示意。',
    ringRadius: 4.2,
  },
  {
    id: 'jindouwei', name: '金斗圩', alias: '金斗河南 · 城西南水面', kind: 'river', layer: 'water', priority: 3,
    position: [-62, 1.0, 51], target: [-62, 0.5, 51], view: [52, 58, 38],
    lede: '清嘉庆城图在城西南、穿城金斗河之南绘有水面，标注"金斗圩"；它与天王寺后（北侧）的放生池是两个互不相连的独立水体。',
    body: '清嘉庆八年（1803）《合肥县傅郭城图》在城西南、穿城金斗河之南绘有一处椭圆形水面，旁标"金斗圩"；它在金斗河干流南岸的城西南低地。金斗圩与金斗河、金斗墩共同构成城西一带的水陆地貌，但它并非护城河或城内行船的金斗河。\n\n天王寺后（寺北）的放生池是佛教寺属的另一座小池，位置在城内偏西，与该圩塘隔城相望，两者池岸不相交、也不相连，不能合并成同一片水面。"圩"可指圩田，也可指低洼水塘；金斗圩究竟是常年水面还是季节性积水，旧图未详。本图以浅水圩塘表现清图所见的城西南水景；嘉靖时是否已有同等规模的水面，不能确定。',
    facts: [{ k: '资料', v: '清嘉庆八年《合肥县傅郭城图》' }, { k: '性质', v: '城西南低洼水面（圩/堰未详）' }, { k: '位置', v: '金斗河南岸 · 城西南隅' }, { k: '与放生池', v: '两处独立水体，不相连、不重叠' }],
    sourceIds: ['jiaqing-map', 'qingfz'],
    confidence: '清图有绘 · 性质待考',
    posNote: '按清嘉庆城图水陆相对关系置于金斗河南岸、府城西南隅；模型避让金斗河、九曲水、官署与寺后放生池，取池界示意，不是图谱逐点测量。放生池在偏西北的天王寺后，是另一座寺属池沼，两池不合并、不重叠。嘉靖时是否已有此圩塘，旧志无明文。',
    ringRadius: 7.0,
  },
  {
    id: 'baogongci', name: '包公祠', alias: '香花墩 · 包公书院', kind: 'shrine', layer: 'sites', priority: 1,
    position: [62, 5.4, 94.0], target: [62, 2.2, 94.0], view: [58, 72, 80],
    lede: '南薰门外偏东、护城河沙洲香花墩上的包拯纪念建筑；明弘治间建为包公书院，嘉靖十八年（1539）重修。',
    body: '今合肥包公祠所在的香花墩，在合肥城南，旧志称在城东南门外濠中、南薰门外包河小洲，四面环水。北宋治平三年（1066）庐州兴化寺已有最早的一座包孝肃公祠堂；后世的纪念祠宇屡有移建。明弘治年间（1488—1505），知府宋鉴把洲上旧浮图寺改建为“包公书院”，并改洲名香花墩；嘉靖己亥（1539），御史杨瞻重修，正堂三间祀包拯遗像，题“庐阳正气”。\n\n称名有异说。中国文物网等旧说称此次为增建或改称“包孝肃公祠”；2024年《合肥全攻略》的《合肥人，为什么要去包公祠？（上）》据清晰书影与原图题名考订，嘉靖十八年重修后仍称包公书院，并未改名，当时的“包公祠”当指县学西的景贤书院，包公家庙另建。本版将两说并存，三维场景仍只表现这一处岛上的明代书院。\n\n位置在护城河的沙洲上。万历府治图把它画在南薰门外偏东、城东南水湾的洲中；本版将“包河”表现为主城东南段护城河水面局部展宽的河湾，香花墩是河湾中四面环水的一处沙洲，而不是离城较远的独立湖塘，也不是岸上的半岛。其位置取“南薰门外偏东、城东南壕水”的记载和明、清城图之间的相对方位，仍为示意。\n\n明末建筑毁于战火，清顺治、乾隆、同治、光绪间屡次重修，现存建筑为清光绪年间的重修格局。图中按明代格局表现书院与祠，并以石桥连接岛南岸。',
    facts: [{ k: '图上方位', v: '南薰门外偏东 · 护城河沙洲香花墩' }, { k: '位置类型', v: '城东南护城河拓宽河湾的沙洲，四面环水' }, { k: '始建书院', v: '明弘治间（1488—1505）' }, { k: '万历原图题名', v: '包公书院' }],
    sourceIds: ['wenwu-baogong', 'anhuinews-baogong', 'hfwenbo', 'qingfz'],
    confidence: '位置较明确 · 明建清修',
    posNote: '据《合肥县志》所引“今移建其祠于南门外”及明万历、清嘉庆城图，置于南薰门外偏东的护城河沙洲；旧稿误把包河画成城外远隔的独立湖塘，本次已移回城东南护城河水面展宽的河湾中，与护城河连为一体。洲形、桥位与建筑体量仍为示意。',
    ringRadius: 8.2,
  },
  {
    id: 'xiaoyaojin', name: '逍遥津', alias: '古津渡 · 后世窦家池', kind: 'ferry', layer: 'sites', priority: 1,
    position: [72, 3.0, -83.2], target: [66, 1.4, -83.2], view: [50, 68, 44],
    lede: '古淝水津渡；五代以后逐渐纳入城郭，明嘉靖时已是城内东北隅的一片池沼。',
    body: '逍遥津原为古淝水边的一处渡口。公元215年孙权率军攻合肥，张辽等在此附近以少胜多，留下"张辽威震逍遥津"的故事。唐末筑罗郭、五代修外罗城后，逍遥津逐渐被纳入庐州城内；明代正德七年（1512）西水关堵塞后水源渐断，嘉靖时已萎缩为城东北的一片池沼。\n\n明万历年间，乡贤窦子偁归乡，疏浚旧津、建别墅祠堂，始称"窦家池"；入清后又数易其主，成为著名的私家池园。本图断代为嘉靖三十五年（1556），取尚未称窦家池之时；据清嘉庆城图所示位置，将其置于城内东北隅、教弩台北，以水面、洲渚与小桥示意。亭榭仅为景观意象，不采用近现代公园格局。',
    facts: [{ k: '性质', v: '古津渡 · 明代城内池沼' }, { k: '方位', v: '城东北隅 · 教弩台北' }, { k: '后世名称', v: '窦家池' }, { k: '三国旧事', v: '215年逍遥津之战' }],
    sourceIds: ['hfwb-xiaoyao', 'hfwb-xiaoyao-2', 'jiaqing-map', 'hfwb-men'],
    confidence: '位置经清图校正',
    posNote: '以清嘉庆八年《合肥县傅郭城图》城内东北隅"窦家池"校正；嘉靖时水面范围与津渡位置无详载。',
    ringRadius: 9.0,
  },
  {
    id: 'feiningqiao', name: '肥宁桥', alias: '嘉靖二十五年（1546）建', kind: 'bridge', layer: 'roads', priority: 3,
    position: [-114, 1.6, -55], target: [-114, 0.8, -55], view: [-52, 54, 38],
    lede: '张瀚治水时在水西门外所建三拱石桥，桥成而水患始宁。',
    body: '嘉靖二十五年（1546）张瀚出任庐州知府，正值大旱饥荒。赈灾之后，他巡田见平原一遇大雨便成汪洋，遂拆除水西门阻水旧堤，疏通城河，并在水西门外建三拱石桥一座，横跨肥河，又沿西北支流修单拱桥，形成分洪水网。\n\n时人吴廷翰取"兹水为民患久矣，至今而始宁"之意，题名"肥宁桥"。图中以三孔石桥横跨西来河道，仅示其水利意义。',
    facts: [{ k: '建年', v: '嘉靖二十五年（1546）' }, { k: '形制', v: '三拱石桥' }, { k: '主持', v: '知府张瀚' }],
    sourceIds: ['hfwb-qiao'],
    confidence: '位置较明确',
    posNote: '按"水西门外、横跨肥河"的记载在水关西侧布置，具体桥位与规模待考。',
    ringRadius: 4.5,
  },
  {
    id: 'jiuqu', name: '九曲水', alias: '城内西南支流 · 藏舟浦入金斗河', kind: 'river', layer: 'water', priority: 1,
    position: [4, 1.05, 51.8], target: [1.8, 0.45, 22], view: [46, 74, 58],
    lede: '嘉庆《合肥县志》所称“在德胜门内”的城内支流，由西南曲折向东北，至藏舟浦入金斗河。',
    body: '嘉庆《合肥县志·山水志》载：“九曲水无源。在德胜门内。汇城西诸水，东过廻龙桥、永乐桥、会仙桥、赤阑桥、聚仙桥，折北过升仙桥、洛水桥、和平桥、指挥桥，至藏舟浦，入金斗河。”它并非金斗河，而是城内另一条较窄的水道，自城西南曲折流向东北，在金斗河畔的藏舟浦（约今六安路西侧一带）汇入。\n\n本版据这段记载和诸桥的今地（益民街、六安路一带），把九曲水补成一条窄溪，绘出九座旧桥。首尾、弯曲和宽度均为示意；旧志称其“无源”，也有汇城西诸水与源出金斗河的不同说法，水口和流向细节尚待详考，不能当作实测河道。',
    facts: [{ k: '文献', v: '嘉庆《合肥县志·山水志》' }, { k: '走向', v: '德胜门内 → 藏舟浦入金斗河' }, { k: '旧桥', v: '回龙、永乐、会仙、赤阑、聚仙、升仙、洛水、和平、指挥' }],
    sourceIds: ['hfwb-shuiqiao', 'jiaqing-map'],
    confidence: '晚出方志补绘 · 走向示意',
    posNote: '据嘉庆府县志的九曲水桥序及嘉庆城图补绘；河位按今益民街—六安路一带的桥址和本图坐标示意，嘉靖时河宽、岸线不能据以实测。',
    ringRadius: 3.4,
  },
  {
    id: 'feishui', name: '南淝河', alias: '古称淝水 · 北、东护城河即其干流', kind: 'river', layer: 'water', priority: 1,
    position: [-28, 1.2, -100], target: [-28, 0.5, -100], view: [30, 55, -30],
    lede: '古称淝水；自西北来，沿北护城河向东，再顺东护城河南下，过大东门后折东流出。北、东两段环城水面就是南淝河干流本身。',
    body: '南淝河古称淝水，自城西北流经庐州老城北面，折向南，再折向东南流去；城北、城东的环水即其干流所经，西段与南段则是原有的护城河。宋代以后另引淝水一支由西水关入城，穿城的一段称金斗河；正德中水关筑埭，河水改绕外濠，嘉靖二十五年（1546）张瀚拆堤复通后，金斗河又与城东濠水相会。\n\n庐州城“左淮右淝”的水上交通，使之成为江淮之间的都会；逍遥津原是古淝水滨的一处津渡。此前两版画法都不准确：一版把城东的南淝河画成孤立河道；一版又用两处濠口把这条孤立河道接到护城河上。两版都把干流和北、东护城河当成了两套水面；后来又把出城河段画到了城东南角，同样偏南。本图改为一条连续干流：上游自西北来，在西北口入北护城河，沿北段向东、再沿东段南行，过淮河路桥（大东门桥）后，于大东门附近折东流出，并不绕到城东南角才出濠；西、南两面的环水仍是原有护城河，与北、东段同属一条连续水带。四里河在城西北外从上游汇入，板桥河仍按旧图的水系关系在城东北汇入北护城河偏东段；两条支流仅作大致方位示意，不是实测河道。',
    facts: [{ k: '今名', v: '南淝河（古淝水）' }, { k: '干流路径', v: '西北入北护城河 → 东护城河过大东门 → 折东流出' }, { k: '护城河关系', v: '北、东段环水即干流；西、南段为原有护城河' }, { k: '主要支流', v: '四里河（城西北上游汇入）、板桥河（城东北入北护城河），示意' }],
    sourceIds: ['hfszx-huanqu', 'hfwb-shuiqiao', 'qingfz', 'hfwb-xiaoyao', 'silihe-ahwang', 'nanfeihe-baike'],
    confidence: '走向示意 · 北、东护城河即南淝河干流',
    posNote: '据今环城水系“北段、东段属南淝河干流，西段、南段为原有护城河”的关系及嘉庆城图定位：南淝河上游入北护城河，沿北、东环水南行，过大东门后不久便折东流出；旧稿把它画到城东南角出濠，方向偏南，本次北移到大东门附近。环内是同一片连续水面，并非城东另有一条河再开濠口接入。河宽、岸线、折东具体位置仍是示意；四里河、板桥河仅标大致方位，不作实测。',
    ringRadius: 6.2,
  },
  {
    id: 'silihe', name: '四里河', alias: '南淝河上游支流 · 西北来水', kind: 'river', layer: 'water', priority: 1,
    position: [-154, 1.0, -131], target: [-154, 0.5, -131], view: [-22, 58, 34],
    lede: '南淝河上游支流，自西北方向南流汇入干流；图中只标大致来水方向与汇流区。',
    body: '四里河是南淝河上游支流，源出今长丰县岗集镇青峰岭一带，南流经合肥西北部，于南淝河上游汇入。施维奇《四里河：与众不同的“施水枝津”》等文还讨论它曾是古施水枝津、秦汉合肥古城护城河。那说的是更早的城址与水系，不是明嘉靖庐州府城（今环城马路内）的护城河，也不能与城东南包河的香花墩混作一处。\n\n三维图在城西北外围用一段由西北向东南的细水示意四里河，在城西北外汇入南淝河上游（入北护城河之前），以见其位于板桥河汇口更上游的一侧。此线只交代大致方位、相对次序和汇流区，不表示今源流长度、濉溪路／肥西路桥位、河宽与堤岸；切勿据此量距或恢复明代的水库、河道细节。',
    facts: [{ k: '今属', v: '南淝河上游支流' }, { k: '大略走向', v: '自西北而来，南流入南淝河' }, { k: '别称／旧说', v: '三岔河；有古施水枝津、秦汉古城护城河之考' }],
    sourceIds: ['silihe-ahwang', 'nanfeihe-baike', 'hfszx-huanqu'],
    confidence: '现代水系关系示意 · 约位不量距',
    posNote: '据今南淝河上游支流关系及文章所记四里河大致方位，在城西北外围画一段由西北向东南的示意水线，于城西北外汇入南淝河上游；河口、河宽、长度并非明代实测或现代河道测绘。',
    ringRadius: 4.0,
  },
  {
    id: 'banqiaohe', name: '板桥河', alias: '南淝河左岸支流 · 城东北来水', kind: 'river', layer: 'water', priority: 1,
    position: [91, 1.0, -102.5], target: [91, 0.5, -102.5], view: [15, 58, 38],
    lede: '南淝河左岸支流，自北向南流经合肥北城区，在城东北汇入南淝河；图中只标大致位置。',
    body: '板桥河是南淝河左岸支流，从今长丰县一带南流，穿合肥北城区，在双岗东侧附近汇入南淝河；亦有考证以今逍遥津东北的干流汇合处当之。上游今有张桥水库等，均属现代地貌，不能直接搬进1556年。\n\n本图按“自北向南、于城东北汇入南淝河”的相对关系，以一段示意水线画在四里河以东、偏下游的一侧，并接在北护城河偏东段。此处北护城河本身就是南淝河干流，不是另有一条干流在濠外等它来汇。板桥河与四里河是两条不同的支流，也不同于护城河；其河宽、精确河口与双岗旧地形皆待考，这里只作大致位置提示，不能据以量距。',
    facts: [{ k: '今属', v: '南淝河左岸支流' }, { k: '大略方位', v: '城东北，自北向南汇入北护城河（即南淝河干流）' }, { k: '上游今貌', v: '有张桥水库等现代工程，不入场景' }],
    sourceIds: ['nanfeihe-baike', 'hfszx-huanqu'],
    confidence: '现代水系关系示意 · 约位不量距',
    posNote: '据今南淝河支流资料所记“自北向南、双岗东侧入南淝河”等相对关系，在城东北外围作示意水线，接于北护城河偏东段；该段环城水面即南淝河干流。非精确河口、河宽或明代水系测绘。',
    ringRadius: 4.0,
  },
  {
    id: 'fangshengchi', name: '放生池', alias: '天王寺后 · 万历府治图原题', kind: 'river', layer: 'water', priority: 2,
    position: [-85.0, 0.65, -2.6], target: [-85.0, 0.7, -2.6], view: [28, 40, 42],
    lede: '天王寺后（北侧）的寺属池沼；万历《庐州府治之图》在此明确题写“放生池”。',
    body: '万历《庐州府志》卷首《庐州府治之图》在城内西北偏南、天王寺上方的位置题写“放生池”，与“天王寺”上下相邻：池在寺后（北），寺在池前（南）。旧稿补建天王寺时没有把这一处原题池沼一同表现。\n\n放生池是佛寺护生、放生的池沼，与城外的包河、环城护城河以及城内的金斗河不是同一水体。原图在此只画写景式池形并题名，没有可据以量测的池岸尺寸、进排水口、桥亭或修建年代。三维据原题在天王寺北侧补出这一处城中池：椭圆形水面有石岸，点缀荷叶与少量岸柳，作为寺后池沼的示意，不是对某一考古遗址范围或明代池形的实测复原。',
    facts: [{ k: '原题', v: '放生池' }, { k: '图上位置', v: '天王寺后（北侧） · 城内西偏南' }, { k: '性质', v: '寺后护生池沼，非护城河或包河' }],
    sourceIds: ['wanli-map'],
    confidence: '万历图原题 · 位置相邻、池形示意',
    posNote: '按万历府治图原题“放生池”与“天王寺”上下相邻的关系，置于天王寺后（北侧），与寺一前一后相邻；池岸轮廓、水面大小、岸柳与附属细部皆为示意，不表示实测。',
    ringRadius: 4.6,
  },
];
HOTSPOTS.push(...RECENT_SITES);

// ── 清嘉庆八年版的取舍 ───────────────────────────────────────────────
// 本版直接以清嘉庆《合肥县傅郭城图》为主要底图。
// RECENT_SITES 首版是清代确证的贡院、天后宫；第二轮 qing-census.js 再按清志祠祀门、
// 嘉庆县志街巷名与近代寺观名录补入34处城内建筑（分“方位较明确／待考示意”等级）。
// 明万历图新增的三十二处不原样照搬，只有另有清代证据者才以清名重列；
// 明代卫、察院不列入清版；天王寺后的放生池与城西南金斗圩则作为两处不同的独立水体分别保留。
const QING_REMOVE = new Set(['lvzhouwei', 'chayuan']);
for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
  if (QING_REMOVE.has(HOTSPOTS[i].id)) HOTSPOTS.splice(i, 1);
}
for (const id of QING_REMOVE) {
  const idx = SITE_AREAS.findIndex((area) => area.id === id);
  if (idx >= 0) SITE_AREAS.splice(idx, 1);
}
for (const [id, patch] of Object.entries(QING_OVERRIDES)) {
  const hotspot = HOTSPOTS.find((item) => item.id === id);
  if (hotspot) Object.assign(hotspot, patch);
}

// 原共用来源表是从明代版沿用的，改写其中与本版断代直接相关的几条说明。
{
  const jiaqing = SOURCES.find((source) => source.id === 'jiaqing-map');
  if (jiaqing) jiaqing.note = '本图断代与主要底图：嘉庆八年《合肥县傅郭城图》所绘七门、金斗河、九曲水、内湖、官学、贡院、包公祠与主要街巷，是本版空间布局的第一依据。原图是写景式木刻，不能量距。';
  const gongyuan = SOURCES.find((source) => source.id === 'hfwb-gongyuan');
  if (gongyuan) gongyuan.note = '该文梳理明代正学书院、清初庐阳书院至庐州府试院（贡院）的沿革，并引嘉庆《合肥县志》所载试院建筑清单；本版取其清代贡院部分及“贡院北与庐州营隔街相望”等记载。文中关于明万历图书院旧读的讨论不属本版断代，详见明代版校读说明。';
  const wanli = SOURCES.find((source) => source.id === 'wanli-map');
  if (wanli) wanli.note = '明万历府志图只用于对照明代书院、寺观、衙署的沿革，不再作为清嘉庆八年城内建筑位置的主要依据。万历图清晰校读版及明版三维的逐条考订见 reference/wanli-reading/。';
}

export const TOUR = QING_TOUR;
export const TIMELINE = QING_TIMELINE;
