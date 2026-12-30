import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  Color,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
} from 'three';

import { FLOOR_Y } from '@/components/features/yearWrap/scene/layouts';

export const CAMERA_ANGLE = 30;

type Panel = [size: [number, number, number], color: string, power: number, at: number[]];

// The lamps the metal strips reflect. They are never seen themselves.
const PANELS: Panel[] = [
  [[9, 0.2, 3], '#ffffff', 9, [0, 9, 1]],
  [[0.2, 12, 2.4], '#b9a4ff', 8, [-9, 0, 3]],
  [[0.2, 9, 3], '#ffd2a0', 7, [9, 1, 2]],
  [[8, 1.2, 0.2], '#ffffff', 5, [0, 3, 9]],
  [[10, 1, 0.2], '#7a5cff', 5, [0, -4, -9]],
];

/** The camera, lamps and floor that every layout is filmed with. */
export const createStudio = (canvas: HTMLCanvasElement) => {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const reflections = buildReflections(renderer);
  scene.environment = reflections.texture;
  scene.environmentIntensity = 0.95;

  const sun = new DirectionalLight('#fff1e0', 1.9);
  sun.position.set(-3, 6, 4.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 4, bottom: -4, near: 1, far: 18 });
  scene.add(sun);

  const shade = new ShadowMaterial({ opacity: 0 });
  const floor = new Mesh(new PlaneGeometry(40, 40), shade);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y - 0.005;
  floor.receiveShadow = true;
  scene.add(floor);

  const dispose = () => {
    floor.geometry.dispose();
    shade.dispose();
    sun.dispose();
    reflections.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };

  return {
    renderer,
    scene,
    camera: new PerspectiveCamera(CAMERA_ANGLE, 1, 0.1, 80),
    shade,
    dispose,
  };
};

const buildReflections = (renderer: WebGLRenderer) => {
  const room = new Scene();
  room.add(
    new Mesh(
      new BoxGeometry(20, 20, 20),
      new MeshBasicMaterial({ color: '#141226', side: BackSide })
    )
  );
  PANELS.forEach(([size, color, power, [x, y, z]]) => {
    const lamp = new Mesh(
      new BoxGeometry(...size),
      new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) })
    );
    lamp.position.set(x, y, z);
    room.add(lamp);
  });

  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.02);
  generator.dispose();
  room.traverse(item => {
    if (item instanceof Mesh) {
      item.geometry.dispose();
      item.material.dispose();
    }
  });

  return target;
};
