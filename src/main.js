import * as THREE from 'three';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { buildCity } from './city.js';
import {
  HOTSPOTS, TOUR, SOURCES, LAYERS, TIMELINE, WORLD,
} from './layout.js';

const $ = (selector, root = document) => root.querySelector(selector);
const pad2 = (value) => String(value).padStart(2, '0');
const esc = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const CATEGORY = {
  gate: '城门', tower: '楼阁', office: '官署', school: '学宫', temple: '寺观',
  shrine: '祠庙', bridge: '桥梁', river: '河渠', watergate: '水关', market: '市肆',
  military: '武备', ferry: '津渡', granary: '仓廪', bureau: '公廨', altar: '坛祠',
  pavilion: '亭',
};
const CATEGORY_EN = {
  gate: 'CITY GATE', tower: 'TOWER', office: 'OFFICE', school: 'ACADEMY', temple: 'TEMPLE',
  shrine: 'SHRINE', bridge: 'BRIDGE', river: 'WATERWAY', watergate: 'WATER GATE', market: 'MARKET',
  military: 'DRILL GROUND', ferry: 'FORD', granary: 'GRANARY', bureau: 'OFFICE', altar: 'ALTAR',
  pavilion: 'PAVILION',
};

const sourcesById = new Map(SOURCES.map((source) => [source.id, source]));
const hotspotsById = new Map(HOTSPOTS.map((hotspot) => [hotspot.id, hotspot]));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.matchMedia('(max-width: 980px)').matches;

const dom = {
  canvas: $('#scene'),
  loading: $('#loading'),
  app: $('#app'),
  leftPanel: $('#left-panel'),
  infoPanel: $('#info-panel'),
  infoContent: $('#info-content'),
  labels: $('#labels'),
  tourList: $('#tour-list'),
  layerList: $('#layer-list'),
  drawer: $('#drawer'),
  drawerBackdrop: $('#drawer-backdrop'),
  drawerContent: $('#drawer-content'),
  drawerClose: $('#drawer-close'),
  mobileMenu: $('#mobile-menu'),
  leftClose: $('#left-close'),
  infoClose: $('#info-close'),
  btnOverview: $('#btn-overview'),
  btnAutoTour: $('#btn-autotour'),
  btnNotes: $('#btn-notes'),
  btnFullscreen: $('#btn-fullscreen'),
  topToolbar: $('.top-toolbar'),
  mobileBar: $('.mobile-bar'),
  compass: $('#compass'),
  compassRose: $('#compass-rose'),
  scaleLabel: $('#scale-label'),
  scaleLine: $('#scale-line'),
  toast: $('#toast'),
};

let renderer;
let scene;
let camera;
let controls;
let city;
let selectedId = null;
let activeTourIndex = -1;
let autoTourActive = false;
let autoInterval = null;
let camTween = null;
let selectionRing = null;
let waterBumpMap = null;
let showLabels = true;
let labelEntries = [];
let labelSizes = new Map();
let bannerNodes = [];
let toastTimer = null;
let pointerDown = null;
let lastFrame = performance.now();
let elapsed = 0;
let frameNumber = 0;
let drawerReturnFocus = null;
let sceneReady = false;

const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
const tempForward = new THREE.Vector3();
const tempRight = new THREE.Vector3();
const tempP0 = new THREE.Vector3();
const tempP1 = new THREE.Vector3();
const tempVec = new THREE.Vector3();
const clockStart = performance.now();

/* -------------------------------------------------------------------------- */
/* Sky, lights, renderer                                                       */
/* -------------------------------------------------------------------------- */

