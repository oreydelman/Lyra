export interface ConfettiPiece {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  width: number;
  height: number;
  rotation: number;
  spin: number;
  color: string;
  isRound: boolean;
  age: number;
}

interface Burst {
  count: number;
  x: number;
  y: number;
  power: number;
  colors: string[];
}

const LIFETIME_FRAMES = 250;
const GRAVITY = 0.28;
const AIR_DRAG = 0.985;

export const createBurst = ({ count, x, y, power, colors }: Burst): ConfettiPiece[] =>
  Array.from({ length: count }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
    const speed = (Math.random() * 0.6 + 0.4) * power;

    return {
      x,
      y,
      speedX: Math.cos(angle) * speed,
      speedY: Math.sin(angle) * speed,
      width: Math.random() * 7 + 4,
      height: Math.random() * 4 + 3,
      rotation: Math.random() * 6,
      spin: (Math.random() - 0.5) * 0.4,
      color: colors[Math.floor(Math.random() * colors.length)],
      isRound: Math.random() < 0.3,
      age: 0,
    };
  });

export const movePieces = (pieces: ConfettiPiece[], floor: number) =>
  pieces.map(movePiece).filter(piece => piece.y < floor + 20 && piece.age < LIFETIME_FRAMES);

const movePiece = (piece: ConfettiPiece): ConfettiPiece => {
  const speedX = piece.speedX * AIR_DRAG;
  const speedY = piece.speedY + GRAVITY;

  return {
    ...piece,
    speedX,
    speedY,
    x: piece.x + speedX,
    y: piece.y + speedY,
    rotation: piece.rotation + piece.spin,
    age: piece.age + 1,
  };
};

export const drawPieces = (context: CanvasRenderingContext2D, pieces: ConfettiPiece[]) => {
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  pieces.forEach(piece => drawPiece(context, piece));
};

const drawPiece = (context: CanvasRenderingContext2D, piece: ConfettiPiece) => {
  context.save();
  context.translate(piece.x, piece.y);
  context.rotate(piece.rotation);
  context.globalAlpha = Math.max(0, 1 - piece.age / LIFETIME_FRAMES);
  context.fillStyle = piece.color;

  if (piece.isRound) {
    context.beginPath();
    context.arc(0, 0, piece.height / 1.5, 0, Math.PI * 2);
    context.fill();
  } else {
    const flutter = Math.abs(Math.cos(piece.rotation * 2));
    context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height * flutter + 1);
  }

  context.restore();
};
