"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { COLLECTION, type Garment } from "@/data/collection";
import { getGsap } from "@/lib/gsap";

interface PerspectiveRailProps {
  onSelectGarment: (garment: Garment) => void;
}

export function PerspectiveRail({ onSelectGarment }: PerspectiveRailProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const infoRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);

  const activeGarment = COLLECTION[activeIndex];

  const goTo = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(COLLECTION.length - 1, nextIdx));
    setActiveIndex(clamped);
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : COLLECTION.length - 1));
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev < COLLECTION.length - 1 ? prev + 1 : 0));
  }, []);

  // Animate right-side editorial metadata subtly on garment change
  useEffect(() => {
    if (!infoRef.current) return;
    const { gsap } = getGsap();
    gsap.fromTo(
      infoRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", clearProps: "transform" }
    );
  }, [activeIndex]);

  // Keyboard arrow navigation when hero is visible
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev]);

  const progressPct = (activeIndex / (COLLECTION.length - 1)) * 100;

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

      {/* Main Split Stage: Angled Perspective Rack + Editorial Info */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-6 my-auto">
        {/* Left/Center: Perspective Clothing Rack */}
        <div
          ref={stageRef}
          onWheel={(e) => {
            // Horizontal trackpad/wheel gesture flips rail without trapping vertical page scroll
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 22) {
              e.preventDefault();
              const now = Date.now();
              if (now - wheelLockRef.current < 320) return;
              wheelLockRef.current = now;
              if (e.deltaX > 0) handleNext();
              else handlePrev();
            }
          }}
          onPointerDown={(e) => {
            touchStartX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.clientX - touchStartX.current;
            if (Math.abs(dx) > 45) {
              if (dx < 0) handleNext();
              else handlePrev();
            }
            touchStartX.current = null;
          }}
          className="lg:col-span-7 relative h-[430px] sm:h-[520px] lg:h-[620px] w-full flex items-center justify-center"
        >
          {/* Sloped Steel Perspective Rail Line (slopes gently down-right from upper-left) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[8%] sm:left-[12%] right-[14%] sm:right-[18%] top-[18%] sm:top-[16%] h-[2.5px] origin-left z-10"
            style={{
              transform: "rotate(7.2deg)",
              background:
                "linear-gradient(90deg, #171614 0%, #171614 78%, rgba(23,22,20,0.35) 95%, transparent 100%)",
            }}
          />

          {/* 8 Hanging Garments Positioned Along the Perspective Slope */}
          <div className="relative w-full h-full">
            {COLLECTION.map((item, i) => {
              const offset = i - activeIndex;
              const isPassed = offset < 0;
              const isActive = offset === 0;
              const visibleInStack = offset >= 0 && offset <= 6;

              // Follow exact +7.2deg rail slope: tan(7.2deg) ≈ 0.126
              // Active item sits at left 27% on desktop (36% on mobile); stacked items step right along rail
              const xStep = offset * 52;
              const yStep = offset * 6.5;
              const scale = isPassed
                ? 1.06
                : Math.pow(0.845, Math.max(0, offset));
              const tx = isPassed ? offset * 240 - 180 : xStep;
              const ty = isPassed ? offset * 10 - 12 : yStep;
              const opacity = isPassed
                ? 0
                : visibleInStack
                ? Math.max(0.28, 1 - offset * 0.08)
                : 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (isActive) {
                      onSelectGarment(item);
                    } else if (offset > 0) {
                      goTo(i);
                    }
                  }}
                  aria-label={
                    isActive
                      ? `Inspect ${item.title} ${item.colorway}`
                      : `Bring ${item.title} ${item.colorway} to front`
                  }
                  style={{
                    zIndex: 30 - Math.abs(offset),
                    opacity,
                    transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
                    transformOrigin: "50% 7.4%",
                    pointerEvents: isActive || (offset > 0 && offset <= 5) ? "auto" : "none",
                  }}
                  className={`absolute top-[11.5%] sm:top-[9.5%] left-[13%] sm:left-[18%] lg:left-[15%] w-[260px] sm:w-[320px] lg:w-[375px] aspect-[900/1150] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus:outline-none group ${
                    isActive ? "hover:-translate-y-1" : "hover:brightness-95"
                  }`}
                >
                  <Image
                    src={item.frontImage}
                    alt={`${item.title} ${item.colorway}`}
                    fill
                    sizes="(max-width: 640px) 260px, (max-width: 1024px) 320px, 375px"
                    preload={i < 3}
                    className="object-contain garment-shadow"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Editorial Garment Metadata */}
        <div className="lg:col-span-5 lg:pl-8 xl:pl-12 max-w-[440px] mx-auto lg:mx-0 w-full z-20">
          <div ref={infoRef}>
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#6e6a64] tabular-nums mb-3">
              {activeGarment.indexLabel}
            </p>

            <h1 className="font-serif text-[clamp(2.5rem,4.5vw,3.85rem)] leading-[0.94] tracking-[-0.02em] text-[#171614]">
              <span className="block">{activeGarment.title}</span>
              <span className="block italic text-[#5c5852]">
                {activeGarment.colorway}
              </span>
            </h1>

            <div className="w-6 h-px bg-[#171614]/25 my-5" />

            <p className="text-[12.5px] sm:text-[13px] leading-[1.6] text-[#4b4843] max-w-[340px]">
              {activeGarment.description}
            </p>

            {/* Spec Grid */}
            <dl className="mt-6 space-y-2 text-[11px] max-w-[330px]">
              <div className="grid grid-cols-[92px_1fr] items-baseline gap-3">
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8b867f]">
                  Material
                </dt>
                <dd className="text-[#171614]">{activeGarment.material}</dd>
              </div>
              <div className="grid grid-cols-[92px_1fr] items-baseline gap-3">
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8b867f]">
                  Fit
                </dt>
                <dd className="text-[#171614]">{activeGarment.fit}</dd>
              </div>
              <div className="grid grid-cols-[92px_1fr] items-baseline gap-3">
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8b867f]">
                  Size
                </dt>
                <dd className="text-[#171614] font-mono text-[10.5px] tracking-[0.06em]">
                  {activeGarment.sizes.join(" / ")}
                </dd>
              </div>
            </dl>

            {/* Price & View Details Trigger */}
            <div className="mt-6 flex items-center gap-6">
              <span className="font-mono text-[13px] tabular-nums text-[#171614]">
                ${activeGarment.price}
              </span>
              <button
                type="button"
                onClick={() => onSelectGarment(activeGarment)}
                className="inline-flex items-center gap-1 text-[11.5px] text-[#171614] pb-0.5 border-b border-[#171614]/45 hover:border-[#171614] transition-colors cursor-pointer"
              >
                <span>View details</span>
                <ArrowUpRight className="w-3 h-3" />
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