function createSkyTexture() {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#193a43');
  gradient.addColorStop(0.22, '#365b60');
  gradient.addColorStop(0.38, '#6e8987');
  gradient.addColorStop(0.47, '#aeb5a2');
  gradient.addColorStop(0.51, '#d9d1b8');
  gradient.addColorStop(0.56, '#e2d5b6');
  gradient.addColorStop(0.66, '#c6c1a6');
  gradient.addColorStop(0.82, '#a9b09b');
  gradient.addColorStop(1, '#8e9c89');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // soft, wide bands of haze along the horizon
  const haze = ctx.createLinearGradient(0, height * 0.43, 0, height * 0.58);
  haze.addColorStop(0, 'rgba(244, 228, 191, 0)');
  haze.addColorStop(0.45, 'rgba(246, 227, 188, 0.25)');
  haze.addColorStop(1, 'rgba(237, 222, 191, 0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, height * 0.4, width, height * 0.22);

  // quiet, painterly cloud masses
  const cloudSeeds = [
    [0.11, 0.37, 0.18, 0.036], [0.33, 0.31, 0.22, 0.034], [0.62, 0.38, 0.18, 0.026],
    [0.81, 0.33, 0.24, 0.036], [0.49, 0.43, 0.26, 0.023], [0.92, 0.41, 0.15, 0.025],
    [0.24, 0.44, 0.24, 0.02], [0.73, 0.46, 0.23, 0.021],
  ];
  for (const [cx, cy, rx, ry] of cloudSeeds) {
    const x = cx * width;
    const y = cy * height;
    const rr = rx * width;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, 'rgba(246, 237, 213, 0.19)');
    g.addColorStop(0.55, 'rgba(239, 230, 207, 0.08)');
    g.addColorStop(1, 'rgba(239, 230, 207, 0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.translate(-x, -y);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // a barely-there warm glow above the horizon
  const glow = ctx.createRadialGradient(width * 0.31, height * 0.45, 0, width * 0.31, height * 0.45, height * 0.33);
  glow.addColorStop(0, 'rgba(255, 234, 189, 0.3)');
  glow.addColorStop(0.35, 'rgba(255, 225, 173, 0.1)');
  glow.addColorStop(1, 'rgba(255, 225, 173, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function setupRenderer() {
  renderer = new THREE.WebGLRenderer({
    canvas: dom.canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x708681, 1);
}

function setupScene() {
  scene = new THREE.Scene();
  const sky = createSkyTexture();
  scene.background = sky;
  scene.backgroundIntensity = 0.9;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTarget = pmrem.fromEquirectangular(sky);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.72;
  pmrem.dispose();

  scene.fog = new THREE.FogExp2(0xc5c3ab, 0.00048);

  camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 1, 4000);
  camera.position.fromArray(WORLD.opening.position);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.fromArray(WORLD.opening.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.rotateSpeed = 0.58;
  controls.zoomSpeed = 0.82;
  controls.panSpeed = 0.78;
  controls.minDistance = WORLD.camera.minDistance;
  controls.maxDistance = WORLD.camera.maxDistance;
  controls.minPolarAngle = 0.28;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.screenSpacePanning = false;
  controls.zoomToCursor = true;
  controls.update();

  const hemi = new THREE.HemisphereLight(0xe5f0e9, 0x77694f, 1.06);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe9c7, 3.0);
  sun.position.set(-255, 355, 275);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -265;
  sun.shadow.camera.right = 265;
  sun.shadow.camera.top = 235;
  sun.shadow.camera.bottom = -235;
  sun.shadow.camera.near = 40;
  sun.shadow.camera.far = 1050;
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.62;
  sun.shadow.radius = 3.5;
  scene.add(sun);
  scene.add(sun.target);

  const fill = new THREE.DirectionalLight(0xc2dde2, 0.46);
  fill.position.set(220, 170, -220);
  scene.add(fill);

  const ambient = new THREE.AmbientLight(0xf6ead4, 0.18);
  scene.add(ambient);
}

/* -------------------------------------------------------------------------- */
/* Cards, tour, labels                                                         */
/* -------------------------------------------------------------------------- */

function factRows(facts) {
  if (!facts || !facts.length) return '';
  return `<dl class="facts">${facts.map((fact) => `<div><dt>${esc(fact.k)}</dt><dd>${esc(fact.v)}</dd></div>`).join('')}</dl>`;
}

function sourceChips(ids) {
  const chips = (ids || [])
    .map((id) => sourcesById.get(id))
    .filter(Boolean)
    .map((source) => `<button type="button" class="source-chip" data-source="${esc(source.id)}">${esc(source.short)}</button>`)
    .join('');
  return chips ? `<div class="info-sources"><span>史料</span>${chips}</div>` : '';
}

function tourControlsFor(hotspotId) {
  const index = TOUR.findIndex((stop) => stop.id === hotspotId);
  if (index < 0) return '';
  return `
    <div class="tour-controls">
      <button type="button" class="tour-nav" data-tour-delta="-1">← 上一处</button>
      <span class="tour-step">${pad2(index + 1)} / ${pad2(TOUR.length)}</span>
      <button type="button" class="tour-nav" data-tour-delta="1">下一处 →</button>
    </div>`;
}

function renderHotspotInfo(hotspot) {
  const paragraphs = (hotspot.body || '').split(/\n{2,}/).filter(Boolean)
    .map((paragraph) => `<p>${esc(paragraph)}</p>`).join('');
  const quote = hotspot.quote
    ? `<blockquote class="info-quote">${esc(hotspot.quote.text)}<cite>—— ${esc(hotspot.quote.cite)}</cite></blockquote>`
    : '';
  return `
    <div class="info-kicker">${CATEGORY[hotspot.kind] || '古迹'} <small>${CATEGORY_EN[hotspot.kind] || 'SITE'}</small></div>
    <h2 class="info-title">${esc(hotspot.name)}</h2>
    <div class="info-alias">${esc(hotspot.alias || '')}</div>
    ${hotspot.lede ? `<p class="info-lede">${esc(hotspot.lede)}</p>` : ''}
    <div class="info-body">${paragraphs}</div>
    ${quote}
    ${factRows(hotspot.facts)}
    <div class="position-note"><b>定位精度 · ${esc(hotspot.confidence || '示意定位')}</b>${esc(hotspot.posNote || '')}</div>
    ${sourceChips(hotspot.sourceIds)}
    ${tourControlsFor(hotspot.id)}
  `;
}

function renderOverviewInfo() {
  return `
    <div class="info-kicker">城图总览 <small>OVERVIEW</small></div>
    <h2 class="info-title">庐州府城</h2>
    <div class="info-alias">明嘉靖三十五年 · 公元1556年</div>
    <p class="info-lede">府治合肥，襟淮带淝。二水穿城而过，七门沿垣而立。</p>
    <div class="info-body">
      <p>嘉靖三十五年（1556）的庐州城附郭合肥县，周回七门二水关。金斗河自西水关入城、穿市东出时雍门；九曲水自西南绕行城内，至藏舟浦入金斗河；城北、城东则为南淝河所绕。</p>
      <p>主要官署、府学与县学的位置据明万历《庐州府志·庐州府治之图》，参校康熙、光绪城图；城郭与街巷骨架据清嘉庆八年《合肥县傅郭城图》。整体仍属示意复原，点击地名或建筑可读其沿革与史料。</p>
    </div>
    <blockquote class="info-quote">郡址西高而东下，蜀山、鸡鸣山、土山诸水，汇于水西门，迳城中金斗河。<cite>—— 清·张纯修《庐州府志》卷六</cite></blockquote>
    ${factRows([
      { k: '断代', v: '明嘉靖三十五年 · 1556' },
      { k: '城垣', v: '明府志载周4706丈，城门七、水关二' },
      { k: '水系', v: '金斗河、九曲水穿城；南淝河绕北东' },
      { k: '城门', v: '威武、时雍、南薰、德胜、西平、水西、拱辰' },
    ])}
    <div class="position-note"><b>读图提示</b>左侧「循迹」可依次游历八处；点击图上地名与建筑可查看定位依据。城郭骨架据清嘉庆城图，主要建筑位置据万历府治图；街巷、民居为示意，建筑体量为辨识而放大。</div>
    ${sourceChips(['mingfz', 'wanli-map', 'jiaqing-map', 'kangxi-map'])}
    <button type="button" class="card-cta" data-tour-start="0">开始循迹 · 金斗河 <span aria-hidden="true">→</span></button>
  `;
}

function buildTourList() {
  const fragment = document.createDocumentFragment();
  TOUR.forEach((stop, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tour-item';
    button.dataset.index = String(index);
    button.innerHTML = `<span class="tour-num">${pad2(index + 1)}</span><span class="tour-copy"><span class="tour-title">${esc(stop.title)}</span><span class="tour-sub">${esc(stop.subtitle)}</span></span>`;
    button.addEventListener('click', () => {
      stopAutoTour(false);
      goTour(index);
    });
    fragment.appendChild(button);
  });
  dom.tourList.appendChild(fragment);
}

function buildLayerList() {
  const items = [
    ...LAYERS,
    { id: 'labels', label: '地名', hint: '显示或隐藏地名标注', color: '#a63f2f' },
  ];
  for (const layer of items) {
    const label = document.createElement('label');
    label.className = 'layer-item';
    label.title = layer.hint || '';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = true;
    input.id = `layer-${layer.id}`;
    input.dataset.layer = layer.id;
    input.setAttribute('aria-label', `显示或隐藏${layer.label}`);

    const switcher = document.createElement('span');
    switcher.className = 'layer-switch';

    const dot = document.createElement('span');
    dot.className = 'layer-dot';
    dot.style.setProperty('--dot', layer.color);

    const name = document.createElement('span');
    name.className = 'layer-label';
    name.textContent = layer.label;

    label.append(input, switcher, dot, name);
    input.addEventListener('change', () => {
      setLayerVisible(layer.id, input.checked);
    });
    dom.layerList.appendChild(label);
  }
}

function setLayerVisible(id, visible) {
  if (id === 'labels') {
    showLabels = visible;
    return;
  }
  if (!city || !city.groups) return;
  const group = city.groups[id];
  if (!group) return;
  group.visible = visible;
  if (renderer) renderer.shadowMap.needsUpdate = true;
}

function createLabels() {
  const fragment = document.createDocumentFragment();
  for (const hotspot of HOTSPOTS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `map-label kind-${hotspot.kind} layer-${hotspot.layer} is-hidden`;
    button.dataset.id = hotspot.id;
    button.tabIndex = -1;
    button.setAttribute('aria-hidden', 'true');
    button.setAttribute('aria-label', `${hotspot.name}，${hotspot.alias || ''}`);
    button.title = hotspot.alias ? `${hotspot.name} · ${hotspot.alias}` : hotspot.name;

    const body = document.createElement('span');
    body.className = 'label-body';
    body.textContent = hotspot.name;
    const stem = document.createElement('span');
    stem.className = 'label-stem';
    button.append(body, stem);

    button.addEventListener('click', (event) => {
      event.stopPropagation();
      stopAutoTour(false);
      selectHotspot(hotspot.id);
    });
    fragment.appendChild(button);
    labelEntries.push({ hotspot, el: button });
  }
  dom.labels.appendChild(fragment);
  measureLabels();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measureLabels).catch(() => {});
  }
}

function measureLabels() {
  for (const entry of labelEntries) {
    labelSizes.set(entry.hotspot.id, {
      width: entry.el.offsetWidth || 80,
      height: entry.el.offsetHeight || 34,
    });
  }
}

function setLabelVisibility(element, visible) {
  element.classList.toggle('is-hidden', !visible);
  element.tabIndex = visible ? 0 : -1;
  if (visible) element.removeAttribute('aria-hidden');
  else element.setAttribute('aria-hidden', 'true');
}

function getLabelObstacles() {
  const obstacles = [];
  const add = (element) => {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      obstacles.push({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom });
    }
  };
  if (!isMobile() || dom.leftPanel.classList.contains('is-open')) add(dom.leftPanel);
  if (dom.infoPanel.classList.contains('is-open')) add(dom.infoPanel);
  add(dom.topToolbar);
  if (isMobile()) add(dom.mobileBar);
  return obstacles;
}

