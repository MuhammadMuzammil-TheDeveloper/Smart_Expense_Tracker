import {
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const FIELD_OF_VIEW = 28;
const MAX_TURN = 0.9;
const TAP_DISTANCE = 6;

/*
  Shows one 3D scene inside "container". A scene is a function (group, { isStill, hasLabels }) that returns
    update(data)   shows new data
    frame(now)     moves things, and returns whether anything moves
    poke(index)    reacts to a click on the object with this number
    getView()      { width, height, centerY } the camera has to show
    getAnchors()   one point per label
    dispose()      frees the memory
*/
export const createStage = (container, labels, createScene, { isStill }) => {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  canvas.className = 'scene-canvas';
  container.prepend(canvas);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const world = new Scene();
  const environmentMaker = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = environmentMaker.fromScene(room, 0.04);
  world.environment = environment.texture;
  world.environmentIntensity = 0.6;
  room.dispose();
  environmentMaker.dispose();

  const sun = new DirectionalLight('#fff1dc', 2.1);
  sun.position.set(-4, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  world.add(sun, new HemisphereLight('#eef1f6', '#1a1d26', 0.35));

  const ground = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.add(ground);

  const group = new Group();
  world.add(group);
  const scene = createScene(group, { isStill, hasLabels: Boolean(labels) });
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 100);

  const pointer = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  let turn = 0;
  let targetTurn = 0;
  let drag = null;
  let isVisible = true;
  let frameId = 0;
  let isEvenFrame = false;
  const point = new Vector3();

  const placeCamera = () => {
    const { width, height, centerY } = scene.getView();
    const halfAngle = (FIELD_OF_VIEW / 2) * (Math.PI / 180);
    const distance = Math.max(
      height / 2 / Math.tan(halfAngle),
      width / 2 / Math.tan(halfAngle) / camera.aspect
    );
    camera.position.set(look.x * 1.1, centerY + distance * 0.24 - look.y * 0.7, distance + 1.2);
    camera.lookAt(0, centerY, 0);
    const reach = Math.max(width, height) / 2 + 1;
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach });
    sun.shadow.camera.updateProjectionMatrix();
  };

  // Where the labels are in the picture, in pixels.
  const project = (anchor) => {
    point.copy(anchor).applyMatrix4(group.matrixWorld).project(camera);
    return {
      x: ((point.x + 1) / 2) * canvas.clientWidth,
      y: ((1 - point.y) / 2) * canvas.clientHeight,
    };
  };

  const render = () => {
    placeCamera();
    group.rotation.y = turn;
    group.updateMatrixWorld();
    camera.updateMatrixWorld();
    renderer.render(world, camera);
    if (!labels) return;
    scene.getAnchors().forEach((anchor, index) => {
      const label = labels.children[index];
      if (!label) return;
      const { x, y } = project(anchor);
      label.style.translate = `calc(${x.toFixed(1)}px - 50%) ${y.toFixed(1)}px`;
    });
  };

  const loop = (now) => {
    frameId = requestAnimationFrame(loop);
    const isMoving = scene.frame(now);
    // Without a drag the scene turns back to the front and sways slowly.
    if (!drag) targetTurn *= 0.97;
    const sway = Math.sin(now / 2600) * 0.09;
    turn += (targetTurn + sway - turn) * 0.1;
    look.x += (pointer.x - look.x) * 0.06;
    look.y += (pointer.y - look.y) * 0.06;
    // The slow sway alone needs only half of the frames, which saves energy.
    isEvenFrame = !isEvenFrame;
    if (isMoving || drag || isEvenFrame) render();
  };

  const updateLoop = () => {
    cancelAnimationFrame(frameId);
    if (isStill) {
      scene.frame(performance.now());
      render();
    } else if (isVisible && !document.hidden) frameId = requestAnimationFrame(loop);
  };

  const resize = () => {
    const { clientWidth, clientHeight } = container;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    render();
  };

  const handleMove = ({ clientX, clientY }) => {
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = (clientY / window.innerHeight) * 2 - 1;
    if (!drag) return;
    drag.distance = Math.max(drag.distance, Math.abs(clientX - drag.startX));
    targetTurn = drag.turn + ((clientX - drag.startX) / canvas.clientWidth) * 3;
    targetTurn = Math.max(-MAX_TURN, Math.min(MAX_TURN, targetTurn));
  };
  const handleDown = (event) => {
    drag = { startX: event.clientX, turn: targetTurn, distance: 0 };
    canvas.setPointerCapture(event.pointerId);
  };
  const handleUp = (event) => {
    if (!drag) return;
    const isTap = event.type === 'pointerup' && drag.distance < TAP_DISTANCE;
    drag = null;
    if (!isTap) return;
    // The object next to the click, seen from left to right
    const clickX = event.clientX - canvas.getBoundingClientRect().left;
    const distances = scene.getAnchors().map((anchor) => Math.abs(project(anchor).x - clickX));
    if (distances.length > 0) scene.poke(distances.indexOf(Math.min(...distances)));
  };

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    updateLoop();
  });
  resizeObserver.observe(container);
  visibilityObserver.observe(container);
  document.addEventListener('visibilitychange', updateLoop);
  if (!isStill) {
    window.addEventListener('pointermove', handleMove, { passive: true });
    canvas.addEventListener('pointerdown', handleDown);
    canvas.addEventListener('pointerup', handleUp);
    canvas.addEventListener('pointercancel', handleUp);
  }

  return {
    update: (data) => {
      scene.update(data);
      resize();
      updateLoop();
    },
    poke: (index) => scene.poke(index),
    dispose: () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', updateLoop);
      window.removeEventListener('pointermove', handleMove);
      scene.dispose();
      ground.geometry.dispose();
      ground.material.dispose();
      sun.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
};
