"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, MoveHorizontal } from "lucide-react";
import { COLLECTION, type Garment } from "@/data/collection";
import { getGsap } from "@/lib/gsap";

interface PerspectiveRailProps {
  onSelectGarment: (garment: Garment) => void;
}

// Stage aspect ratio 760 / 580 = 1.310345
// Rail angle = +6.8 deg -> slope = tan(6.8deg) = 0.11924 -> % slope = 0.11924 * 1.310345 = 0.15625
const RAIL_START_X = 6; // % of stage width
const RAIL_START_Y = 17.5; // % of stage height
const RAIL_PCT_SLOPE = 0.15625;
const GARMENT_WIDTH_PCT = 48; // % of stage width
// Garment aspect 900/1150 -> height in stage % = 48 * (1150/900) * (760/580) = 80.3678%
// Hook saddle inside garment PNG = 104 / 1150 = 9.0435% -> 80.3678 * 0.090435 = 7.268% of stage height
const HOOK_TOP_OFFSET_PCT = 7.268;
const ACTIVE_HOOK_X = 29; // % of stage width

export function PerspectiveRail({ onSelectGarment }: PerspectiveRailProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [showGuide, setShowGuide] = useState(true);
  const prevIndexRef = useRef(0);
  const isFirstMountRef = useRef(true);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const railBarRef = useRef<HTMLDivElement | null>(null);
  const rackGroupRef = useRef<HTMLDivElement | null>(null);
  const infoRef = useRef<HTMLDivElement | null>(null);
  const guideRef = useRef<HTMLDivElement | null>(null);
  const guideIconRef = useRef<HTMLSpanElement | null>(null);
  const pendulumRefs = useRef<(HTMLDivElement | null)[]>([]);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);
  const swipeState = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lockedAxis: "h" | "v" | null;
  } | null>(null);
  const didSwipeRef = useRef(false);
  const guideDismissedRef = useRef(false);
  const wheelLockRef = useRef<number>(0);

  const dismissGuide = useCallback(() => {
    if (introTlRef.current && introTlRef.current.progress() < 1) {
      introTlRef.current.progress(1);
    }
    if (guideDismissedRef.current) return;
    guideDismissedRef.current = true;
    const { gsap } = getGsap();
    if (guideRef.current) {
      gsap.to(guideRef.current, {
        opacity: 0,
        y: 6,
        duration: 0.28,
        ease: "power2.out",
        onComplete: () => setShowGuide(false),
      });
    } else {
      setShowGuide(false);
    }
  }, []);

  const activeGarment = COLLECTION[activeIndex];

  const goTo = useCallback(
    (nextIdx: number) => {
      dismissGuide();
      const clamped = Math.max(0, Math.min(COLLECTION.length - 1, nextIdx));
      setActiveIndex(clamped);
    },
    [dismissGuide]
  );

  const handlePrev = useCallback(() => {
    dismissGuide();
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : COLLECTION.length - 1));
  }, [dismissGuide]);

  const handleNext = useCallback(() => {
    dismissGuide();
    setActiveIndex((prev) => (prev < COLLECTION.length - 1 ? prev + 1 : 0));
  }, [dismissGuide]);

  // Exact 0s-2.3s opening choreography matching 80413.mp4:
  // 1) Sloped rail draws left-to-right + right metadata fades in
  // 2) Clothes 01 -> 08 drop & hook onto the rail strictly one-by-one in sequence
  // 3) Full rack glides smoothly forward into hero prominence
  // 4) Swipe onboarding cue gently nudges piece 01
  useEffect(() => {
    const { gsap } = getGsap();
    const cloths = pendulumRefs.current.filter((el): el is HTMLDivElement => el !== null);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      introTlRef.current = tl;

      if (railBarRef.current) {
        gsap.set(railBarRef.current, { scaleX: 0, opacity: 0 });
        tl.to(
          railBarRef.current,
          { scaleX: 1, opacity: 1, duration: 0.55, ease: "power2.out" },
          0
        );
      }

      if (infoRef.current) {
        gsap.set(infoRef.current, { opacity: 0, y: 12 });
        tl.to(
          infoRef.current,
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", clearProps: "transform" },
          0.18
        );
      }

      if (rackGroupRef.current) {
        gsap.set(rackGroupRef.current, {
          xPercent: 11,
          yPercent: 1.6,
          scale: 0.78,
          transformOrigin: "72% 24%",
        });
      }

      if (cloths.length > 0) {
        gsap.set(cloths, { opacity: 0, y: -18, rotation: 3.4 });
        cloths.forEach((el, idx) => {
          const startAt = 0.52 + idx * 0.14;
          tl.to(
            el,
            {
              opacity: 1,
              y: 0,
              duration: 0.34,
              ease: "power2.out",
            },
            startAt
          ).to(
            el,
            {
              rotation: 0,
              duration: 0.85,
              ease: "elastic.out(1, 0.44)",
            },
            startAt
          );
        });
      }

      if (rackGroupRef.current) {
        tl.to(
          rackGroupRef.current,
          {
            xPercent: 0,
            yPercent: 0,
            scale: 1,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform",
          },
          1.72
        );
      }

      // First-load swipe onboarding cue appears right after all 8 pieces settle
      if (guideRef.current) {
        gsap.set(guideRef.current, { opacity: 0, y: 10 });
        tl.to(
          guideRef.current,
          { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
          2.35
        );
      }

      if (guideIconRef.current) {
        gsap.fromTo(
          guideIconRef.current,
          { x: -6 },
          {
            x: 6,
            duration: 0.85,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }
        );
      }

      const activeCloth = pendulumRefs.current[0];
      if (activeCloth) {
        tl.to(
          activeCloth,
          {
            x: -24,
            rotation: -3.0,
            duration: 0.44,
            ease: "power2.out",
          },
          2.55
        ).to(activeCloth, {
          x: 0,
          rotation: 0,
          duration: 1.2,
          ease: "elastic.out(1, 0.38)",
        });
      }
    });

    const autoTimer = window.setTimeout(() => {
      dismissGuide();
    }, 7600);

    return () => {
      window.clearTimeout(autoTimer);
      introTlRef.current = null;
      ctx.revert();
    };
  }, [dismissGuide]);

  // Animate right-side metadata + realistic pendulum swing inertia on garments when rail moves
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    const { gsap } = getGsap();

    if (infoRef.current) {
      gsap.fromTo(
        infoRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", clearProps: "transform" }
      );
    }

    const delta = activeIndex - prevIndexRef.current;
    prevIndexRef.current = activeIndex;
    if (delta === 0) return;

    const dir = delta > 0 ? 1 : -1;
    pendulumRefs.current.forEach((el, idx) => {
      if (!el) return;
      const offset = idx - activeIndex;
      if (offset < -1 || offset > 5) return;
      const amplitude = offset === 0 ? dir * 4.8 : dir * Math.max(1.6, 3.6 - offset * 0.45);
      gsap.killTweensOf(el);
      gsap.fromTo(
        el,
        { rotation: amplitude },
        {
          rotation: 0,
          duration: 1.55,
          ease: "elastic.out(1, 0.35)",
          overwrite: "auto",
        }
      );
    });
  }, [activeIndex]);

  // Subtle tactile hover nudge around the hook pivot on the front garment
  const handleActiveNudge = (e: React.PointerEvent<HTMLButtonElement>, idx: number) => {
    if (idx !== activeIndex) return;
    const el = pendulumRefs.current[idx];
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const { gsap } = getGsap();
    gsap.to(el, {
      rotation: relX * -3.5,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleActiveLeave = (idx: number) => {
    const el = pendulumRefs.current[idx];
    if (!el) return;
    const { gsap } = getGsap();
    gsap.to(el, {
      rotation: 0,
      duration: 1.15,
      ease: "elastic.out(1, 0.38)",
      overwrite: "auto",
    });
  };

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev]);

  const progressPct = (activeIndex / (COLLECTION.length - 1)) * 100;

  const beginSwipe = (clientX: number, clientY: number) => {
    didSwipeRef.current = false;
    swipeState.current = {
      startX: clientX,
      startY: clientY,
      lastX: clientX,
      lockedAxis: null,
    };
  };

  const moveSwipe = (clientX: number, clientY: number) => {
    const s = swipeState.current;
    if (!s) return;
    const dx = clientX - s.startX;
    const dy = clientY - s.startY;
    s.lastX = clientX;

    if (!s.lockedAxis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      s.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? "h" : "v";
    }
    if (s.lockedAxis === "h") {
      didSwipeRef.current = true;
      dismissGuide();
      // Subtle live tactile drag follow along the rail (clamped +/- 70px)
      setDragOffsetPx(Math.max(-70, Math.min(70, dx * 0.45)));
    }
  };

  const endSwipe = (clientX: number) => {
    const s = swipeState.current;
    swipeState.current = null;
    setDragOffsetPx(0);
    if (!s) return;
    const dx = clientX - s.startX;
    if (Math.abs(dx) > 32) {
      didSwipeRef.current = true;
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  return (
    <section
      id="rail"
      className="relative min-h-[100svh] w-full studio-wall-bg overflow-hidden flex flex-col justify-between pt-14 pb-6 px-5 sm:px-8 lg:px-10 select-none"
    >
      {/* Left Vertical Rail Progress Indicator (01 --- 08) */}
      <div
        aria-hidden="true"
        className="hidden sm:flex flex-col items-center gap-3 absolute left-5 lg:left-8 top-1/2 -translate-y-1/2 z-20"
      >
        <span className="font-mono text-[9px] tracking-[0.16em] text-[#6e6a64] tabular-nums">
          01
        </span>
        <div className="relative w-px h-28 bg-[#171614]/15">
          <div
            className="absolute left-1/2 -translate-x-1/2 w-[3px] h-5 bg-[#171614] rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ top: `calc(${progressPct}% - ${progressPct * 0.2}px)` }}
          />
        </div>
        <span className="font-mono text-[9px] tracking-[0.16em] text-[#6e6a64] tabular-nums">
          08
        </span>
      </div>

      {/* Main Split Stage: Coordinate-Locked Angled Rail + Editorial Info */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-6 my-auto">
        {/* Left/Center: Coordinate-Locked Perspective Clothing Rack */}
        <div
          ref={stageRef}
          onWheel={(e) => {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 22) {
              e.preventDefault();
              const now = Date.now();
              if (now - wheelLockRef.current < 320) return;
              wheelLockRef.current = now;
              if (e.deltaX > 0) handleNext();
              else handlePrev();
            }
          }}
          onTouchStart={(e) => {
            if (e.touches.length === 1) {
              beginSwipe(e.touches[0].clientX, e.touches[0].clientY);
            }
          }}
          onTouchMove={(e) => {
            if (e.touches.length === 1) {
              moveSwipe(e.touches[0].clientX, e.touches[0].clientY);
            }
          }}
          onTouchEnd={(e) => {
            if (e.changedTouches.length > 0) {
              endSwipe(e.changedTouches[0].clientX);
            }
          }}
          onTouchCancel={() => {
            swipeState.current = null;
            setDragOffsetPx(0);
          }}
          onPointerDown={(e) => {
            if (e.pointerType === "mouse") {
              beginSwipe(e.clientX, e.clientY);
            }
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") {
              moveSwipe(e.clientX, e.clientY);
            }
          }}
          onPointerUp={(e) => {
            if (e.pointerType === "mouse") {
              endSwipe(e.clientX);
            }
          }}
          className="lg:col-span-7 lg:pl-10 xl:pl-12 w-full flex items-center justify-center touch-pan-y select-none cursor-grab active:cursor-grabbing"
        >
          {/* Fixed-Aspect Stage guarantees 0px drift between steel rail and every hanger hook */}
          <div className="relative w-full max-w-[820px] xl:max-w-[880px] aspect-[760/580]">
            {/* Brushed Steel Cylindrical Rail Bar */}
            <div
              ref={railBarRef}
              aria-hidden="true"
              className="pointer-events-none absolute z-10 h-[3.5px] rounded-full origin-left"
              style={{
                left: `${RAIL_START_X}%`,
                top: `${RAIL_START_Y}%`,
                width: "82%",
                transform: "translateY(-50%) rotate(6.8deg)",
                background:
                  "linear-gradient(90deg, #1b1917 0%, #2b2825 65%, rgba(27,25,23,0.45) 88%, transparent 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.28), 0 3px 6px rgba(23,22,20,0.16)",
              }}
            />

            {/* 8 Hanging Garments Locked to the Sloped Rail Equation */}
            <div ref={rackGroupRef} className="relative w-full h-full">
            {COLLECTION.map((item, i) => {
              const offset = i - activeIndex;
              const isPassed = offset < 0;
              const isActive = offset === 0;
              const visibleInStack = offset >= 0 && offset <= 6;

              // Exact hook position on the rail
              const hookX = isPassed
                ? ACTIVE_HOOK_X + offset * 24 - 14
                : ACTIVE_HOOK_X + offset * 7.2;
              const hookY = RAIL_START_Y + (hookX - RAIL_START_X) * RAIL_PCT_SLOPE;

              const leftPct = hookX - GARMENT_WIDTH_PCT / 2;
              const topPct = hookY - HOOK_TOP_OFFSET_PCT;
              const scale = isPassed ? 1.04 : Math.pow(0.845, Math.max(0, offset));
              const opacity = isPassed
                ? 0
                : visibleInStack
                ? Math.max(0.32, 1 - offset * 0.075)
                : 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (didSwipeRef.current) {
                      didSwipeRef.current = false;
                      return;
                    }
                    if (isActive) {
                      onSelectGarment(item);
                    } else if (offset > 0) {
                      goTo(i);
                    }
                  }}
                  onPointerMove={(e) => handleActiveNudge(e, i)}
                  onPointerLeave={() => handleActiveLeave(i)}
                  aria-label={
                    isActive
                      ? `Inspect ${item.title} ${item.colorway}`
                      : `Bring ${item.title} ${item.colorway} to front`
                  }
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    width: `${GARMENT_WIDTH_PCT}%`,
                    zIndex: 30 - Math.abs(offset),
                    opacity,
                    transform: isActive
                      ? `translate3d(${dragOffsetPx}px, ${dragOffsetPx * 0.119}px, 0) scale(${scale})`
                      : `scale(${scale})`,
                    transformOrigin: "50% 9.0435%",
                    pointerEvents:
                      isActive || (offset > 0 && offset <= 5) ? "auto" : "none",
                  }}
                  className={`absolute aspect-[900/1150] ${
                    dragOffsetPx !== 0 && isActive
                      ? "transition-none"
                      : "transition-[left,top,transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  } cursor-pointer focus:outline-none`}
                >
                  <div
                    ref={(el) => {
                      pendulumRefs.current[i] = el;
                    }}
                    style={{ transformOrigin: "50% 9.0435%" }}
                    className="relative w-full h-full will-change-transform"
                  >
                    <Image
                      src={item.frontImage}
                      alt={`${item.title} ${item.colorway}`}
                      fill
                      sizes="(max-width: 640px) 48vw, (max-width: 1024px) 38vw, 365px"
                      preload={i < 3}
                      className="object-contain garment-shadow pointer-events-none"
                    />
                  </div>
                </button>
              );
            })}
            </div>

            {/* First-Load Swipe Onboarding Guide Pill */}
            {showGuide && (
              <div
                ref={guideRef}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[6%] sm:bottom-[5%] left-[29%] -translate-x-1/2 z-40 whitespace-nowrap"
              >
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#13110f]/88 text-[#ebe7e1] backdrop-blur-md border border-[#ebe7e1]/15 shadow-[0_10px_24px_rgba(19,17,15,0.2)]">
                  <span ref={guideIconRef} className="inline-flex items-center">
                    <MoveHorizontal className="w-3.5 h-3.5 text-[#ebe7e1]" />
                  </span>
                  <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase">
                    Swipe or drag cloth
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Editorial Garment Metadata */}
        <div className="lg:col-span-5 lg:pl-6 xl:pl-10 max-w-[470px] mx-auto lg:mx-0 w-full z-20">
          <div ref={infoRef}>
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#6e6a64] tabular-nums mb-3">
              {activeGarment.indexLabel}
            </p>

            <h1 className="font-serif text-[clamp(2.55rem,4.9vw,4.35rem)] leading-[0.93] tracking-[-0.02em] text-[#171614]">
              <span className="block">{activeGarment.title}</span>
              <span className="block italic text-[#5c5852]">
                {activeGarment.colorway}
              </span>
            </h1>

            <div className="w-8 h-px bg-[#171614]/25 my-5 sm:my-6" />

            <p className="text-[13px] sm:text-[13.5px] leading-[1.62] text-[#4b4843] max-w-[385px]">
              {activeGarment.description}
            </p>

            {/* Spec Grid */}
            <dl className="mt-6 space-y-2.5 text-[11.5px] sm:text-[12px] max-w-[365px]">
              <div className="grid grid-cols-[96px_1fr] items-baseline gap-3">
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8b867f]">
                  Material
                </dt>
                <dd className="text-[#171614]">{activeGarment.material}</dd>
              </div>
              <div className="grid grid-cols-[96px_1fr] items-baseline gap-3">
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8b867f]">
                  Fit
                </dt>
                <dd className="text-[#171614]">{activeGarment.fit}</dd>
              </div>
              <div className="grid grid-cols-[96px_1fr] items-baseline gap-3">
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8b867f]">
                  Size
                </dt>
                <dd className="text-[#171614] font-mono text-[10.5px] tracking-[0.06em]">
                  {activeGarment.sizes.join(" / ")}
                </dd>
              </div>
            </dl>

            {/* Price & View Details Trigger */}
            <div className="mt-7 flex items-center gap-6">
              <span className="font-mono text-[14px] tabular-nums text-[#171614]">
                ${activeGarment.price}
              </span>
              <button
                type="button"
                onClick={() => onSelectGarment(activeGarment)}
                className="inline-flex items-center gap-1.5 text-[12px] text-[#171614] pb-0.5 border-b border-[#171614]/45 hover:border-[#171614] transition-colors cursor-pointer"
              >
                <span>View details</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Season Caption + Prev/Next Controls */}
      <div className="w-full max-w-[1440px] mx-auto flex items-center justify-between pt-2 z-20">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#6e6a64]">
          <span className="text-[#171614]">Autumn 26</span>
          <span className="hidden sm:inline text-[#171614]/30">·</span>
          <span className="hidden sm:inline text-[#171614]/80">The Autumn Rail</span>
          <span className="hidden md:inline text-[#171614]/30">·</span>
          <span className="hidden md:inline text-[#8b867f]">
            Scroll · Select · Explore
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous garment on rail"
            className="w-8 h-8 rounded-full border border-[#171614]/15 bg-[#e6e2dc]/60 hover:bg-[#171614] hover:text-[#ebe7e1] hover:border-[#171614] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-[10px] tracking-[0.14em] tabular-nums text-[#6e6a64] min-w-[54px] text-center">
            {activeGarment.indexLabel}
          </span>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next garment on rail"
            className="w-8 h-8 rounded-full border border-[#171614]/15 bg-[#e6e2dc]/60 hover:bg-[#171614] hover:text-[#ebe7e1] hover:border-[#171614] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