function updateLabels() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const compact = width < 700;
  const cameraDistance = camera.position.distanceTo(controls.target);
  const obstacles = getLabelObstacles();
  const candidates = [];

  for (const entry of labelEntries) {
    const { hotspot, el } = entry;
    let allow = showLabels;
    if (allow) {
      const group = city.groups[hotspot.layer];
      if (!group || !group.visible) allow = false;
    }
    if (allow) {
      const selected = hotspot.id === selectedId;
      if (!selected) {
        if (hotspot.priority === 2) {
          const limit = hotspot.kind === 'gate' || hotspot.kind === 'watergate'
            ? 900
            : (compact ? 420 : 470);
          if (cameraDistance > limit) allow = false;
        }
        if (hotspot.priority === 3 && cameraDistance > (compact ? 230 : 330)) allow = false;
      }
    }

    if (allow) {
      tempVec.set(hotspot.position[0], hotspot.position[1], hotspot.position[2]).project(camera);
      if (tempVec.z > 1 || tempVec.z < -1) {
        allow = false;
      } else {
        const x = (tempVec.x * 0.5 + 0.5) * width;
        const y = (-tempVec.y * 0.5 + 0.5) * height;
        const labelSize = labelSizes.get(hotspot.id) || { width: 84, height: 34 };
        const outsideScreen = x - labelSize.width / 2 < 3
          || x + labelSize.width / 2 > width - 3
          || y - labelSize.height < 3
          || y > height - 3;
        if (outsideScreen) {
          allow = false;
        } else if (obstacles.some((rect) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom)) {
          allow = false;
        } else {
          candidates.push({ entry, x, y });
        }
      }
    }
    if (!allow) setLabelVisibility(el, false);
  }

  candidates.sort((a, b) => {
    const aSelected = a.entry.hotspot.id === selectedId ? 0 : 1;
    const bSelected = b.entry.hotspot.id === selectedId ? 0 : 1;
    if (aSelected !== bSelected) return aSelected - bSelected;
    return a.entry.hotspot.priority - b.entry.hotspot.priority;
  });

  const placed = [];
  for (const candidate of candidates) {
    const { entry, x, y } = candidate;
    const size = labelSizes.get(entry.hotspot.id) || { width: 84, height: 34 };
    const rect = {
      left: x - size.width / 2 - 2,
      right: x + size.width / 2 + 2,
      top: y - size.height - 2,
      bottom: y + 2,
    };
    const selected = entry.hotspot.id === selectedId;
    let blocked = false;
    for (const other of placed) {
      if (rect.left < other.right && rect.right > other.left && rect.top < other.bottom && rect.bottom > other.top) {
        blocked = true;
        break;
      }
    }
    if (blocked && !selected) {
      setLabelVisibility(entry.el, false);
      continue;
    }
    placed.push(rect);
    setLabelVisibility(entry.el, true);
    entry.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
  }
}

function updateLabelSelection() {
  for (const entry of labelEntries) {
    entry.el.classList.toggle('is-selected', entry.hotspot.id === selectedId);
  }
}

function updateTourActive() {
  const buttons = dom.tourList.querySelectorAll('.tour-item');
  buttons.forEach((button) => {
    button.classList.toggle('is-active', Number(button.dataset.index) === activeTourIndex);
  });
}

/* -------------------------------------------------------------------------- */
/* Camera, selection and info panel                                            */
/* -------------------------------------------------------------------------- */

function flyTo(target, position, duration = 1500) {
  camTween = {
    fromPosition: camera.position.clone(),
    toPosition: new THREE.Vector3(position[0], position[1], position[2]),
    fromTarget: controls.target.clone(),
    toTarget: new THREE.Vector3(target[0], target[1], target[2]),
    start: performance.now(),
    duration: prefersReducedMotion ? 1 : duration,
  };
  controls.enabled = false;
}

function cancelCameraTween() {
  if (!camTween) return;
  camTween = null;
  controls.enabled = true;
  controls.update();
}

function updateCameraTween(now) {
  if (!camTween) return false;
  const t = Math.min(1, (now - camTween.start) / camTween.duration);
  const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  camera.position.lerpVectors(camTween.fromPosition, camTween.toPosition, eased);
  controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, eased);
  if (t >= 1) {
    camera.position.copy(camTween.toPosition);
    controls.target.copy(camTween.toTarget);
    camTween = null;
    controls.enabled = true;
    controls.update();
  }
  return true;
}

function focusHotspot(hotspot, duration = 1500) {
  const [x, y, z] = hotspot.target;
  const [dx, dy, dz] = hotspot.view;
  flyTo([x, y, z], [x + dx, y + dy, z + dz], duration);
}

