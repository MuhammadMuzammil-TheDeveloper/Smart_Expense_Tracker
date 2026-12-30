import {
  CanvasTexture,
  Color,
  CylinderGeometry,
  DynamicDrawUsage,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  SRGBColorSpace,
  Vector3,
} from 'three';

const DROP_MS = 620;
const BOUNCE_MS = 260;
const HOP_MS = 560;
const REMOVE_MS = 380;
const DROP_HEIGHT = 5;

export const GOLD = '#e3b762';

// A light grey coin face with "Rs". The colour of each coin is multiplied with it.
const createFace = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, 256, 256);
  context.strokeStyle = '#8d8d8d';
  context.lineWidth = 9;
  context.beginPath();
  context.arc(128, 128, 101, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = '#858585';
  context.font = '800 104px Gabarito, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('Rs', 128, 136);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
};

// Many coins drawn in one step. A coin has a fixed place; it drops there, hops, or flies away.
export const createCoins = ({ capacity, radius, thickness, isStill }) => {
  const geometry = new CylinderGeometry(radius, radius, thickness, 36);
  const face = createFace();
  const metal = { metalness: 0.72, roughness: 0.26 };
  const edgeMaterial = new MeshStandardMaterial({ ...metal, color: '#d9d9d9' });
  const faceMaterial = new MeshStandardMaterial({ ...metal, map: face });
  const mesh = new InstancedMesh(geometry, [edgeMaterial, faceMaterial, faceMaterial], capacity);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  // The coins move, so the box around them that three.js calculates once would be wrong.
  mesh.frustumCulled = false;

  const coins = Array.from({ length: capacity }, () => ({ place: null, isShown: false }));
  const matrix = new Matrix4();
  const position = new Vector3();
  const rotation = new Euler();
  const quaternion = new Quaternion();
  const scale = new Vector3();
  const color = new Color();
  let movingUntil = 0;
  let isSettled = true;

  const keepMoving = (time) => {
    movingUntil = Math.max(movingUntil, time);
    isSettled = false;
  };

  // place: { x, y, z, tiltX, tiltZ, turn }
  const show = (index, place, coinColor, delay = 0) => {
    const coin = coins[index];
    coin.place = place;
    mesh.setColorAt(index, color.set(coinColor));
    mesh.instanceColor.needsUpdate = true;
    const now = performance.now();
    if (!coin.isShown) {
      coin.isShown = true;
      coin.removedAt = undefined;
      coin.start = now + delay;
      keepMoving(coin.start + DROP_MS + BOUNCE_MS);
    }
    keepMoving(now + 50);
  };

  const hide = (index, delay = 0) => {
    const coin = coins[index];
    if (!coin.isShown) return;
    coin.isShown = false;
    coin.removedAt = performance.now() + delay;
    keepMoving(coin.removedAt + REMOVE_MS + 50);
  };

  const hop = (index, delay, height) => {
    const coin = coins[index];
    if (!coin.isShown || isStill) return;
    coin.hopAt = performance.now() + delay;
    coin.hopHeight = height;
    keepMoving(coin.hopAt + HOP_MS + 50);
  };

  const draw = (coin, index, now) => {
    let lift = 0;
    let flip = 0;
    let size = coin.isShown ? 1 : 0;

    if (coin.place && !isStill) {
      const fall = (now - coin.start) / DROP_MS;
      const bounce = (now - coin.start - DROP_MS) / BOUNCE_MS;
      const jump = (now - coin.hopAt) / HOP_MS;
      const removal = (now - coin.removedAt) / REMOVE_MS;
      if (fall < 0) size = 0;
      else if (fall < 1) {
        lift = DROP_HEIGHT * (1 - fall * fall);
        flip = (1 - fall) * 5;
      } else if (bounce < 1) lift = 0.12 * Math.sin(Math.PI * bounce);
      if (jump > 0 && jump < 1) {
        lift += coin.hopHeight * 4 * jump * (1 - jump);
        flip += Math.PI * 2 * jump;
      }
      if (!coin.isShown && removal < 1) {
        size = 1 - Math.max(0, removal);
        lift += Math.max(0, removal) * 2;
      }
    }

    const { x = 0, y = 0, z = 0, tiltX = 0, tiltZ = 0, turn = 0 } = coin.place ?? {};
    position.set(x, y + lift, z);
    quaternion.setFromEuler(rotation.set(tiltX + flip, turn, tiltZ));
    mesh.setMatrixAt(index, matrix.compose(position, quaternion, scale.setScalar(size)));
  };

  const drawAll = (now) => {
    coins.forEach((coin, index) => draw(coin, index, now));
    mesh.instanceMatrix.needsUpdate = true;
  };
  drawAll(0);

  return {
    mesh,
    show,
    hide,
    hop,
    // Returns whether anything still moves.
    frame: (now) => {
      if (isSettled) return false;
      // The last picture is always drawn, also when a slow computer missed the whole movement.
      isSettled = now > movingUntil;
      drawAll(now);
      return true;
    },
    dispose: () => {
      mesh.dispose();
      geometry.dispose();
      face.dispose();
      edgeMaterial.dispose();
      faceMaterial.dispose();
    },
  };
};

// The same "random" numbers every time, so a pile does not change when it is drawn again.
export const scatter = (seed) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};
