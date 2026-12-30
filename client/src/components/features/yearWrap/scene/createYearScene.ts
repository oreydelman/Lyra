import {
  Color,
  DynamicDrawUsage,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

import { CAMERA_ANGLE, createStudio } from '@/components/features/yearWrap/scene/createStudio';
import {
  clamp,
  createLayouts,
  FLOOR_Y,
  SceneName,
  Strip,
  TIMELINE_LENGTH,
} from '@/components/features/yearWrap/scene/layouts';
import type { SceneData } from '@/components/features/yearWrap/scene/sceneData';
import { createSparks } from '@/components/features/yearWrap/scene/sparks';
import type { WrapSound } from '@/components/features/yearWrap/sound/createWrapSound';

/** Space, in pixels, that words and buttons take from the picture. */
export interface SceneRoom {
  top: number;
  bottom: number;
  /** On a wide screen the words stand beside the picture instead of under it. */
  isBeside?: boolean;
}

export interface YearSceneOptions {
  canvas: HTMLCanvasElement;
  data: SceneData;
  isStill: boolean;
  isOnDark: boolean;
  sound?: WrapSound;
  labelBox?: HTMLElement;
  chip?: HTMLElement;
  /** The strip under the finger, or null when it is let go. */
  showStrip?: (strip: number | null) => void;
}

export interface YearScene {
  show: (name: SceneName) => void;
  celebrate: () => void;
  setPaused: (isPaused: boolean) => void;
  setRoom: (room: SceneRoom) => void;
  touch: (clientX: number, clientY: number, isPressed: boolean, reach: number) => boolean;
  release: () => void;
  /** Draws one finished layout at a fixed size, for the picture people save. */
  drawStill: (name: SceneName, width: number, height: number, room: SceneRoom) => void;
  dispose: () => void;
}

interface View {
  x: number;
  y: number;
  yaw: number;
  pitch: number;
  distance: number;
  shade: number;
}

const TRAVEL_SECONDS = 1.15;
const SPREAD_SECONDS = 0.7;
const CAMERA_SECONDS = 1.75;
const TOUCHABLE_AFTER = 1.2;
const SETTLED = 9;
const LONGEST_FRAME = 0.05;
const SLOW_FRAME = 0.03;
const SLOW_FRAMES_ALLOWED = 45;
const BEST_RATIO = 2;
const MODEST_RATIO = 1.25;
const LEAST_ROOM = 0.12;
const WORDS_SHARE = 0.58;
const CHIP_EDGE = 12;
const CHIP_TOP = 78;
const HELD_COLOR = new Color('#ffe6b4');

const HALF_VIEW = Math.tan(((CAMERA_ANGLE / 2) * Math.PI) / 180);

const ease = (share: number) => (share < 0.5 ? 4 * share ** 3 : 1 - (-2 * share + 2) ** 3 / 2);

const createStrip = (): Strip => ({
  position: new Vector3(),
  turn: new Quaternion(),
  size: new Vector3(),
  color: new Color(),
});

const copyStrip = (from: Strip, to: Strip) => {
  to.position.copy(from.position);
  to.turn.copy(from.turn);
  to.size.copy(from.size);
  to.color.copy(from.color);
};

/**
 * One scene for the whole wrap: thin strips, one or more for each day, that rearrange into every
 * chart. Throws when the browser has no 3D.
 */
export const createYearScene = ({
  canvas,
  data,
  isStill,
  isOnDark,
  sound,
  labelBox,
  chip,
  showStrip,
}: YearSceneOptions): YearScene => {
  const { days, dayOfStrip, direction } = data;
  const count = dayOfStrip.length;
  const layouts = createLayouts(data);
  const { renderer, scene, camera, shade, dispose: disposeStudio } = createStudio(canvas);

  const material = new MeshStandardMaterial({ metalness: 0.58, roughness: 0.3 });
  const plates = new InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.07), material, count);
  plates.castShadow = true;
  plates.receiveShadow = true;
  plates.frustumCulled = false;
  plates.instanceMatrix.setUsage(DynamicDrawUsage);
  scene.add(plates);

  const sparks = createSparks(isOnDark, pan => sound?.boom(pan));
  scene.add(sparks.mesh);

  const current = Array.from({ length: count }, createStrip);
  const previous = Array.from({ length: count }, createStrip);
  const goal = createStrip();
  const matrix = new Matrix4();
  const position = new Vector3();
  const size = new Vector3();
  const color = new Color();
  const nudge = new Vector3();
  const top = new Vector3();
  const bottom = new Vector3();

  let name: SceneName = 'ribbon';
  let clock = 0;
  let since = -SETTLED;
  let isPaused = isStill;
  let lastFrame = 0;
  let frame = 0;
  let slowFrames = 0;
  let ratio = BEST_RATIO;
  let width = 0;
  let height = 0;
  let fixedSize: { width: number; height: number } | null = null;
  let view: View | null = null;
  let oldView: View | null = null;
  let room: SceneRoom = { top: 0, bottom: 0 };
  let shownRoom: SceneRoom | null = null;
  let leanX = 0;
  let leanY = 0;

  const lift = new Float32Array(count);
  const struckAt = new Float32Array(count).fill(-SETTLED);
  let held = -1;
  let ripple: { from: Vector3; at: number } | null = null;
  let fingerY = 0;
  let chipY = 0;
  let lastNote = 0;
  let cues: { at: number; play: () => void }[] = [];

  const getFreeShare = ({ top: above, bottom: below }: SceneRoom) =>
    Math.max(LEAST_ROOM, (height - above - below) / height);

  const frameShot = (age: number): View => {
    const { isBeside } = room;
    const { shot, hasFloor } = layouts[name];
    const free = isBeside ? 0.74 : getFreeShare(shownRoom ?? room) * 0.92;
    const distance = Math.max(
      shot.width / 2 / (HALF_VIEW * camera.aspect * (isBeside ? 0.52 : 0.94)),
      shot.height / 2 / (HALF_VIEW * free)
    );
    const pan = shot.travel && !isStill ? 1 - ease(clamp((age - 0.2) / 4.4)) : 0;
    const sway = shot.sway && !isStill ? Math.sin(clock * 0.5) * shot.sway : 0;

    return {
      x: (shot.x ?? 0) + pan * (shot.travel ?? 0),
      y: shot.y ?? 0,
      yaw: shot.yaw + sway,
      pitch: shot.pitch,
      distance: distance * (1 - pan * 0.42),
      shade: hasFloor ? (isOnDark ? 0.5 : 0.22) : 0,
    };
  };

  const followRoom = (elapsed: number) => {
    const share = shownRoom && !isStill && !fixedSize ? Math.min(1, elapsed * 4) : 1;
    const from = shownRoom ?? room;
    shownRoom = {
      top: from.top + (room.top - from.top) * share,
      bottom: from.bottom + (room.bottom - from.bottom) * share,
    };
    const { isBeside } = room;
    const middle = shownRoom.top + (getFreeShare(shownRoom) * height) / 2;
    camera.setViewOffset(
      width,
      height,
      isBeside ? direction * width * 0.2 : 0,
      isBeside ? 0 : height / 2 - middle,
      width,
      height
    );
  };

  const moveCamera = (age: number) => {
    const wanted = frameShot(age);

    if (oldView && !isStill) {
      const share = ease(clamp(age / CAMERA_SECONDS));
      const from = oldView;
      (Object.keys(wanted) as (keyof View)[]).forEach(key => {
        wanted[key] = from[key] + (wanted[key] - from[key]) * share;
      });
    }

    view = wanted;
    const yaw = wanted.yaw + leanX * 0.16;
    const pitch = wanted.pitch + leanY * 0.08;
    camera.position.set(
      wanted.x + Math.sin(yaw) * Math.cos(pitch) * wanted.distance,
      wanted.y + Math.sin(pitch) * wanted.distance,
      Math.cos(yaw) * Math.cos(pitch) * wanted.distance
    );
    camera.lookAt(wanted.x, wanted.y, 0);
    camera.updateMatrixWorld();
    shade.opacity = wanted.shade;
  };

  const moveStrips = (age: number) => {
    const { place } = layouts[name];

    current.forEach((strip, index) => {
      const share = index / (count - 1);
      const done = isStill ? 1 : ease(clamp((age - share * SPREAD_SECONDS) / TRAVEL_SECONDS));
      place(index, clock, goal, age);

      if (done >= 1) {
        copyStrip(goal, strip);

        return;
      }

      const from = previous[index];
      const flight = Math.sin(Math.PI * done);
      strip.position.lerpVectors(from.position, goal.position, done);
      strip.position.y += flight * Math.sin(share * 8 + 1) * 0.34;
      strip.position.z += flight * (0.5 + Math.cos(share * 7) * 0.7);
      strip.turn.slerpQuaternions(from.turn, goal.turn, done);
      strip.size.lerpVectors(from.size, goal.size, done);
      strip.color.lerpColors(from.color, goal.color, done);
    });
  };

  const isHeld = (index: number) =>
    held >= 0 && (name === 'repeats' ? index === held : dayOfStrip[index] === dayOfStrip[held]);

  const getLift = (index: number) => {
    if (held < 0) {
      return 0;
    }

    return isHeld(index)
      ? 1
      : Math.exp(-current[index].position.distanceToSquared(current[held].position) / 0.05) * 0.55;
  };

  const answerTouch = (index: number, elapsed: number) => {
    const strip = current[index];
    const wanted = getLift(index);
    lift[index] = isStill
      ? wanted
      : lift[index] +
        (wanted - lift[index]) * Math.min(1, elapsed * (wanted > lift[index] ? 22 : 7));
    position.copy(strip.position);
    size.copy(strip.size);
    color.copy(strip.color);

    let push = lift[index] * 0.3;
    const ringing = clock - struckAt[index];

    if (ripple && !isStill) {
      const age = clock - ripple.at;
      const gap = strip.position.distanceTo(ripple.from) - age * 4.2;
      push += Math.exp(-gap * gap * 9) * Math.exp(-age * 2.2) * 0.24;
    }

    if (ringing < 1.4 && !isStill) {
      const swing = Math.sin(ringing * 46) * Math.exp(-ringing * 4.5) * 0.035;
      position.add(nudge.set(1, 0, 0).applyQuaternion(strip.turn).multiplyScalar(swing));
    }

    if (push > 0.001) {
      nudge.subVectors(camera.position, strip.position).normalize();
      position.addScaledVector(nudge, push);
    }

    if (lift[index] > 0.001) {
      size.x *= 1 + lift[index] * (isHeld(index) ? 1.1 : 0.1);
      size.y *= 1 + lift[index] * 0.14;
      color.lerp(HELD_COLOR, lift[index] * (isHeld(index) ? 1 : 0.5));
    }
  };

  const drawStrips = (elapsed: number) => {
    current.forEach((strip, index) => {
      answerTouch(index, elapsed);
      plates.setMatrixAt(index, matrix.compose(position, strip.turn, size));
      plates.setColorAt(index, color);
    });
    plates.instanceMatrix.needsUpdate = true;

    if (plates.instanceColor) {
      plates.instanceColor.needsUpdate = true;
    }
  };

  const toScreen = (point: Vector3) => {
    point.project(camera);

    return point.set(((point.x + 1) / 2) * width, ((1 - point.y) / 2) * height, point.z);
  };

  const findEnds = ({ position: center, turn, size: { y } }: Strip) => {
    toScreen(
      top
        .set(0, y / 2, 0)
        .applyQuaternion(turn)
        .add(center)
    );
    toScreen(
      bottom
        .set(0, -y / 2, 0)
        .applyQuaternion(turn)
        .add(center)
    );
  };

  const moveLabels = (age: number) => {
    const { labels } = layouts[name];

    if (!labelBox) {
      return;
    }

    labelBox.style.opacity = labels && (isStill || age > 1.5) ? '1' : '0';
    labels?.forEach(({ x }, index) => {
      const label = labelBox.children[index];

      if (label instanceof HTMLElement) {
        toScreen(position.set(x, FLOOR_Y - 0.05, 0.34));
        label.style.transform = `translate(${position.x.toFixed(1)}px, ${position.y.toFixed(1)}px) translate(-50%, 3px)`;
      }
    });
  };

  const writeLabels = () => {
    if (!labelBox) {
      return;
    }

    labelBox.style.opacity = '0';
    labelBox.replaceChildren(
      ...(layouts[name].labels ?? []).map(({ text, isTop }) => {
        const label = document.createElement('span');
        label.textContent = text;
        label.dataset.top = String(isTop);
        label.style.left = '0';

        return label;
      })
    );
  };

  const moveChip = (elapsed: number) => {
    if (held < 0 || !chip) {
      return;
    }

    findEnds(current[held]);
    const middle = (top.x + bottom.x) / 2;
    const stripTop = Math.min(top.y, bottom.y);
    const half = chip.offsetWidth / 2 + CHIP_EDGE;
    const x = clamp(middle, half, width - half);
    let clear = Math.min(stripTop, fingerY - 26);

    // The strips around it are the picture, so the chip stands above all of them.
    current.forEach(strip => {
      findEnds(strip);

      if (Math.abs(top.x - x) < half) {
        clear = Math.min(clear, top.y, bottom.y);
      }
    });

    const y = Math.max(CHIP_TOP + chip.offsetHeight, clear - 18);
    chipY = isStill || !chipY ? y : chipY + (y - chipY) * Math.min(1, elapsed * 16);
    chip.style.transform = `translate(${x.toFixed(1)}px, ${chipY.toFixed(1)}px) translate(-50%, -100%)`;
    chip.style.setProperty('--stem', `${Math.max(0, stripTop - chipY).toFixed(1)}px`);
    chip.style.setProperty('--stem-at', `${(middle - x).toFixed(1)}px`);
  };

  // Cues run on the scene's own clock, so the sound stays with the strips on a slow phone too.
  const composeCues = () => {
    const { root, melody, melodyTime: [from, to] = [0.4, 1.6] } = layouts[name];
    cues = [];

    if (!sound) {
      return;
    }

    if (isStill) {
      sound.bass(root, 0.3);
      sound.pluck(melody[melody.length - 1], { gain: 0.25, wait: 0.1 });

      return;
    }

    cues = melody.map((level, index) => {
      const share = melody.length > 1 ? index / (melody.length - 1) : 0;

      return {
        at: since + from + (to - from) * share,
        play: () =>
          sound.pluck(level, {
            gain: 0.2 + 0.14 * share,
            pan: direction * (0.6 - 1.2 * share),
          }),
      };
    });
    cues.push({ at: since + to + 0.12, play: () => sound.bass(root, 0.42) });

    if (name === 'timeline') {
      cues.push(
        ...Array.from({ length: 11 }, (_, index) => ({
          at: since + 2 + index * 0.24,
          play: playDayInView,
        }))
      );
    }
  };

  const playDayInView = () => {
    const share = clamp(0.5 - ((view?.x ?? 0) * direction) / TIMELINE_LENGTH);
    const strip = Math.round(share * (count - 1));
    sound?.pluck(getNote(strip), { gain: 0.2 });
  };

  const getNote = (strip: number) =>
    name === 'repeats'
      ? 0.75 - (strip % data.bills.length) * 0.22
      : 0.12 + days[dayOfStrip[strip]].height * 0.85;

  const playCues = () => {
    const due = cues.filter(({ at }) => at <= clock);
    cues = cues.filter(({ at }) => at > clock);
    due.filter(({ at }) => clock - at < 0.2).forEach(({ play }) => play());
  };

  const render = (elapsed: number) => {
    const age = clock - since;
    playCues();
    followRoom(elapsed);
    moveCamera(age);
    moveStrips(age);
    drawStrips(elapsed);
    sparks.draw(clock, elapsed);
    renderer.render(scene, camera);
    moveLabels(age);
    moveChip(elapsed);
  };

  const measure = () => {
    width = fixedSize?.width ?? canvas.clientWidth;
    height = fixedSize?.height ?? canvas.clientHeight;

    if (!width || !height) {
      return;
    }

    renderer.setPixelRatio(fixedSize ? 1 : Math.min(ratio, window.devicePixelRatio || 1));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const watchSpeed = (elapsed: number) => {
    slowFrames = elapsed > SLOW_FRAME ? slowFrames + 1 : Math.max(0, slowFrames - 1);

    if (slowFrames > SLOW_FRAMES_ALLOWED && ratio > MODEST_RATIO) {
      ratio = MODEST_RATIO;
      measure();
    }
  };

  const tick = (time: number) => {
    const elapsed = clamp((time - lastFrame) / 1000, 0, LONGEST_FRAME);
    lastFrame = time;
    clock += isPaused ? 0 : elapsed;
    watchSpeed(elapsed);

    if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
      measure();
    }

    if (width && height) {
      render(elapsed);
    }

    frame = !isPaused && !document.hidden ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (!frame) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const show = (next: SceneName) => {
    if (next === name && since > 0) {
      return;
    }

    current.forEach((strip, index) => copyStrip(strip, previous[index]));
    oldView = view && { ...view };
    name = next;
    since = isPaused ? clock - SETTLED : clock;
    release();
    ripple = null;
    writeLabels();
    composeCues();
    wake();
  };

  const findStrip = (x: number, y: number, reach: number) => {
    let best = -1;
    let least = reach;

    current.forEach((strip, index) => {
      findEnds(strip);
      const [dx, dy] = [bottom.x - top.x, bottom.y - top.y];
      const share = clamp(((x - top.x) * dx + (y - top.y) * dy) / (dx * dx + dy * dy || 1));
      const depth = strip.position.distanceTo(camera.position) - (view?.distance ?? 0);
      const gap = Math.hypot(x - top.x - share * dx, y - top.y - share * dy) + depth * 0.6;

      if (gap < least) {
        least = gap;
        best = index;
      }
    });

    return best;
  };

  const isUnderWords = (x: number) =>
    room.isBeside && (direction === 1 ? x > width * WORDS_SHARE : x < width * (1 - WORDS_SHARE));

  const strike = (strip: number, x: number, isPressed: boolean) => {
    const now = performance.now();

    if (now - lastNote < 40) {
      return;
    }

    lastNote = now;
    const jump = held < 0 || isPressed ? 0 : strip - held;
    const between = Math.min(3, Math.floor(Math.abs(jump) / 6));

    for (let index = 0; index <= between; index++) {
      const passed = Math.round(strip - (jump * (between - index)) / (between + 1));
      sound?.pluck(getNote(passed), {
        gain: isPressed ? 0.5 : 0.3,
        pan: (x / width) * 1.4 - 0.7,
        wait: index * 0.022,
      });
      struckAt[passed] = clock;
    }
  };

  const touch: YearScene['touch'] = (clientX, clientY, isPressed, reach) => {
    if (clock - since < TOUCHABLE_AFTER && !isStill) {
      return false;
    }

    const box = canvas.getBoundingClientRect();
    const x = clientX - box.left;
    const y = clientY - box.top;
    const strip = isUnderWords(x) ? -1 : findStrip(x, y, reach);

    if (strip < 0) {
      return false;
    }

    fingerY = y;

    if (strip !== held || isPressed) {
      const isNew = !isHeld(strip);

      if (isNew || isPressed) {
        strike(strip, x, isPressed);
      }

      if (isPressed) {
        ripple = { from: current[strip].position.clone(), at: clock };
      }

      held = strip;

      if (isNew) {
        showStrip?.(strip);
      }
    }

    wake();

    return true;
  };

  const release = () => {
    if (held < 0) {
      return;
    }

    held = -1;
    chipY = 0;
    showStrip?.(null);
    wake();
  };

  const drawStill: YearScene['drawStill'] = (next, stillWidth, stillHeight, stillRoom) => {
    fixedSize = { width: stillWidth, height: stillHeight };
    name = next;
    since = clock - SETTLED;
    oldView = null;
    room = stillRoom;
    measure();
    render(0);
  };

  const lean = (event: PointerEvent) => {
    leanX = (event.clientX / window.innerWidth) * 2 - 1;
    leanY = (event.clientY / window.innerHeight) * 2 - 1;
  };

  const resizing = new ResizeObserver(() => wake());
  const listening = new AbortController();

  if (canvas.isConnected) {
    resizing.observe(canvas);
    document.addEventListener('visibilitychange', wake, { signal: listening.signal });

    if (!isStill) {
      window.addEventListener('pointermove', lean, { signal: listening.signal });
    }

    wake();
  }

  return {
    show,
    celebrate: () => {
      if (!isStill && !isPaused) {
        sparks.start(clock);
      }
    },
    setPaused: value => {
      isPaused = value || isStill;
      wake();
    },
    setRoom: value => {
      room = value;
      wake();
    },
    touch,
    release,
    drawStill,
    dispose: () => {
      cancelAnimationFrame(frame);
      frame = -1;
      resizing.disconnect();
      listening.abort();
      sparks.dispose();
      plates.geometry.dispose();
      plates.dispose();
      material.dispose();
      disposeStudio();
    },
  };
};