function selectionGroundY(hotspot) {
  if (hotspot.id === 'baogongci') return 0.33;
  if (hotspot.id === 'xiaoyaojin') return 0.31;
  if (hotspot.kind === 'altar') return 0.16;
  if (hotspot.kind === 'granary' || hotspot.kind === 'pavilion') return 0.13;
  if (hotspot.kind === 'river' || hotspot.kind === 'watergate') return 0.2;
  if (hotspot.kind === 'bridge') return 0.19;
  return 0.26;
}

function updateSelectionRing(hotspot) {
  if (!selectionRing) return;
  if (!hotspot) {
    selectionRing.visible = false;
    return;
  }
  selectionRing.visible = true;
  selectionRing.position.set(hotspot.target[0], selectionGroundY(hotspot), hotspot.target[2]);
  const baseScale = hotspot.ringRadius || 4.2;
  selectionRing.userData.baseScale = baseScale;
  selectionRing.scale.setScalar(baseScale);
}

function openInfo(html) {
  dom.infoContent.innerHTML = html;
  dom.infoPanel.scrollTop = 0;
  dom.infoPanel.classList.add('is-open');
}

function closeInfo({ clearSelectionState = true, stopTour = true } = {}) {
  if (stopTour) stopAutoTour(false);
  dom.infoPanel.classList.remove('is-open');
  if (clearSelectionState) {
    selectedId = null;
    activeTourIndex = -1;
    updateLabelSelection();
    updateTourActive();
    updateSelectionRing(null);
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}

function selectHotspot(id, options = {}) {
  const hotspot = hotspotsById.get(id);
  if (!hotspot) return;
  if (!options.fromAuto) stopAutoTour(false);
  selectedId = id;
  const index = TOUR.findIndex((stop) => stop.id === id);
  activeTourIndex = index;
  updateLabelSelection();
  updateTourActive();
  updateSelectionRing(hotspot);
  openInfo(renderHotspotInfo(hotspot));
  if (!options.noFocus) focusHotspot(hotspot, options.duration ?? 1550);
  if (options.noHash !== true) {
    history.replaceState(null, '', `#${encodeURIComponent(id)}`);
  }
  if (isMobile() && !options.keepMobilePanel) closeMobilePanel();
  dom.infoPanel.classList.add('is-open');
}

function showOverview(options = {}) {
  selectedId = null;
  activeTourIndex = -1;
  updateLabelSelection();
  updateTourActive();
  updateSelectionRing(null);
  if (options.openInfo !== false) {
    openInfo(renderOverviewInfo());
  }
  if (options.noHash !== true) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  if (options.fly !== false) {
    const overview = WORLD.camera.overview;
    flyTo(overview.target, overview.position, options.duration ?? 1700);
  }
}

function goTour(index, options = {}) {
  const length = TOUR.length;
  const wrapped = ((index % length) + length) % length;
  activeTourIndex = wrapped;
  if (!options.fromAuto) stopAutoTour(false);
  selectHotspot(TOUR[wrapped].id, {
    fromAuto: options.fromAuto,
    duration: options.fromAuto ? 1650 : 1400,
  });
}

/* -------------------------------------------------------------------------- */
/* Auto tour                                                                   */
/* -------------------------------------------------------------------------- */

function updateAutoButton() {
  dom.btnAutoTour.classList.toggle('is-active', autoTourActive);
  dom.btnAutoTour.setAttribute('aria-pressed', autoTourActive ? 'true' : 'false');
  dom.btnAutoTour.title = autoTourActive ? '暂停自动导览' : '每十二秒自动前往下一站';
}

function stopAutoTour(notify = true) {
  if (!autoTourActive && autoInterval === null) return;
  autoTourActive = false;
  if (autoInterval !== null) {
    clearInterval(autoInterval);
    autoInterval = null;
  }
  updateAutoButton();
  if (notify) showToast('自动导览已暂停');
}

function startAutoTour() {
  if (autoTourActive) return;
  autoTourActive = true;
  updateAutoButton();
  const selectedIndex = selectedId ? TOUR.findIndex((stop) => stop.id === selectedId) : -1;
  const infoOpen = dom.infoPanel.classList.contains('is-open');
  if (selectedIndex < 0 || !infoOpen) {
    goTour(selectedIndex >= 0 ? selectedIndex : 0, { fromAuto: true });
  } else {
    activeTourIndex = selectedIndex;
    updateTourActive();
  }
  autoInterval = setInterval(() => {
    goTour(activeTourIndex + 1, { fromAuto: true });
  }, 12000);
  showToast('自动导览 · 每 12 秒前往下一处');
}

/* -------------------------------------------------------------------------- */
/* Toast, drawer, mobile panel                                                 */
/* -------------------------------------------------------------------------- */

function showToast(message, duration = 2600) {
  if (!dom.toast) return;
  dom.toast.textContent = message;
  dom.toast.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toast.classList.remove('is-visible');
  }, duration);
}

