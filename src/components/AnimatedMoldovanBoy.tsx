import React, { useEffect, useState } from "react";
import { BOY_JUMP_SPRITE_PATH, BOY_RUN_SPRITE_PATH } from "../data/folkloreData";
import { BoyAction } from "../types";

interface AnimatedMoldovanBoyProps {
  action: BoyAction;
  xPercent: number;
  jumpOffsetPercent: number;
  facing: 1 | -1;
  phase: number;
  isReturningToRug: boolean;
  onClickBoy?: () => void;
}

const cutoutCache = new Map<string, string>();

/**
 * Flood-fills pure/near-white background pixels starting from the image edges
 * so the boy's dark ink outline protects his white/cream embroidered ie shirt
 * from becoming transparent, then de-fringes the 1px outer anti-aliased edge.
 */
function extractCutoutSprite(src: string): Promise<string> {
  const cached = cutoutCache.get(src);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(src);
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const total = w * h;
      const visited = new Uint8Array(total);
      const isBg = new Uint8Array(total);

      const isNearWhite = (idx: number) => {
        const i = idx * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        return r > 232 && g > 232 && b > 232 && maxC - minC < 22;
      };

      // BFS queue using pre-allocated Int32Array for speed
      const queue = new Int32Array(total);
      let head = 0;
      let tail = 0;

      const enqueue = (idx: number) => {
        if (visited[idx]) return;
        visited[idx] = 1;
        if (isNearWhite(idx)) {
          isBg[idx] = 1;
          queue[tail++] = idx;
        }
      };

      for (let x = 0; x < w; x++) {
        enqueue(x);
        enqueue((h - 1) * w + x);
      }
      for (let y = 0; y < h; y++) {
        enqueue(y * w);
        enqueue(y * w + (w - 1));
      }

      while (head < tail) {
        const curr = queue[head++];
        const cx = curr % w;
        const cy = (curr - cx) / w;

        if (cx > 0) enqueue(curr - 1);
        if (cx < w - 1) enqueue(curr + 1);
        if (cy > 0) enqueue(curr - w);
        if (cy < h - 1) enqueue(curr + w);
      }

      // Apply transparency to background + soft 1px anti-alias de-fringe
      for (let idx = 0; idx < total; idx++) {
        const i = idx * 4;
        if (isBg[idx]) {
          data[i + 3] = 0;
        } else {
          const cx = idx % w;
          const cy = (idx - cx) / w;
          const touchesBg =
            (cx > 0 && isBg[idx - 1]) ||
            (cx < w - 1 && isBg[idx + 1]) ||
            (cy > 0 && isBg[idx - w]) ||
            (cy < h - 1 && isBg[idx + w]);

          if (touchesBg) {
            const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
            if (lum > 195) {
              data[i + 3] = Math.max(0, Math.round(255 - (lum - 195) * 4.2));
            }
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
      const url = canvas.toDataURL("image/png");
      cutoutCache.set(src, url);
      resolve(url);
    };
    img.onerror = () => reject(new Error(`Failed to load sprite: ${src}`));
    img.src = src;
  });
}

