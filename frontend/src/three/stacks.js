import { CylinderGeometry, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { createCoins, scatter } from './coins.js';

const MAX_STACKS = 7;
const MAX_COINS = 24;
const RADIUS = 0.62;
const THICKNESS = 0.16;
const GAP = 1.62;
const BASE_HEIGHT = 0.18;

// One stack of coins per category. data: [{ value, color }], and the highest stack is the largest
// value. The stacks stand on a gentle curve, so all of them are visible.
export const createScene = (group, { isStill }) => {
  const coins = createCoins({
    capacity: MAX_STACKS * MAX_COINS,
    radius: RADIUS,
    thickness: THICKNESS * 0.93,
    isStill,
  });
  const baseGeometry = new CylinderGeometry(RADIUS * 1.18, RADIUS * 1.28, BASE_HEIGHT, 48);
  const baseMaterial = new MeshStandardMaterial({ color: '#3b4252', roughness: 0.3, metalness: 0.5 });
  const bases = Array.from({ length: MAX_STACKS }, () => {
    const base = new Mesh(baseGeometry, baseMaterial);
    base.position.y = BASE_HEIGHT / 2;
    base.castShadow = true;
    base.receiveShadow = true;
    base.visible = false;
    group.add(base);
    return base;
  });
  group.add(coins.mesh);

  let anchors = [];
  let counts = [];
  let width = 4;

  const update = (stacks) => {
    const largest = Math.max(...stacks.map(({ value }) => value), 1);
    width = Math.max(4.2, stacks.length * GAP + 0.4);
    counts = stacks.map(({ value }) =>
      value > 0 ? Math.max(1, Math.round((value / largest) * MAX_COINS)) : 0
    );
    const places = stacks.map((_, index) => {
      const x = (index - (stacks.length - 1) / 2) * GAP;
      return { x, z: -0.045 * x * x };
    });
    anchors = places.map(({ x, z }) => new Vector3(x, -0.12, z + RADIUS * 1.35));

    bases.forEach((base, stack) => {
      base.visible = stack < stacks.length;
      if (base.visible) base.position.set(places[stack].x, BASE_HEIGHT / 2, places[stack].z);
      for (let level = 0; level < MAX_COINS; level += 1) {
        const index = stack * MAX_COINS + level;
        if (level < (counts[stack] ?? 0)) {
          const place = {
            x: places[stack].x + (scatter(index) - 0.5) * 0.09,
            y: BASE_HEIGHT + (level + 0.5) * THICKNESS,
            z: places[stack].z + (scatter(index + 500) - 0.5) * 0.09,
            turn: scatter(index + 900) * 0.9 - 0.45,
          };
          coins.show(index, place, stacks[stack].color, stack * 90 + level * 45);
        } else coins.hide(index);
      }
    });
  };

  return {
    update,
    frame: coins.frame,
    // The coins of the stack jump one after the other, the top one highest.
    poke: (stack) => {
      for (let level = 0; level < counts[stack]; level += 1) {
        coins.hop(stack * MAX_COINS + level, (counts[stack] - level) * 22, 0.35 + level * 0.09);
      }
    },
    getView: () => ({ width, height: MAX_COINS * THICKNESS + 1.7, centerY: 1.85 }),
    getAnchors: () => anchors,
    dispose: () => {
      coins.dispose();
      baseGeometry.dispose();
      baseMaterial.dispose();
    },
  };
};