function renderDrawerContent(stats) {
  const timeline = TIMELINE.map((item) => `
    <div class="timeline-item${item.year === '1556' ? ' is-current' : ''}">
      <div class="timeline-year">${esc(item.year)}<small>${esc(item.era)}</small></div>
      <div class="timeline-copy"><b>${esc(item.title)}</b><span>${esc(item.text)}</span></div>
    </div>`).join('');
  const sources = SOURCES.map((source, index) => `
    <div class="source-item" id="source-${esc(source.id)}">
      <span class="source-title"><span class="source-index">${pad2(index + 1)}</span>${esc(source.title)}</span>
      <a class="source-link" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.url)}</a>
      <p class="source-note">${esc(source.note)}</p>
    </div>`).join('');

  dom.drawerContent.innerHTML = `
    <section>
      <h3>关于这幅图</h3>
      <p>本图取<strong>明嘉靖三十五年（1556）</strong>为断面。其年知府张瀚重修镇淮、惠政、浮桥三桥；再往前十年，嘉靖二十五年（1546）他拆去水西门阻水旧堤、建肥宁桥，金斗河重新通流。因此图中所见是明末战火之前、城河尚通的一座庐州府城。</p>
      <div class="note-box">这是一幅基于方志、文献与古图作相对定位的<strong>历史示意复原</strong>：城墙、七门与城内水陆骨架以清嘉庆八年（1803）《合肥县傅郭城图》校正；城内官署、卫学与县学的相对位置，另以明万历《庐州府志》卷首《庐州府治之图》校正，并参校康熙三十六年、光绪十一年两志城图。两图分别晚于本图断代约247年、17至64年，只用于稳定的城市骨架与建筑相对方位；它不是考古测绘，也不是某一幅古地图的逐点扫描。</div>
    </section>

    <section>
      <h3>底图参照</h3>
      <p><strong>城郭骨架</strong>以清嘉庆八年（1803）《合肥县傅郭城图》为底图，校正了城郭北角、七门相对方位、金斗河两岸与城内东北的逍遥津、城西的金斗圩；城图所绘包公祠也在南薰门外偏东的护城河沙洲香花墩，本版据此移正。该图晚出约247年，图中的“北门大街”“窦家池”等名称及清代重建格局不能直接当作嘉靖原貌。</p>
      <a class="reference-figure" href="./reference/hefei-county-map-1803.png" target="_blank" rel="noopener">
        <img src="./reference/hefei-county-map-1803-preview.jpg" alt="清嘉庆八年《合肥县傅郭城图》" loading="lazy" decoding="async">
        <span>清嘉庆八年《合肥县傅郭城图》· 点击查看原始大图</span>
      </a>
      <p><strong>主要建筑位置</strong>以明万历《庐州府志》卷首《庐州府治之图》为主：图中西北官署带自西而东列合肥县、庐州府、庐州卫、乡贤祠、府学、名宦祠、西察院、公馆、东察院；城中心偏东又并列“景賢書院”“縣學”。本版据此重排官署带，补出合肥县学与察院公馆群，并以清康熙《府治合肥》图、清光绪《庐州府城图》参校其延续关系。后续补校又据《万历府治图》清晰校读版，把四座城仓、府西官廨亭学、北城东部及城内诸寺观、城中部关王庙与马神祠、乡贤祠、名宦祠、景贤书院，以及城外南坛、西坛等共32处新补入场景（另有伍子胥庙、中圣宫、佐圣宫、蔡公祠、织染局五处残字暂读，均标待考）。万历刻本晚于1556年约17至64年，是晚出的图像见证；另有文献所记正学书院（约嘉靖四十一至四十三年，1562–1564）晚于断代，仍不纳入场景。万历原图题名、包公书院与诸宫庙、仓廪坛祠的位置及校读更正，详见 reference/wanli-reading/README.md 的校读版说明。</p>
      <a class="reference-figure" href="./reference/nlc-wanli-luzhoufuzhi-p13-fuzhi-tu.png" target="_blank" rel="noopener">
        <img src="./reference/nlc-wanli-luzhoufuzhi-p13-fuzhi-tu.png" alt="明万历《庐州府志》卷首《庐州府治之图》" loading="lazy" decoding="async">
        <span>明万历《庐州府志·庐州府治之图》第13页 · 点击查看原图</span>
      </a>
    </section>

    <section>
      <h3>城与门</h3>
      <p>明《庐州府志》记庐州府城在东、南、西三面开门，北面仅一门：东为<strong>威武、时雍</strong>，南为<strong>南薰、德胜</strong>，西为<strong>西平、水西</strong>，北为<strong>拱辰</strong>；另有水关二，跨于水西、时雍之间，为金斗河出入之所。城垣在弘治间由知府马金大修。</p>
      <p>图中城圈与七门方位以清嘉庆城图校正，并结合今大东门、小东门、南薰门桥、大西门、水西门、北门等旧地名定位。南面二门中，德胜在西、南薰在东；北面拱辰门与今宿州路北端相接。月城、瓮城与城楼为类型化表达，其中威武门楼制在《合肥县志》与近代口述中即有不一致。</p>
    </section>

    <section>
      <h3>二水穿城，南淝河绕城</h3>
      <p>金斗河是理解这座城市的关键。清《庐州府志》说：</p>
      <div class="note-box">「郡址西高而东下，蜀山、鸡鸣山、土山诸水，汇于水西门，迳城中金斗河。」</div>
      <p>正德中水关曾因寇警筑埭闭塞；嘉靖二十五年张瀚拆堤复通，并建肥宁桥。图中金斗河依水口、桥位与街巷关系拟合：西入水关，经府学以北、十字街以南，再向东南出时雍门水关；具体河弯与岸线没有明代实测依据。</p>
      <p>城内还有第二条水道<strong>九曲水</strong>。嘉庆《合肥县志·山水志》记它「无源，在德胜门内，汇城西诸水」，东过廻龙桥、永乐桥、会仙桥、赤阑桥、聚仙桥，折北过升仙桥、洛水桥、和平桥、指挥桥，至藏舟浦入金斗河。本版据旧志桥序和今益民街—六安路一带的桥址，补绘九曲水与九座旧桥；河弯、宽度均为示意。</p>
      <p>城北与城东的环水本身就是<strong>南淝河</strong>（古淝水）干流所经，西段、南段才是原有护城河。图中以同一片环城水带表现，并在城北标出「南淝河」。旧时金斗河也常被称作城内南淝河；本图把穿城水道专称金斗河，把北、东环水标作南淝河。此前旧稿先把城东另画成一条孤立河道，后又用两处濠口把它接到护城河上，两种画法仍把干流与北、东护城河误作两套水面；现已改为：<strong>南淝河上游自西北入北护城河，沿北段向东，顺东段南行，过大东门（威武门）后不久便折东流出</strong>，不是绕到城东南角才出濠；环内无第二条平行干流，也无人工接濠口。另补绘<strong>四里河</strong>（在城西北外汇入南淝河上游）和<strong>板桥河</strong>（自北来、于城东北汇入北护城河偏东段，即干流）两条示意支流和可点选地名，只标大致方位、方向与汇流区，不表示明代实测河道。</p>
    </section>

    <section>
      <h3>沿革一瞬</h3>
      <div class="timeline">${timeline}</div>
    </section>

    <section>
      <h3>必须说明的不确定性</h3>
      <ul class="method-list">
        <li><strong>城周数字：</strong>明府志载「周围四千七百有六丈」。若按一丈约3.2米折算，已逾15公里，与今环城路约9公里的说法不合；可能涉及传抄、尺度或夸饰。本图不按此数直接缩放，城圈以今环城路走向为底本。</li>
        <li><strong>竖向比例：</strong>平面约以1单位合12米为参照；为让门楼、殿宇在沙盘上可辨，建筑高度、单体体量与树木体量明显放大，不能当作等比例建筑图使用。</li>
        <li><strong>普通民居：</strong>城内 ${stats.townHouses} 组普通房屋与城外 ${stats.hamletHouseCount} 组茅舍是算法生成的统计性填充，不是逐户复原；官署、寺观、城门、桥梁则依文献与相对方位作类型化重建。</li>
        <li><strong>底图年代：</strong>城郭骨架所据《合肥县傅郭城图》成于嘉庆八年（1803），比本图断代晚247年；建筑位置所据明万历《庐州府治之图》刻于万历年间（1573–1620），晚约17至64年。前者只取稳定的城郭、水系骨架；后者所绘是万历时期官署布局，不能证明嘉靖三十五年每一座建筑已完全如此。清代的北门大街、窦家池等后世名称及清代重建格局，也不当作嘉靖原貌。</li>
        <li><strong>官署带与县学：</strong>万历图西北官署带自西而东题作合肥县、庐州府、庐州卫、乡贤祠、府学、名宦祠、西察院、公馆、东察院；本版据此压缩重排旧版的合肥县署、庐州府署与府学，把庐州卫从旧址南侧移入官署带，并补出“察院·公馆”公署群。县学据图中“县学”题名补在城中心偏东；它与景贤书院是两处相邻的学址，图上县学在景贤书院东。古图不按比例，院界、开间与每座房舍仍为示意；具体建置年代、四至与单体格局不能据这张写景式图量定。</li>
        <li><strong>新补三十二处示意建筑：</strong>在重排官署带、补入合肥县学与察院之后，2026年12月19日后续补校又把更清晰书影所辨定的主要建筑接入了场景：景贤书院、乡贤祠、名宦祠；地藏寺、东岳庙、白鹤观、罗汉寺、南岳庙、五星寺、天王寺、万寿寺、关王庙、马神祠、佑圣宫；永丰仓、预备仓、惠民仓、便民仓；申明亭、旌善亭、医学、阴阳学、军器局与城中部公馆；城外南坛、西坛、张祠。以上32处均据万历图题名或旧志补作示意建筑，不等于嘉靖原貌或考古实测。伍子胥庙、中圣宫、佐圣宫、蔡公祠、织染局五处题名残泐、仅作暂读，也以最低置信度标示，卡片内明言待考。</li>
        <li><strong>天王寺后的放生池：</strong>万历府治图在主校读图第21号原题“放生池”，位于天王寺之后（图上方、北侧），也是本次校读所据原图的一处明确题名。旧稿补了天王寺却漏了这处池。三维今在天王寺庙院北侧补出一处石岸城中池：水面、荷叶、少量岸柳为示意，原图没有池界、尺度、进排水与年代可量；它不是护城河、包河或金斗河。为让出寺后池位，原放在寺院北面的便民仓示意院改置于天王寺东侧、申明亭北面，仍保持“天王寺东侧”的相对方位。</li>
        <li><strong>称名更正与书院之辨：</strong>万历图在县学西侧的题名，经更清晰书影对读为“景賢書院”，亦称包公祠，不是正学书院；它和城南包河洲上的“包公書院”是两处，后续已补建景贤书院示意院落。旧稿曾误读“道纪司”“正学书院”，并把关王庙、马神祠放在东北；现已更正：乡贤祠列于官署带，东北为东岳庙、白鹤观，真正的关王庙、马神祠在城中部。文献所记正学书院仍因始建晚于1556年而不建模。教场在万历、清嘉庆两图上都位于城西北，本版据此保留城西北位置，但嘉靖时四至仍待考。</li>
        <li><strong>城门楼制：</strong>威武门有五凤楼、月城楼与「楼三楹」等不同记述；时雍门有瓮城、西平门月城有折转狭道之说。图中综合这些记忆，并用清嘉庆城图校订七门次序，不对楼、月城的细节作唯一形制判断。</li>
        <li><strong>金斗河与九曲水：</strong>正德中水关曾闭，嘉靖二十五年后复通；图中取复通后的穿城状态。西水关、东水关与相关桥闸的精确位置和形制无详载。九曲水据嘉庆《合肥县志·山水志》和嘉庆城图补绘；旧说对其水口、流向与是否「无源」有异，本图取旧志桥序与今地作示意，不能视为实测，也不能确证嘉靖时河宽与水量完全相同。</li>
        <li><strong>南淝河与环城水系：</strong>城北、城东的环水属南淝河干流，西段、南段为原有护城河；这是今日环城水系关系，也符合旧志「水俱环匝通泄」「导水绕外濠」的记载。图中以环城水带概括，北段和东段的具体岸线、河宽并非明代实测。</li>
        <li><strong>内湖与郊野：</strong>逍遥津在唐末五代以后逐渐纳入城郭，清嘉庆城图在城内东北隅标作「窦家池」；本图按此移入城内，但嘉靖时水面范围和洲渚、亭榭均为示意。金斗圩之名见于清图，嘉靖时是否已为同等规模的水面抑或圩田，不能确定。包公书院、香花墩在明弘治间由旧寺改建为书院，嘉靖十八年（1539）杨瞻重修。据2024年《合肥全攻略》考订，当时仍称包公书院，并未改名包公祠（当时所称包公祠当指县学西的景贤书院）；旧说谓此次增奉或改称包公祠，两说并存。<strong>位置在护城河的沙洲上：</strong>包河是南薰门外偏东、城东南段护城河水面局部展宽的河湾，香花墩是此河湾中四面环水的沙洲，并不是城外的独立湖塘或岸上半岛。2026-12-20再校已将河湾从旧稿的城外南野移回城东南护城河水面（场景中心由 z≈114 北移至 z≈94），与主护城河连成一体；岛形、桥位、院落间数与园林范围仍为示意。</li>
      </ul>
    </section>

    <section>
      <h3>主要史料</h3>
      ${sources}
    </section>

    <section>
      <h3>制作</h3>
      <p>这幅图由程序化三维场景生成：城垣、门楼、桥梁、殿宇、树木、舟船与水体均在浏览器中实时构建，纹理也由代码绘制，不依赖外部模型下载。作为校订依据的古图书影保存在项目的 reference 目录；本页“底图参照”嵌入清嘉庆八年《合肥县傅郭城图》与明万历《庐州府治之图》两幅，用于说明城郭骨架与主要建筑位置的来历。</p>
      <div class="note-box">场景统计：城垣分段 ${stats.wallSegments} 段、垛口约 ${stats.merlons} 个；普通民居 ${stats.townHouses} 栋、郊野茅舍 ${stats.hamletHouseCount} 栋；城内与郊野树木 ${stats.trees} 株。此处的「栋」为程序实例数，不是历史建筑数量。</div>
    </section>

    <div class="drawer-footer">历史复原练习 · 2026年12月 · 仅供读图与教学参考。点击史料标题下的链接可访问原始出处；具体文字与年代请以原始文献和文物部门公布资料为准。</div>
  `;
}

