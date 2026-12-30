import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  NormalBlending,
  Quaternion,
  Vector3,
} from 'three';

interface Spark {
  position: Vector3;
  speed: Vector3;
  life: number;
  color: Color;
}

interface Burst {
  x: number;
  y: number;
  at: number;
}

const MOST_SPARKS = 420;
const SPARKS_IN_BURST = 84;
const FORWARD = new Vector3(0, 0, 1);
const SHOW = [
  [-1.7, 1.1, 0.1],
  [1.6, 1.4, 0.5],
  [0, 1.8, 0.95],
  [-1.1, 1.6, 1.6],
  [1.9, 0.9, 2.1],
];

/** Fireworks drawn as thin streaks. */
export const createSparks = (isOnDark: boolean, playBoom: (pan: number) => void) => {
  const material = new MeshBasicMaterial({
    transparent: true,
    blending: isOnDark ? AdditiveBlending : NormalBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), material, MOST_SPARKS);
  mesh.frustumCulled = false;
  mesh.count = 0;

  const colors = (isOnDark ? ['#ffc56b', '#b79bff'] : ['#d98a16', '#7352dc']).map(
    color => new Color(color)
  );
  const matrix = new Matrix4();
  const turn = new Quaternion();
  const heading = new Vector3();
  const size = new Vector3();
  const tint = new Color();
  let sparks: Spark[] = [];
  let bursts: Burst[] = [];

  const explode = ({ x, y }: Burst) => {
    const color = colors[Math.random() < 0.6 ? 0 : 1];
    const room = Math.min(SPARKS_IN_BURST, MOST_SPARKS - sparks.length);

    for (let index = 0; index < room; index++) {
      sparks.push({
        position: new Vector3(x, y, -1.6),
        speed: new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
          .normalize()
          .multiplyScalar(1.1 + Math.random() * 1.9),
        life: 0.75 + Math.random() * 0.5,
        color,
      });
    }

    playBoom(x / 3);
  };

  const start = (now: number) => {
    bursts = SHOW.map(([x, y, wait]) => ({ x, y, at: now + wait }));
  };

  const stop = () => {
    bursts = [];
  };

  const draw = (now: number, elapsed: number) => {
    bursts.filter(({ at }) => at <= now).forEach(explode);
    bursts = bursts.filter(({ at }) => at > now);
    sparks = sparks.filter(spark => (spark.life -= elapsed * 0.62) > 0);

    sparks.forEach(({ position, speed, life, color }, index) => {
      speed.multiplyScalar(1 - 1.5 * elapsed);
      speed.y -= 0.75 * elapsed;
      position.addScaledVector(speed, elapsed);
      const pace = speed.length();
      const light = Math.min(1, life * 1.4) ** 1.4;
      turn.setFromUnitVectors(FORWARD, heading.copy(speed).divideScalar(pace || 1));
      const thickness = isOnDark ? 0.009 : 0.012 * light;
      size.set(thickness, thickness, 0.03 + pace * 0.16);
      mesh.setMatrixAt(index, matrix.compose(position, turn, size));
      mesh.setColorAt(index, tint.copy(color).multiplyScalar(isOnDark ? light : 1));
    });

    mesh.count = sparks.length;
    mesh.instanceMatrix.needsUpdate = true;

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  };

  const dispose = () => {
    mesh.geometry.dispose();
    material.dispose();
    mesh.dispose();
  };

  return { mesh, start, stop, draw, dispose };
};
