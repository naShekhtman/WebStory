import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, BookOpen, Footprints, RefreshCw, Sparkles, UserRound, X } from "lucide-react";
import {
  CULTURAL_HOTSPOTS,
  HERO_SITTING_IMAGE_PATH,
  HERO_STAGE_IMAGE_PATH,
  MOLDOVAN_PROVERBS,
  UI_COPY,
} from "../data/folkloreData";
import { BoyAction, CulturalHotspot, HotspotId, LanguageMode } from "../types";
import { AnimatedMoldovanBoy } from "./AnimatedMoldovanBoy";

interface HeroMeadowSceneProps {
  language: LanguageMode;
  onOpenStorybook: (presetThemeOrPrompt?: string) => void;
}

const SIT_X = 39;
const RUN_MIN_X = 14;
const RUN_MAX_X = 43;

export function HeroMeadowScene({ language, onOpenStorybook }: HeroMeadowSceneProps) {
  const [activeHotspotId, setActiveHotspotId] = useState<HotspotId | null>("caciula");
  const [proverbIndex, setProverbIndex] = useState<number>(0);
  const [imageError, setImageError] = useState<boolean>(false);

  const [boyAction, setBoyAction] = useState<BoyAction>("sit");
  const [boyX, setBoyX] = useState<number>(SIT_X);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [jumpOffset, setJumpOffset] = useState<number>(0);
  const [phase, setPhase] = useState<number>(0);
  const [isReturningToRug, setIsReturningToRug] = useState<boolean>(false);

  const boyXRef = useRef<number>(SIT_X);
  const facingRef = useRef<1 | -1>(1);
  const jumpClockRef = useRef<number>(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReduced) {
      if (boyAction === "sit") {
        boyXRef.current = SIT_X;
        setBoyX(SIT_X);
        setFacing(1);
        setJumpOffset(0);
        setIsReturningToRug(false);
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    jumpClockRef.current = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      setPhase((prev) => prev + dt);

      if (boyAction === "run") {
        setIsReturningToRug(false);
        setJumpOffset(0);
        const speed = 13.5; // % of stage width per second
        let nextX = boyXRef.current + facingRef.current * speed * dt;

        if (nextX >= RUN_MAX_X) {
          nextX = RUN_MAX_X;
          facingRef.current = -1;
          setFacing(-1);
        } else if (nextX <= RUN_MIN_X) {
          nextX = RUN_MIN_X;
          facingRef.current = 1;
          setFacing(1);
        }
        boyXRef.current = nextX;
        setBoyX(nextX);
      } else if (boyAction === "jump") {
        setIsReturningToRug(false);
        jumpClockRef.current += dt;
        // Playful repeating hop cycle: 0.72s airborne, 0.22s soft landing pause
        const cycleDuration = 0.94;
        const airDuration = 0.72;
        const t = jumpClockRef.current % cycleDuration;
        if (t < airDuration) {
          const progress = t / airDuration;
          setJumpOffset(Math.sin(progress * Math.PI) * 16.5);
        } else {
          setJumpOffset(0);
        }
      } else {
        // Sit mode: if away from rug spot, trot smoothly back to SIT_X first
        setJumpOffset(0);
        const diff = SIT_X - boyXRef.current;
        if (Math.abs(diff) > 0.35) {
          setIsReturningToRug(true);
          const dir: 1 | -1 = diff > 0 ? 1 : -1;
          facingRef.current = dir;
          setFacing(dir);
          const step = dir * 16 * dt;
          const nextX =
            Math.abs(step) >= Math.abs(diff) ? SIT_X : boyXRef.current + step;
          boyXRef.current = nextX;
          setBoyX(nextX);
        } else {
          boyXRef.current = SIT_X;
          setBoyX(SIT_X);
          facingRef.current = 1;
          setFacing(1);
          setIsReturningToRug(false);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [boyAction]);

  const cycleBoyAction = () => {
    setBoyAction((prev) => (prev === "sit" ? "jump" : prev === "jump" ? "run" : "sit"));
  };

  const activeHotspot: CulturalHotspot | null =
    CULTURAL_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? null;

  const currentProverb = MOLDOVAN_PROVERBS[proverbIndex];

  const handleHotspotClick = (spot: CulturalHotspot) => {
    if (spot.id === "book") {
      setActiveHotspotId("book");
      onOpenStorybook();
      return;
    }
    if (spot.id === "bunica" && activeHotspotId === "bunica") {
      setProverbIndex((prev) => (prev + 1) % MOLDOVAN_PROVERBS.length);
      return;
    }
    setActiveHotspotId((prev) => (prev === spot.id ? null : spot.id));
  };

  const nextProverb = () => {
    setProverbIndex((prev) => (prev + 1) % MOLDOVAN_PROVERBS.length);
  };

  return (
    <section id="meadow" className="pt-8 pb-12 px-4 sm:px-8 max-w-6xl mx-auto">
      {/* Editorial Intro */}
      <div className="max-w-3xl mx-auto text-center mb-8">
        <p className="text-xs tracking-[0.18em] uppercase text-[#6B5344] font-medium mb-3">
          {language === "ro"
            ? UI_COPY.hero.kicker.ro
            : language === "both"
            ? `${UI_COPY.hero.kicker.en} · ${UI_COPY.hero.kicker.ro}`
            : UI_COPY.hero.kicker.en}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] leading-[1.15] font-semibold text-[#3E2723] text-balance mb-4">
          {language === "ro" ? UI_COPY.hero.headline.ro : UI_COPY.hero.headline.en}
        </h1>
        {language === "both" && (
          <p className="font-display italic text-lg sm:text-xl text-[#8B1E24] mb-3 text-balance">
            {UI_COPY.hero.headline.ro}
          </p>
        )}
        <p className="text-base sm:text-lg text-[#5A3E2B] leading-relaxed max-w-2xl mx-auto">
          {language === "ro" ? UI_COPY.hero.subhead.ro : UI_COPY.hero.subhead.en}
        </p>
        {language === "both" && (
          <p className="text-sm sm:text-base italic text-[#6B5344] leading-relaxed max-w-2xl mx-auto mt-1.5">
            {UI_COPY.hero.subhead.ro}
          </p>
        )}
      </div>

      {/* Framed Hero Illustration Plate */}
      <div className="relative bg-[#F4EDE0] p-2.5 sm:p-4 rounded-xl border border-[#D8CBB8] shadow-[0_14px_40px_-14px_rgba(62,39,35,0.2)]">
        <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-[#E8DEC9]">
          {!imageError ? (
            <>
              {/* Boy-free meadow backdrop (visible during jump & run) */}
              <img
                src={HERO_STAGE_IMAGE_PATH}
                alt="Moldovan meadow beneath an oak tree with Bunica reading on a woven rug"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover select-none"
              />
              {/* Original full illustration with painted sitting boy (visible when sitting at rest) */}
              <img
                src={HERO_SITTING_IMAGE_PATH}
                alt="A young Moldovan boy in a tall căciulă fur hat and embroidered ie shirt sitting on a woven Moldovan rug beneath an oak tree, listening as Bunica reads from an open storybook"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className={`absolute inset-0 w-full h-full object-cover select-none transition-opacity duration-150 ${
                  boyAction === "sit" && !isReturningToRug ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              />
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EFE5D3] via-[#FAF6EE] to-[#E2D6C0] p-8 text-center">
              <BookOpen className="w-12 h-12 text-[#8B1E24] mb-3" />
              <p className="font-display text-2xl text-[#3E2723]">
                {language === "ro" ? "Poiana cu Stejar Bătrân" : "The Meadow Beneath the Oak Tree"}
              </p>
            </div>
          )}

          {/* Warm Dappled Sunlight Filtering Through Oak Canopy */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-sunlight mix-blend-soft-light"
            style={{
              background:
                "radial-gradient(ellipse 46% 52% at 22% 24%, rgba(255, 232, 165, 0.72), transparent 72%), radial-gradient(ellipse 35% 42% at 54% 48%, rgba(255, 224, 140, 0.42), transparent 70%)",
            }}
          />

          {/* Softly Swaying Oak Canopy Leaves (Upper Corners) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 120"
            className="pointer-events-none absolute top-0 left-0 w-36 sm:w-52 h-auto opacity-35 animate-sway"
          >
            <path
              d="M0 0 C40 18, 65 42, 95 28 C115 18, 125 48, 155 36 C175 28, 190 12, 210 0 Z"
              fill="#2E5339"
            />
            <circle cx="48" cy="36" r="10" fill="#4A7254" />
            <circle cx="88" cy="24" r="8" fill="#C88E2B" opacity="0.55" />
          </svg>

          {/* Softly Swaying Meadow Grass Blades (Bottom Foreground) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 50"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 w-full h-7 sm:h-10 opacity-45 animate-grass"
          >
            <path
              d="M12 50 Q18 22 26 8 Q22 28 22 50 Z M34 50 Q38 26 45 14 Q42 32 42 50 Z M86 50 Q92 28 98 16 Q95 34 95 50 Z M310 50 Q314 25 320 12 Q318 30 318 50 Z M352 50 Q358 20 366 9 Q361 28 360 50 Z M380 50 Q385 26 392 15 Q388 32 388 50 Z"
              fill="#2E5339"
            />
          </svg>

          {/* Breathing Warm Glow Around Bunica's Open Book */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-24 h-24 sm:w-32 sm:h-32 rounded-full animate-book-glow"
            style={{
              left: "60%",
              top: "65%",
              background:
                "radial-gradient(circle, rgba(255, 221, 130, 0.72) 0%, rgba(229, 183, 86, 0.25) 48%, transparent 74%)",
            }}
          />

          {/* Subtle Gradient Scrim at very bottom for hotspot caption contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#241612]/35 to-transparent"
          />

          {/* Interactive Animated Moldovan Boy (Sit, Jump, Run) */}
          <AnimatedMoldovanBoy
            action={boyAction}
            xPercent={boyX}
            jumpOffsetPercent={jumpOffset}
            facing={facing}
            phase={phase}
            isReturningToRug={isReturningToRug}
            onClickBoy={cycleBoyAction}
          />

          {/* Interactive Cultural Hotspot Pins */}
          {CULTURAL_HOTSPOTS.map((spot) => {
            const isSelected = activeHotspotId === spot.id;
            const isBook = spot.id === "book";
            const label = language === "ro" ? spot.labelRo : spot.labelEn;

            // Keep boy's hat & attire pins aligned with the boy as he sits, jumps, or runs
            let pinX = spot.xPercent;
            let pinY = spot.yPercent;
            const jumpLift = jumpOffset * 1.15;
            if (spot.id === "caciula") {
              pinX = boyAction === "sit" && !isReturningToRug ? spot.xPercent : boyX;
              pinY = (boyAction === "sit" && !isReturningToRug ? spot.yPercent : 46) - jumpLift;
            } else if (spot.id === "attire") {
              pinX = boyAction === "sit" && !isReturningToRug ? spot.xPercent : boyX - facing * 1;
              pinY = (boyAction === "sit" && !isReturningToRug ? spot.yPercent : 67) - jumpLift;
            }

            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => handleHotspotClick(spot)}
                aria-label={label}
                aria-pressed={isSelected}
                style={{ left: `${pinX}%`, top: `${pinY}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6EE] rounded-full cursor-pointer z-10"
              >
                {/* Gentle breathing outer halo */}
                <span
                  aria-hidden="true"
                  className={`absolute w-8 h-8 sm:w-9 sm:h-9 rounded-full animate-hotspot-halo ${
                    isBook ? "bg-[#F6CA66]/65" : "bg-[#FAF6EE]/65"
                  }`}
                />
                {/* Crisp pin emblem */}
                <span
                  className={`relative flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 shadow-md transition-transform duration-200 group-hover:scale-110 ${
                    isSelected
                      ? "bg-[#8B1E24] border-[#FAF6EE] text-[#FAF6EE] scale-110"
                      : isBook
                      ? "bg-[#C88E2B] border-[#FAF6EE] text-[#3E2723]"
                      : "bg-[#FAF6EE]/95 border-[#8B1E24] text-[#8B1E24]"
                  }`}
                >
                  {isBook ? (
                    <BookOpen className="w-3.5 h-3.5" />
                  ) : (
                    <span className="w-2 h-2 rotate-45 bg-current" />
                  )}
                </span>

                {/* Hover / Selected floating label */}
                <span
                  className={`pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shadow-md transition-opacity duration-200 ${
                    isSelected
                      ? "opacity-100 bg-[#3E2723] text-[#FAF6EE]"
                      : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 bg-[#3E2723]/95 text-[#FAF6EE]"
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Boy Movement Controls + Interactive Cultural Legend Strip */}
        <div
          id="heritage"
          className="mt-3 pt-3 border-t border-[#E1D5C1] flex flex-col gap-3 px-1"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#5A3E2B]">
                {language === "ro"
                  ? "Mișcările băiatului:"
                  : language === "both"
                  ? "Boy's Meadow Play · Mișcările băiatului:"
                  : "Boy's Meadow Play:"}
              </span>
              <div
                role="group"
                aria-label="Boy movement controls"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EAE0CE] border border-[#D8CBB8]"
              >
                {(
                  [
                    {
                      id: "sit",
                      labelEn: "Sit",
                      labelRo: "Stai",
                      Icon: UserRound,
                    },
                    {
                      id: "jump",
                      labelEn: "Jump",
                      labelRo: "Sari",
                      Icon: ArrowUp,
                    },
                    {
                      id: "run",
                      labelEn: "Run",
                      labelRo: "Aleargă",
                      Icon: Footprints,
                    },
                  ] as const
                ).map(({ id, labelEn, labelRo, Icon }) => {
                  const isActive = boyAction === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setBoyAction(id)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? "bg-[#2E5339] text-[#FAF6EE] shadow-xs"
                          : "text-[#3E2723] hover:bg-[#FAF6EE]/70"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {language === "ro"
                        ? labelRo
                        : language === "both"
                        ? `${labelEn} / ${labelRo}`
                        : labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {CULTURAL_HOTSPOTS.map((spot) => {
                const isSelected = activeHotspotId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handleHotspotClick(spot)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? "bg-[#8B1E24] text-[#FAF6EE]"
                        : "bg-[#FAF6EE] text-[#5A3E2B] hover:bg-[#EAE0CE] border border-[#DED2BD]"
                    }`}
                  >
                    {language === "ro" ? spot.labelRo : spot.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-[#6B5344]">
            {language === "ro"
              ? "Apasă pe băiat sau pe butoanele Stai / Sari / Aleargă, ori pe orice semn luminos pentru comorile folclorului."
              : "Click the boy or use Sit / Jump / Run to play in the meadow, or tap any glowing marker to explore Moldovan heritage."}
          </p>
        </div>
      </div>

      {/* Cultural Discovery Tooltip Card (Cleanly Anchored Below Frame) */}
      {activeHotspot && (
        <div
          role="region"
          aria-live="polite"
          className="mt-6 bg-[#FCF9F2] border border-[#D8CBB8] rounded-xl p-6 sm:p-8 shadow-[0_10px_28px_-14px_rgba(62,39,35,0.16)]"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs tracking-widest uppercase text-[#8B1E24] font-semibold mb-1.5">
                {language === "ro"
                  ? activeHotspot.kickerRo
                  : language === "both"
                  ? `${activeHotspot.kickerEn} · ${activeHotspot.kickerRo}`
                  : activeHotspot.kickerEn}
              </p>
              <h2 className="font-display text-2xl sm:text-[1.7rem] font-semibold text-[#3E2723] text-balance">
                {language === "ro" ? activeHotspot.titleRo : activeHotspot.titleEn}
              </h2>
              {language === "both" && (
                <p className="font-display italic text-base text-[#6B5344] mt-0.5">
                  {activeHotspot.titleRo}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setActiveHotspotId(null)}
              aria-label="Close cultural note"
              className="p-2 rounded-lg text-[#6B5344] hover:text-[#3E2723] hover:bg-[#F2E9D8] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 grid gap-5 md:grid-cols-12 items-start">
            <div className={activeHotspot.id === "bunica" ? "md:col-span-6 space-y-3" : "md:col-span-8 space-y-3"}>
              {language !== "ro" && (
                <p className="text-[15.5px] leading-relaxed text-[#3E2723]">
                  {activeHotspot.descriptionEn}
                </p>
              )}
              {language !== "en" && (
                <p
                  className={`text-[15.5px] leading-relaxed ${
                    language === "both" ? "italic text-[#5A3E2B] pt-2 border-t border-[#E8DEC9]" : "text-[#3E2723]"
                  }`}
                >
                  {activeHotspot.descriptionRo}
                </p>
              )}
              <p className="text-sm text-[#2E5339] font-medium pt-1">
                {language === "ro"
                  ? activeHotspot.heritageNoteRo
                  : language === "both"
                  ? `${activeHotspot.heritageNoteEn} — ${activeHotspot.heritageNoteRo}`
                  : activeHotspot.heritageNoteEn}
              </p>
            </div>

            {/* Right Column: Either Bunica's Interactive Proverb Drawer or Story Shortcut */}
            {activeHotspot.id === "bunica" ? (
              <div
                id="proverbs"
                className="md:col-span-6 bg-[#F4EDE0] border border-[#D8CBB8] rounded-lg p-5"
              >
                <p className="text-xs tracking-wider uppercase text-[#8B1E24] font-semibold mb-2">
                  {language === "ro" ? "Proverb Moldovenesc" : "Moldovan Proverb"}
                </p>
                <blockquote className="font-display italic text-xl text-[#3E2723] leading-snug">
                  “{currentProverb.ro}”
                </blockquote>
                <p className="text-sm font-medium text-[#5A3E2B] mt-2">
                  “{currentProverb.en}”
                </p>
                <p className="text-xs text-[#6B5344] mt-2 leading-relaxed">
                  {language === "ro" ? currentProverb.reflectionRo : currentProverb.reflectionEn}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={nextProverb}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#FAF6EE] text-[#3E2723] border border-[#D8CBB8] hover:bg-[#EAE0CE] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#8B1E24]" />
                    {language === "ro" ? "Alt Proverb" : "Another Proverb"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenStorybook(
                        `A fairy tale about the Moldovan proverb: "${currentProverb.en}" (${currentProverb.ro})`
                      )
                    }
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#8B1E24] text-[#FAF6EE] hover:bg-[#6D151A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {language === "ro" ? "Poveste din Proverb" : "Hear a Story About This"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="md:col-span-4 bg-[#F4EDE0] border border-[#D8CBB8] rounded-lg p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs tracking-wider uppercase text-[#2E5339] font-semibold mb-1.5">
                    {language === "ro" ? "Inspiră o Poveste" : "Inspire a Tale"}
                  </p>
                  <p className="text-sm text-[#5A3E2B] leading-relaxed">
                    {language === "ro"
                      ? `Vrei să auzi un basm în care apare ${activeHotspot.labelRo.toLowerCase()}?`
                      : `Want Bunica to weave ${activeHotspot.labelEn.toLowerCase()} into a fairy tale?`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenStorybook(
                      activeHotspot.id === "book"
                        ? undefined
                        : `A gentle Moldovan fairy tale featuring ${activeHotspot.titleEn} (${activeHotspot.titleRo})`
                    )
                  }
                  className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#8B1E24] text-[#FAF6EE] hover:bg-[#6D151A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {language === "ro" ? "Cere Bunicii Povestea" : "Ask Bunica for This Tale"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