function openDrawer(sourceId = null) {
  stopAutoTour(false);
  drawerReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  dom.drawer.classList.add('is-open');
  dom.drawerBackdrop.classList.add('is-open');
  dom.drawer.setAttribute('aria-hidden', 'false');
  dom.drawerBackdrop.setAttribute('aria-hidden', 'false');
  if (!dom.drawer.dataset.populated && city) {
    renderDrawerContent(city.stats);
    dom.drawer.dataset.populated = 'true';
  }
  requestAnimationFrame(() => {
    dom.drawerClose.focus({ preventScroll: true });
    if (sourceId) {
      const target = document.getElementById(`source-${sourceId}`);
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        target.classList.add('is-highlighted');
        setTimeout(() => target.classList.remove('is-highlighted'), 2200);
      }
    }
  });
}

function closeDrawer() {
  dom.drawer.classList.remove('is-open');
  dom.drawerBackdrop.classList.remove('is-open');
  dom.drawer.setAttribute('aria-hidden', 'true');
  dom.drawerBackdrop.setAttribute('aria-hidden', 'true');
  if (drawerReturnFocus && typeof drawerReturnFocus.focus === 'function') {
    drawerReturnFocus.focus({ preventScroll: true });
  }
  drawerReturnFocus = null;
}

function openMobilePanel() {
  dom.leftPanel.classList.add('is-open');
  dom.mobileMenu.setAttribute('aria-expanded', 'true');
  document.body.classList.add('guide-open');
}

