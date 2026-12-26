"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { COLLECTION, type Garment } from "@/data/collection";
import { getGsap } from "@/lib/gsap";

interface LookbookSectionProps {
  onSelectGarment: (garment: Garment) => void;
}

const TOTAL = COLLECTION.length;

function wrapIndex(step: number): number {
  return ((step % TOTAL) + TOTAL) % TOTAL;
}

/** Shortest signed modular distance in steps [-TOTAL/2, +TOTAL/2] for seamless infinite wrapping. */
function signedStepDelta(itemIndex: number, pos: number): number {
  let d = wrapIndex(itemIndex - pos);
  if (d > TOTAL / 2) d -= TOTAL;
  return d;
}

export function LookbookSection({ onSelectGarment }: LookbookSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [autoRotateEnabled, setAutoRotateEnabled] = useState(true);
  const [isInView, setIsInView] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const userStoppedAutoRef = useRef(false);

  const stopAutoRotate = useCallback(() => {
    if (userStoppedAutoRef.current) return;
    userStoppedAutoRef.current = true;
    setAutoRotateEnabled(false);
  }, []);

  // Continuous unbounded slide position enables seamless infinite forward/backward wrapping
  const slidePosRef = useRef(0);
  const targetStepRef = useRef(0);
  const activeIdxRef = useRef(0);
  const stageMetricsRef = useRef({ width: 800, isMobile: false });
  const tweenRef = useRef<{ kill: () => void } | null>(null);

  const gestureRef = useRef<{
    active: boolean;
    pointerType: "touch" | "mouse" | null;
    startX: number;
    startY: number;
    startPos: number;
    lastX: number;
    lastTime: number;
    velocityX: number;
    lockedAxis: "x" | "y" | null;
    wasMidFlight: boolean;
  }>({
    active: false,
    pointerType: null,
    startX: 0,
    startY: 0,
    startPos: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    lockedAxis: null,
    wasMidFlight: false,
  });

  const renderDepthStage = useCallback((pos: number) => {
    const { width, isMobile } = stageMetricsRef.current;
    // Balanced flanking distance for taller desktop & mobile lookbook proportions
    const sideOffsetPx = width * (isMobile ? 0.39 : 0.34);

    for (let i = 0; i < TOTAL; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;

      const d = signedStepDelta(i, pos);
      const absD = Math.abs(d);

      const xPx = d * sideOffsetPx;
      const sideScale = isMobile ? 0.72 : 0.77;
      const scale =
        absD <= 1
          ? 1 - (1 - sideScale) * absD
          : Math.max(0.64, sideScale - (absD - 1) * 0.1);

      // Smooth depth opacity: hero = 1.0, immediate neighbors (+-1) = 0.28, cleanly hidden at back
      let opacity = 0;
      if (absD <= 1) {
        opacity = 1 - 0.72 * Math.pow(absD, 0.88);
      } else if (absD < 1.55) {
        opacity = 0.28 * (1 - (absD - 1) / 0.55);
      }

      const zIndex = Math.round(30 - Math.min(28, absD * 14));

      card.style.transform = `translate3d(${xPx.toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(zIndex);
    }

    const nearest = wrapIndex(Math.round(pos));
    if (nearest !== activeIdxRef.current) {
      activeIdxRef.current = nearest;
      setActiveIndex(nearest);
    }
  }, []);

  const animateToStep = useCallback(
    (nextStep: number, duration = 0.54) => {
      const { gsap } = getGsap();

      tweenRef.current?.kill();
      targetStepRef.current = nextStep;

      const proxy = { pos: slidePosRef.current };
      tweenRef.current = gsap.to(proxy, {
        pos: nextStep,
        duration,
        ease: "power3.out",
        onUpdate: () => {
          slidePosRef.current = proxy.pos;
          renderDepthStage(proxy.pos);
        },
        onComplete: () => {
          slidePosRef.current = nextStep;
          renderDepthStage(nextStep);
          tweenRef.current = null;
        },
      });
    },
    [renderDepthStage]
  );

  // Measure consistent stage dimensions cleanly without triggering layout shifts
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const measure = () => {
      stageMetricsRef.current = {
        width: stage.clientWidth,
        isMobile: window.innerWidth < 768,
      };
      renderDepthStage(slidePosRef.current);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);

    return () => {
      ro.disconnect();
      tweenRef.current?.kill();
    };
  }, [renderDepthStage]);

  // Track when Lookbook section is visible so 2s auto-rotation runs only while in view
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setIsInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.35 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  // 2-second infinite auto-rotation loop; stops permanently as soon as user swipes/drags horizontally
  useEffect(() => {
    if (!autoRotateEnabled || !isInView || userStoppedAutoRef.current) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const id = window.setInterval(() => {
      if (userStoppedAutoRef.current || gestureRef.current.active) return;
      animateToStep(targetStepRef.current + 1, 0.56);
    }, 2000);

    return () => window.clearInterval(id);
  }, [autoRotateEnabled, isInView, animateToStep]);

  const beginGesture = (
    clientX: number,
    clientY: number,
    pointerType: "touch" | "mouse"
  ) => {
    const wasMidFlight =
      Math.abs(targetStepRef.current - slidePosRef.current) > 0.08;
    tweenRef.current?.kill();
    tweenRef.current = null;

    const now = performance.now();
    gestureRef.current = {
      active: true,
      pointerType,
      startX: clientX,
      startY: clientY,
      startPos: slidePosRef.current,
      lastX: clientX,
      lastTime: now,
      velocityX: 0,
      lockedAxis: pointerType === "mouse" ? "x" : null,
      wasMidFlight,
    };

    if (pointerType === "mouse") {
      setIsDragging(true);
    }
  };

  const updateDrag = (clientX: number) => {
    const g = gestureRef.current;
    const now = performance.now();
    const dt = Math.max(1, now - g.lastTime);
    const instVx = (clientX - g.lastX) / dt;
    g.velocityX = g.velocityX * 0.45 + instVx * 0.55;
    g.lastX = clientX;
    g.lastTime = now;

    const { width, isMobile } = stageMetricsRef.current;
    const dragDistancePerLook = Math.max(
      155,
      Math.min(260, width * (isMobile ? 0.45 : 0.34))
    );
    const dx = clientX - g.startX;

    if (Math.abs(dx) > 6) {
      stopAutoRotate();
    }

    // Unbounded continuous drag allows seamless infinite transitions past 08 -> 01 and 01 -> 08
    const rawPos = g.startPos - dx / dragDistancePerLook;
    slidePosRef.current = rawPos;
    renderDepthStage(rawPos);
  };

  const finishGesture = () => {
    const g = gestureRef.current;
    if (!g.active) return;

    const dx = g.lastX - g.startX;
    const vx = g.velocityX;
    const livePos = slidePosRef.current;

    const isFastFlick = Math.abs(vx) > 0.26;
    const isClearSwipe = Math.abs(dx) > 36;

    let nextStep: number;
    if (isFastFlick || isClearSwipe) {
      const dir = isFastFlick ? (vx < 0 ? 1 : -1) : dx < 0 ? 1 : -1;
      const base = g.wasMidFlight
        ? targetStepRef.current
        : Math.round(g.startPos);
      nextStep = base + dir;
    } else {
      nextStep = Math.round(livePos);
    }

    gestureRef.current.active = false;
    gestureRef.current.pointerType = null;
    gestureRef.current.lockedAxis = null;
    setIsDragging(false);

    animateToStep(nextStep, isFastFlick ? 0.48 : 0.56);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const t = e.touches[0];
    if (!t) return;
    beginGesture(t.clientX, t.clientY, "touch");
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    const g = gestureRef.current;
    if (!g.active || g.pointerType !== "touch") return;
    const t = e.touches[0];
    if (!t) return;

    if (g.lockedAxis === null) {
      const dx = t.clientX - g.startX;
      const dy = t.clientY - g.startY;
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      g.lockedAxis = Math.abs(dx) > Math.abs(dy) * 1.05 ? "x" : "y";
      if (g.lockedAxis === "x") {
        setIsDragging(true);
      }
    }

    if (g.lockedAxis === "x") {
      stopAutoRotate();
      updateDrag(t.clientX);
    }
  };

  const handleTouchEnd = () => {
    const g = gestureRef.current;
    if (!g.active || g.pointerType !== "touch") return;
    if (g.lockedAxis === "x") {
      finishGesture();
    } else {
      g.active = false;
      g.pointerType = null;
      g.lockedAxis = null;
      if (Math.abs(targetStepRef.current - slidePosRef.current) > 0.01) {
        animateToStep(targetStepRef.current, 0.45);
      }
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    beginGesture(e.clientX, e.clientY, "mouse");
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const g = gestureRef.current;
    if (!g.active || g.pointerType !== "mouse") return;
    updateDrag(e.clientX);
  };

  const handleMouseUp = () => {
    const g = gestureRef.current;
    if (!g.active || g.pointerType !== "mouse") return;
    finishGesture();
  };

  const current = COLLECTION[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="lookbook"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className={`relative w-full h-[100svh] supports-[height:100dvh]:h-[100dvh] md:h-[88vh] md:min-h-[700px] md:max-h-[920px] bg-[#ebe7e1] overflow-hidden touch-pan-y select-none flex flex-col justify-between pt-14 pb-4 sm:pt-16 sm:pb-5 md:py-12 px-5 sm:px-8 lg:px-10 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      <div className="max-w-[1440px] w-full mx-auto flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 md:items-center gap-2 md:gap-4 relative">
        {/* Left Editorial Column (Locked vertical structure eliminates giant desktop void & prevents reflow) */}
        <div className="md:col-span-4 z-30 flex flex-col justify-between md:h-[78vh] shrink-0 pointer-events-none">
          <div>
            <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#8b867f] mb-1 md:mb-3">
              Try it on
            </p>
            <h2 className="font-serif text-[clamp(1.85rem,4.3vw,3.85rem)] leading-[0.94] tracking-[-0.02em] text-[#171614]">
              <span className="block">One man,</span>
              <span className="block italic text-[#5c5852]">eight pieces.</span>
            </h2>
            <p className="text-[11.5px] md:text-[13px] leading-[1.55] text-[#5c5852] mt-1.5 md:mt-4 max-w-[310px]">
              Swipe left or right across him to change looks. Same trousers, same
              trainers; only the top layer changes.
            </p>
          </div>

          {/* Desktop Middle Fabric & Silhouette Note (Bridges desktop vertical column evenly without height variance) */}
          <div className="hidden md:block py-5 border-y border-[#171614]/10 max-w-[310px] h-[126px]">
            <p className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-[#8b867f] mb-1.5">
              {current.fabricShort} · {current.madeIn}
            </p>
            <p className="text-[12px] leading-[1.58] text-[#4b4843] line-clamp-3">
              {current.description}
            </p>
          </div>

          {/* Bottom-Left Active Piece Readout (Desktop) */}
          <div className="hidden md:block pointer-events-auto min-h-[128px]">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#6e6a64] tabular-nums mb-2">
              {current.indexLabel}
            </p>
            <h3 className="font-serif text-[2.25rem] leading-[0.98] text-[#171614]">
              <span className="block truncate">{current.title}</span>
              <span className="block italic text-[#5c5852] truncate">
                {current.colorway}
              </span>
            </h3>
            <div className="mt-4 flex items-center gap-4">
              <span className="font-mono text-[13px] tabular-nums text-[#171614]">
                ${current.price}
              </span>
              <button
                type="button"
                onClick={() => onSelectGarment(current)}
                className="px-4.5 py-1.5 rounded-full bg-[#171614] hover:bg-[#2a2826] text-[#ebe7e1] text-[11px] font-medium transition-colors cursor-pointer"
              >
                View piece
              </button>
            </div>
          </div>
        </div>

        {/* Visual Stage: Full-height Balanced Models Across Mobile & Desktop */}
        <div
          ref={stageRef}
          className="flex-1 min-h-0 -mx-5 sm:-mx-8 md:mx-0 md:col-span-8 relative md:h-[80vh] flex items-center justify-center z-10 overflow-visible pointer-events-none"
        >
          {COLLECTION.map((item, i) => (
            <div
              key={item.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="absolute bottom-1 md:bottom-0 h-[88%] sm:h-[90%] md:h-[96%] aspect-[3/4] max-w-[84vw] will-change-transform origin-bottom"
            >
              <div className="relative w-full h-full">
                <Image
                  src={item.lookbookImage}
                  alt={`Model wearing ${item.title} ${item.colorway}`}
                  fill
                  sizes="(max-width: 768px) 78vw, 520px"
                  loading="eager"
                  preload={i === 0}
                  draggable={false}
                  className="object-contain object-bottom drop-shadow-[0_14px_24px_rgba(23,22,20,0.10)]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Bottom Active Piece Bar (Fixed height + single-line truncate stops layout shift completely) */}
      <div className="md:hidden pt-2.5 pb-0.5 h-[68px] border-t border-[#171614]/10 flex items-end justify-between gap-3 shrink-0 z-20 bg-[#ebe7e1]">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6e6a64] tabular-nums">
            {current.indexLabel} · SWIPE L / R
          </p>
          <p className="font-serif text-[clamp(1.28rem,5vw,1.5rem)] leading-tight text-[#171614] truncate">
            {current.title}{" "}
            <span className="italic text-[#5c5852]">{current.colorway}</span>
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 pb-0.5">
          <span className="font-mono text-[11.5px] tabular-nums text-[#171614]">
            ${current.price}
          </span>
          <button
            type="button"
            onClick={() => onSelectGarment(current)}
            className="px-3.5 py-1.5 rounded-full bg-[#171614] text-[#ebe7e1] text-[11px] font-medium cursor-pointer"
          >
            View piece
          </button>
        </div>
      </div>
    </section>
  );
}