export function AnimatedMoldovanBoy({
  action,
  xPercent,
  jumpOffsetPercent,
  facing,
  phase,
  isReturningToRug,
  onClickBoy,
}: AnimatedMoldovanBoyProps) {
  const [jumpSpriteUrl, setJumpSpriteUrl] = useState<string | null>(
    () => cutoutCache.get(BOY_JUMP_SPRITE_PATH) ?? null
  );
  const [runSpriteUrl, setRunSpriteUrl] = useState<string | null>(
    () => cutoutCache.get(BOY_RUN_SPRITE_PATH) ?? null
  );

  useEffect(() => {
    let active = true;
    extractCutoutSprite(BOY_JUMP_SPRITE_PATH)
      .then((url) => {
        if (active) setJumpSpriteUrl(url);
      })
      .catch(() => {});
    extractCutoutSprite(BOY_RUN_SPRITE_PATH)
      .then((url) => {
        if (active) setRunSpriteUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const effectivePose: BoyAction = isReturningToRug ? "run" : action;

  // Sitting pose uses the authentic original full illustration directly in HeroMeadowScene,
  // while providing a transparent clickable hit area right over the painted boy!
  if (effectivePose === "sit") {
    return (
      <button
        type="button"
        onClick={onClickBoy}
        aria-label="Click the boy to make him jump and run in the meadow"
        style={{
          left: "41%",
          top: "63%",
          width: "18%",
          height: "44%",
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6EE] rounded-2xl z-[6]"
      />
    );
  }

  const isRunning = effectivePose === "run";
  const isJumping = effectivePose === "jump";

  const strideWave = Math.sin(phase * 10.5);
  const runBouncePercent = isRunning ? Math.abs(Math.cos(phase * 10.5)) * 5.2 : 0;
  const runTiltDeg = isRunning ? strideWave * 3.5 + 2.5 : 0;
  const jumpTiltDeg = isJumping ? Math.sin(phase * 4.5) * 3.5 : 0;
  const jumpSquashY = isJumping && jumpOffsetPercent < 1.2 ? 0.94 : 1;
  const jumpStretchX = isJumping && jumpOffsetPercent < 1.2 ? 1.05 : 1;

  const spriteSrc = isJumping ? jumpSpriteUrl : runSpriteUrl;

  const shadowScale = Math.max(0.42, 1 - jumpOffsetPercent / 22);
  const shadowOpacity = Math.max(0.14, 0.34 - jumpOffsetPercent / 65);

  return (
    <div
      style={{
        left: `${xPercent}%`,
        top: "86.5%",
        width: "22%",
      }}
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-full z-[6]"
    >
      {/* Grounded contact shadow on the woven rug / meadow grass */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate(-50%, 50%) scaleX(${shadowScale}) scaleY(${shadowScale * 0.55})`,
          opacity: shadowOpacity,
        }}
        className="absolute left-1/2 bottom-[5%] w-[64%] h-[10%] rounded-full bg-[#2B1B12] blur-[3px] transition-transform duration-75"
      />

      {/* Running grass & dust puffs */}
      {isRunning && (
        <div
          aria-hidden="true"
          style={{
            transform: `scaleX(${facing})`,
          }}
          className="absolute inset-x-0 bottom-[3%] flex justify-start pl-[16%] pointer-events-none"
        >
          <span
            style={{
              opacity: 0.45 + Math.abs(strideWave) * 0.35,
              transform: `translate(${-Math.abs(strideWave) * 14}px, ${-Math.abs(strideWave) * 5}px) scale(${0.7 + Math.abs(strideWave) * 0.4})`,
            }}
            className="w-3 h-2 rounded-full bg-[#EAE1C7]/85 blur-[1px]"
          />
          <span
            style={{
              opacity: 0.35 + Math.abs(strideWave) * 0.3,
              transform: `translate(${-10 - Math.abs(strideWave) * 16}px, -4px) scale(0.75)`,
            }}
            className="w-2 h-1.5 rounded-full bg-[#C7D39C]/85 blur-[1px]"
          />
        </div>
      )}

      {/* Animated watercolor cutout boy */}
      <button
        type="button"
        onClick={onClickBoy}
        aria-label="Moldovan boy in traditional attire"
        style={{
          transform: `translate3d(0, ${-(jumpOffsetPercent * 2.5 + runBouncePercent)}%, 0) scaleX(${facing * jumpStretchX}) scaleY(${jumpSquashY}) rotate(${runTiltDeg + jumpTiltDeg}deg)`,
          transformOrigin: "bottom center",
        }}
        className="pointer-events-auto block w-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6EE] rounded-xl"
      >
        {spriteSrc && (
          <img
            src={spriteSrc}
            alt="Young Moldovan boy in tall căciulă hat, embroidered ie shirt, and bondiță vest"
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-auto select-none drop-shadow-[0_4px_6px_rgba(46,30,23,0.22)]"
          />
        )}
      </button>
    </div>
  );
}