function closeMobilePanel() {
  dom.leftPanel.classList.remove('is-open');
  dom.mobileMenu.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('guide-open');
}

/* -------------------------------------------------------------------------- */
/* Selection raycasting                                                        */
/* -------------------------------------------------------------------------- */

function isVisibleInTree(object) {
  let node = object;
  while (node) {
    if (node.visible === false) return false;
    node = node.parent;
  }
  return true;
}

function findHotspotId(object) {
  let node = object;
  while (node) {
    if (node.userData && node.userData.hotspotId) return node.userData.hotspotId;
    node = node.parent;
  }
  return null;
}

function handleCanvasClick(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNdc, camera);
  const roots = city.selectableRoots.filter(isVisibleInTree);
  const hits = raycaster.intersectObjects(roots, true);
  for (const hit of hits) {
    const id = findHotspotId(hit.object);
    if (id) {
      stopAutoTour(false);
      selectHotspot(id);
      return;
    }
  }
}

/* -------------------------------------------------------------------------- */
/* HUD updates                                                                 */
/* -------------------------------------------------------------------------- */

function updateCompass() {
  const azimuth = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
  dom.compassRose.style.transform = `rotate(${azimuth}rad)`;
}

function updateScale() {
  camera.getWorldDirection(tempForward);
  tempRight.crossVectors(tempForward, camera.up).normalize();
  const base = tempP0.copy(controls.target);
  base.project(camera);
  const width = window.innerWidth;
  const candidates = [100, 200, 500, 1000, 2000, 3000];
  let best = { meters: 3000, pixels: 0 };
  let bestScore = Infinity;
  for (const meters of candidates) {
    tempP1.copy(controls.target).addScaledVector(tempRight, meters / WORLD.unitMeters).project(camera);
    const pixels = Math.abs((tempP1.x - base.x) * width * 0.5);
    if (!Number.isFinite(pixels) || pixels < 34 || pixels > 180) continue;
    const score = Math.abs(pixels - 90);
    if (score < bestScore) {
      best = { meters, pixels };
      bestScore = score;
    }
  }
  dom.scaleLabel.textContent = best.meters >= 1000 ? `约 ${best.meters / 1000} 公里` : `约 ${best.meters} 米`;
  dom.scaleLine.style.width = `${Math.max(46, Math.min(178, best.pixels || 80))}px`;
}

/* -------------------------------------------------------------------------- */
/* Event wiring                                                                */
/* -------------------------------------------------------------------------- */

function setupEvents() {
  // info card: allow-listed delegation
  dom.infoPanel.addEventListener('click', (event) => {
    const source = event.target.closest('.source-chip');
    if (source) {
      openDrawer(source.dataset.source);
      return;
    }
    const nav = event.target.closest('[data-tour-delta]');
    if (nav) {
      stopAutoTour(false);
      const current = selectedId ? TOUR.findIndex((stop) => stop.id === selectedId) : -1;
      goTour((current >= 0 ? current : 0) + Number(nav.dataset.tourDelta));
      return;
    }
    const start = event.target.closest('[data-tour-start]');
    if (start) {
      stopAutoTour(false);
      goTour(Number(start.dataset.tourStart || 0));
    }
  });

  dom.infoClose.addEventListener('click', () => closeInfo());
  dom.btnOverview.addEventListener('click', () => {
    stopAutoTour(false);
    showOverview({ openInfo: true, fly: true });
  });
  dom.btnAutoTour.addEventListener('click', () => {
    if (autoTourActive) stopAutoTour(true);
    else startAutoTour();
  });
  dom.btnNotes.addEventListener('click', () => openDrawer());
  dom.drawerClose.addEventListener('click', closeDrawer);
  dom.drawerBackdrop.addEventListener('click', closeDrawer);
  dom.mobileMenu.addEventListener('click', () => {
    if (dom.leftPanel.classList.contains('is-open')) closeMobilePanel();
    else openMobilePanel();
  });
  dom.leftClose.addEventListener('click', closeMobilePanel);

  dom.btnFullscreen.addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        showToast('已进入全屏');
      } else {
        await document.exitFullscreen();
        showToast('已退出全屏');
      }
    } catch {
      showToast('当前浏览器未允许全屏');
    }
  });

  document.addEventListener('fullscreenchange', () => {
    const active = Boolean(document.fullscreenElement);
    dom.btnFullscreen.classList.toggle('is-active', active);
    dom.btnFullscreen.title = active ? '退出全屏' : '切换全屏';
    dom.btnFullscreen.setAttribute('aria-label', active ? '退出全屏' : '切换全屏');
  });

  dom.compass.addEventListener('click', () => {
    cancelCameraTween();
    stopAutoTour(false);
    const target = controls.target.clone();
    const dx = camera.position.x - target.x;
    const dz = camera.position.z - target.z;
    const radius = Math.hypot(dx, dz) || 1;
    const height = Math.max(25, camera.position.y - target.y);
    flyTo([target.x, target.y, target.z], [target.x, target.y + height, target.z + radius], 850);
    showToast('已回正北');
  });

  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (dom.drawer.classList.contains('is-open')) {
      closeDrawer();
    } else if (dom.leftPanel.classList.contains('is-open')) {
      closeMobilePanel();
    } else if (dom.infoPanel.classList.contains('is-open')) {
      closeInfo();
    }
  });

  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  // cancel a camera flight when the user takes control
  dom.canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    cancelCameraTween();
    stopAutoTour(false);
    pointerDown = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
    };
  }, { capture: true });

  dom.canvas.addEventListener('pointerup', (event) => {
    if (!pointerDown || pointerDown.id !== event.pointerId) return;
    const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
    const held = performance.now() - pointerDown.time;
    pointerDown = null;
    if (moved < 7 && held < 700) handleCanvasClick(event.clientX, event.clientY);
  });

  dom.canvas.addEventListener('pointercancel', () => { pointerDown = null; });
  dom.canvas.addEventListener('wheel', () => {
    cancelCameraTween();
    stopAutoTour(false);
  }, { capture: true, passive: true });

  controls.addEventListener('start', () => {
    stopAutoTour(false);
  });

  window.addEventListener('hashchange', () => {
    const id = decodeURIComponent(window.location.hash.replace(/^#/, ''));
    if (id && hotspotsById.has(id)) selectHotspot(id, { noHash: true });
  });
}

function onResize() {
  if (!renderer || !camera) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  measureLabels();
}

/* -------------------------------------------------------------------------- */
/* Animation loop                                                              */
/* -------------------------------------------------------------------------- */

function setupSelectionRing() {
  const geometry = new THREE.RingGeometry(0.91, 1, 72);
  const material = new THREE.MeshBasicMaterial({
    color: 0xf0cd87,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  selectionRing = new THREE.Mesh(geometry, material);
  selectionRing.rotation.x = -Math.PI / 2;
  selectionRing.renderOrder = 8;
  selectionRing.visible = false;
  selectionRing.userData.baseScale = 4;
  scene.add(selectionRing);
}

function setupBanners() {
  bannerNodes = [];
  scene.traverse((object) => {
    if (object.userData && object.userData.isBanner) {
      object.castShadow = false;
      bannerNodes.push(object);
    }
  });
}

function updateBoats(delta) {
  if (!city) return;
  const boats = city.water.movingBoats;
  for (let i = 0; i < boats.length; i++) {
    const boat = boats[i];
    boat.t = (boat.t + delta * boat.speed) % 1;
    if (boat.t < 0) boat.t += 1;
    const point = boat.curve.getPointAt(boat.t);
    const tangent = boat.curve.getTangentAt(boat.t);
    const length = Math.hypot(tangent.x, tangent.z) || 1;
    const nx = -tangent.z / length;
    const nz = tangent.x / length;
    boat.group.position.set(
      point.x + nx * boat.lateral,
      boat.y + Math.sin(elapsed * 1.7 + i * 1.3) * 0.018,
      point.z + nz * boat.lateral,
    );
    boat.group.rotation.y = Math.atan2(tangent.x, tangent.z);
    boat.group.rotation.z = Math.sin(elapsed * 1.35 + i * 2.1) * 0.018;
  }
}

function updateBanners() {
  for (const banner of bannerNodes) {
    const base = banner.userData.bannerBase;
    if (!base) continue;
    const position = banner.geometry.attributes.position;
    const array = position.array;
    const phase = banner.userData.bannerPhase || 0;
    for (let i = 0; i < array.length; i += 3) {
      const bx = base[i];
      const by = base[i + 1];
      const bz = base[i + 2];
      const strength = 0.035 + Math.abs(bx) * 0.04 + Math.abs(by) * 0.012;
      array[i + 2] = bz + Math.sin(elapsed * 2.1 + bx * 2.2 + by * 0.7 + phase) * strength;
    }
    position.needsUpdate = true;
  }
}

function renderLoop(now) {
  const delta = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  elapsed += delta;
  frameNumber++;

  let tweening = false;
  if (camTween) tweening = updateCameraTween(now);

  if (!tweening) {
    controls.update();
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -185, 185);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -155, 155);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 14);
  }

  if (city) {
    updateBoats(delta);
    updateBanners();
    if (waterBumpMap) {
      waterBumpMap.offset.x = (elapsed * 0.0075) % 1;
      waterBumpMap.offset.y = (elapsed * 0.0042) % 1;
    }
    if (selectionRing && selectionRing.visible) {
      const baseScale = selectionRing.userData.baseScale || 4;
      selectionRing.scale.setScalar(baseScale * (1 + Math.sin(elapsed * 2.5) * 0.02));
      selectionRing.material.opacity = 0.32 + Math.sin(elapsed * 2.5 + 0.9) * 0.09;
    }
    updateLabels();
    updateCompass();
    if (frameNumber % 5 === 0) updateScale();
  }

  renderer.render(scene, camera);
}

