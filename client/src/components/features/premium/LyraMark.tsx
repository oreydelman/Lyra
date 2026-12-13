import { useTheme } from '@mui/material/styles';
import { useId } from 'react';

interface LyraMarkProps {
  width?: number;
}

// The curved stroke of the app icon alone, without its square background.
const CURVE =
  'M24 499L31 495 41 493 51 491 63 490 75 489 87 488 99 487 110 485 121 484 132 482 143 481 154 479 166 478 179 476 192 473 207 471 222 468 237 466 252 463 266 460 279 457 291 453 302 450 312 446 322 443 331 439 340 435 349 431 357 426 365 422 372 418 379 413 386 409 393 404 399 399 405 394 410 388 415 383 420 378 425 372 429 365 434 359 438 351 442 343 446 334 449 325 453 316 456 307 459 299 461 290 464 282 466 273 468 264 470 256 472 247 474 239 475 230 477 221 478 212 480 204 481 195 482 187 484 179 485 171 486 164 487 157 488 150 490 143 492 136 494 129 496 121 500 114 503 106 507 99 510 91 515 85 519 79 523 73 527 69 532 65 536 62 542 58 547 54 554 49 562 41 571 32 582 22 592 12 601 4 609 0 614 1 616 7 615 18 613 33 609 50 606 67 602 84 599 99 596 112 594 125 591 138 588 150 585 163 582 176 579 189 575 202 572 215 569 228 565 241 561 254 558 266 554 279 550 291 546 302 542 314 538 325 533 336 529 348 524 359 519 370 513 381 508 392 502 403 496 413 490 424 484 434 477 443 471 453 464 462 457 470 449 479 442 486 434 494 425 500 417 507 408 512 399 518 390 522 379 527 369 531 358 534 346 537 334 539 321 541 308 542 294 544 279 545 262 546 245 546 226 546 207 546 188 546 168 546 149 546 128 546 105 546 81 546 58 546 38 545 21 543 9 541 2 536 0 530 1 524 5 516 11 510 17 503Z';

const LyraMark = ({ width = 24 }: LyraMarkProps) => {
  const theme = useTheme();
  const gradientId = useId();
  const { light, main, dark } = theme.palette.primary;

  return (
    <svg
      width={width}
      viewBox="0 0 616 546"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: `drop-shadow(0 0 8px ${main})` }}
    >
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="546"
          x2="616"
          y2="0"
        >
          <stop offset="0" stopColor={light} />
          <stop offset=".45" stopColor={main} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <path d={CURVE} fill={`url(#${gradientId})`} />
    </svg>
  );
};

export default LyraMark;
