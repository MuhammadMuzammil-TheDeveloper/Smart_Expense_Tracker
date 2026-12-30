import {
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three';
import { createCoins, GOLD, scatter } from './coins.js';

const MAX_JARS = 6;
// Seven coins in a layer: one in the middle and six around it
const LAYER = 7;
const LAYERS_AT_LIMIT = 20;
const MAX_PERCENT = 125;
const MAX_COINS = Math.round((LAYER * LAYERS_AT_LIMIT * MAX_PERCENT) / 100);
const LAYER_HEIGHT = 0.125;
const LIMIT_HEIGHT = LAYERS_AT_LIMIT * LAYER_HEIGHT;
const FLOOR = 0.3;
const GAP = 3;

const BASE_COLORS = { ok: '#1f7a5c', warning: '#b97420', exceeded: '#962b2b', goal: '#3b4252' };

const getGlassProfile = () =>
  [
    [0, 0],
    [0.95, 0],
    [1.1, 0.06],
    [1.17, 0.2],
    [1.17, LIMIT_HEIGHT + 0.1],
    [1.12, LIMIT_HEIGHT + 0.26],
    [1.02, LIMIT_HEIGHT + 0.36],
    [1.02, LIMIT_HEIGHT + 0.44],
    [1.08, LIMIT_HEIGHT + 0.48],
    [1.08, LIMIT_HEIGHT + 0.54],
  ].map(([x, y]) => new Vector2(x, y));

const getPlace = (jarX, jar, index) => {
  const layer = Math.floor(index / LAYER);
  const spot = index % LAYER;
  const seed = jar * 1000 + index;
  const angle = ((spot - 1) / 6) * Math.PI * 2 + layer * 0.53;
  const distance = spot === 0 ? 0 : 0.68;
  return {
    x: jarX + Math.cos(angle) * distance + (scatter(seed) - 0.5) * 0.1,
    y: FLOOR + (layer + 0.5) * LAYER_HEIGHT + (scatter(seed + 50) - 0.5) * 0.06,
    z: Math.sin(angle) * distance + (scatter(seed + 100) - 0.5) * 0.1,
    tiltX: (scatter(seed + 200) - 0.5) * 0.7,
    tiltZ: (scatter(seed + 300) - 0.5) * 0.7,
    turn: scatter(seed + 400) * Math.PI * 2,
  };
};

// Glass jars that fill with coins. data: [{ percent, status }]. The height of the coins is the
// percentage. Budgets have rings at 80% and 100%, goals (status "goal") only one at 100%.
export const createScene = (group, { isStill, hasLabels }) => {
  const coins = createCoins({
    capacity: MAX_JARS * MAX_COINS,
    radius: 0.36,
    thickness: 0.09,
    isStill,
  });
  group.add(coins.mesh);

  const glassGeometry = new LatheGeometry(getGlassProfile(), 56);
  const ringGeometry = new TorusGeometry(1.2, 0.028, 10, 64);
  const baseGeometry = new CylinderGeometry(1.3, 1.42, 0.2, 56);
  const glass = new MeshPhysicalMaterial({
    color: '#e8ecf2',
    transparent: true,
    opacity: 0.2,
    roughness: 0.04,
    metalness: 0,
    clearcoat: 1,
    envMapIntensity: 2.2,
    side: DoubleSide,
    depthWrite: false,
  });
  const createRingMaterial = (color) =>
    new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.4 });
  const warnMaterial = createRingMaterial(BASE_COLORS.warning);
  const limitMaterial = createRingMaterial(BASE_COLORS.exceeded);
  const goalMaterial = createRingMaterial('#e8d3a0');

  const jars = Array.from({ length: MAX_JARS }, () => {
    const jar = new Group();
    const body = new Mesh(glassGeometry, glass);
    body.position.y = 0.2;
    body.renderOrder = 2;
    const baseMaterial = new MeshStandardMaterial({ roughness: 0.35, metalness: 0.1 });
    const base = new Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.1;
    base.castShadow = true;
    base.receiveShadow = true;
    const [warnRing, limitRing] = [0.8, 1].map((share) => {
      const ring = new Mesh(ringGeometry, limitMaterial);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = FLOOR + LIMIT_HEIGHT * share;
      return ring;
    });
    warnRing.material = warnMaterial;
    jar.add(base, warnRing, limitRing, body);
    jar.visible = false;
    group.add(jar);
    return { jar, baseMaterial, warnRing, limitRing, targetColor: new Color(), pokedAt: -9999 };
  });

  let shown = [];
  let anchors = [];
  let counts = [];
  let isFirst = true;

  const update = (data) => {
    shown = data.slice(0, MAX_JARS);
    counts = shown.map(({ percent }) =>
      Math.round((Math.min(Math.max(percent, 0), MAX_PERCENT) / 100) * LAYER * LAYERS_AT_LIMIT)
    );
    const xs = shown.map((_, index) => (index - (shown.length - 1) / 2) * GAP);
    anchors = xs.map((x) => new Vector3(x, -0.1, 1.55));

    jars.forEach(({ jar, targetColor, baseMaterial, warnRing, limitRing }, index) => {
      jar.visible = index < shown.length;
      if (jar.visible) {
        jar.position.x = xs[index];
        targetColor.set(BASE_COLORS[shown[index].status]);
        if (isFirst || isStill) baseMaterial.color.copy(targetColor);
        const isGoal = shown[index].status === 'goal';
        warnRing.visible = !isGoal;
        limitRing.material = isGoal ? goalMaterial : limitMaterial;
      }
      let added = 0;
      for (let coin = 0; coin < MAX_COINS; coin += 1) {
        const slot = index * MAX_COINS + coin;
        if (coin < (counts[index] ?? 0)) {
          coins.show(slot, getPlace(xs[index], index, coin), GOLD, index * 120 + added * 14);
          added += 1;
        } else coins.hide(slot, (coin % 40) * 6);
      }
    });
    isFirst = false;
  };

  const frame = (now) => {
    const areCoinsMoving = coins.frame(now);
    let isWobbling = false;
    jars.slice(0, shown.length).forEach((entry) => {
      entry.baseMaterial.color.lerp(entry.targetColor, 0.08);
      const since = (now - entry.pokedAt) / 700;
      const isPoked = since < 1;
      isWobbling ||= isPoked;
      entry.jar.rotation.z = isPoked && !isStill ? Math.sin(since * 22) * 0.05 * (1 - since) : 0;
    });
    return areCoinsMoving || isWobbling;
  };

  return {
    update,
    frame,
    // The jar gets a knock, and the coins in it jump.
    poke: (index) => {
      jars[index].pokedAt = performance.now();
      for (let coin = 0; coin < counts[index]; coin += 1) {
        const depth = (counts[index] - coin) / LAYER;
        coins.hop(index * MAX_COINS + coin, scatter(coin) * 90, 1.3 / (1 + depth * 0.45));
      }
    },
    getView: () => ({
      width: shown.length * GAP + 0.5,
      height: LIMIT_HEIGHT + (hasLabels ? 2.1 : 1.5),
      centerY: LIMIT_HEIGHT / 2 + (hasLabels ? 0.3 : 0.45),
    }),
    getAnchors: () => anchors,
    dispose: () => {
      coins.dispose();
      [glassGeometry, ringGeometry, baseGeometry].forEach((geometry) => geometry.dispose());
      [glass, warnMaterial, limitMaterial, goalMaterial].forEach((material) => material.dispose());
      jars.forEach(({ baseMaterial }) => baseMaterial.dispose());
    },
  };
};