/* -------------------------------------------------------------------------- */
/* Boot                                                                        */
/* -------------------------------------------------------------------------- */

function showFatal(message) {
  dom.loading.classList.remove('is-done');
  const title = dom.loading.querySelector('.loading-title');
  const note = dom.loading.querySelector('.loading-note');
  const sub = dom.loading.querySelector('.loading-sub');
  const bar = dom.loading.querySelector('.loading-bar');
  if (title) title.textContent = '城图未能展开';
  if (sub) sub.textContent = 'WebGL 渲染失败';
  if (note) note.textContent = message;
  if (bar) bar.style.display = 'none';
  document.body.classList.remove('is-loading');
  dom.app.style.opacity = '1';
  console.error(message);
}

async function init() {
  const start = performance.now();
  setupRenderer();
  setupScene();

  // let the loading screen paint before procedural generation starts
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  city = buildCity(scene);
  if (city.textures && city.textures.waterBump) {
    waterBumpMap = city.textures.waterBump;
  }
  // sharpen the surfaces that will be seen at oblique angles
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const texture of Object.values(city.textures)) {
    if (texture && typeof texture === 'object' && 'anisotropy' in texture) texture.anisotropy = anisotropy;
  }

  setupSelectionRing();
  setupBanners();
  for (const boat of city.water.movingBoats) {
    boat.group.traverse((object) => { object.castShadow = false; });
  }
  // The city itself is static; freeze the shadow maps and refresh them only when a layer changes.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  buildTourList();
  buildLayerList();
  createLabels();
  setupEvents();
  renderDrawerContent(city.stats);
  dom.drawer.dataset.populated = 'true';

  // initial camera: high and far, then settle into the city
  camera.position.fromArray(WORLD.opening.position);
  controls.target.fromArray(WORLD.opening.target);
  controls.update();

  // first render before revealing the interface
  renderer.render(scene, camera);
  updateLabels();
  updateCompass();
  updateScale();

  const remaining = Math.max(0, 720 - (performance.now() - start));
  if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
  dom.loading.classList.add('is-done');
  document.body.classList.remove('is-loading');
  document.body.classList.add('is-ready');

  renderer.setAnimationLoop(renderLoop);
  sceneReady = true;

  const hashId = decodeURIComponent(window.location.hash.replace(/^#/, ''));
  if (hashId && hotspotsById.has(hashId)) {
    selectHotspot(hashId, { duration: 2400, noHash: true });
  } else {
    showOverview({
      openInfo: !isMobile(),
      fly: false,
      noHash: true,
    });
    const overview = WORLD.camera.overview;
    flyTo(overview.target, overview.position, 2600);
  }

  window.__LUZHOU__ = {
    scene,
    camera,
    controls,
    renderer,
    city,
    hotspots: HOTSPOTS,
    tour: TOUR,
    get selectedId() { return selectedId; },
    get autoTourActive() { return autoTourActive; },
    focusHotspot: (id) => selectHotspot(id),
    overview: () => showOverview({ openInfo: true, fly: true }),
    setLayer: (id, visible) => setLayerVisible(id, visible),
    openDrawer,
    closeDrawer,
    showToast,
  };
  window.__LUZHOU_READY__ = true;
}

init().catch((error) => {
  const message = error && error.message ? error.message : '未知错误';
  showFatal(`无法生成三维场景：${message}`);
});
