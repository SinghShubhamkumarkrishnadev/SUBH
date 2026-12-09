"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { COLLECTION, type Garment } from "@/data/collection";
import { getGsap } from "@/lib/gsap";

interface LookbookSectionProps {
  onSelectGarment: (garment: Garment) => void;
}

export function LookbookSection({ onSelectGarment }: LookbookSectionProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  // Signed normalized offset (-0.5..+0.5): <0 when scrolling up to prev, >0 when scrolling down to next
  const [scrollOffset, setScrollOffset] = useState(0);

  useEffect(() => {
    if (!wrapperRef.current) return;
    const { gsap, ScrollTrigger } = getGsap();

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.25,
        onUpdate: (self) => {
          const total = COLLECTION.length - 1;
          const exact = self.progress * total;
          const idx = Math.min(total, Math.max(0, Math.round(exact)));
          setActiveIndex(idx);
          setScrollOffset(exact - idx);
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const current = COLLECTION[activeIndex];
  const prevPiece = activeIndex > 0 ? COLLECTION[activeIndex - 1] : null;
  const nextPiece =
    activeIndex < COLLECTION.length - 1 ? COLLECTION[activeIndex + 1] : null;

  const prevApproach = scrollOffset < 0 ? Math.min(1, -scrollOffset * 2) : 0;
  const nextApproach = scrollOffset > 0 ? Math.min(1, scrollOffset * 2) : 0;

  return (
    <section
      id="lookbook"
      ref={wrapperRef}
      className="relative w-full h-[420vh] bg-[#ebe7e1]"
    >
      {/* Sticky full-viewport stage on BOTH mobile and desktop — scroll up & down changes layer */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-between pt-14 pb-5 sm:pt-16 sm:pb-6 md:py-16 px-5 sm:px-8 lg:px-10">
        <div className="max-w-[1440px] w-full mx-auto flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 md:items-center gap-2 md:gap-6 relative">
          {/* Left Editorial Column */}
          <div className="md:col-span-4 z-20 flex flex-col justify-between md:h-[74vh] shrink-0">
            <div>
              <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#8b867f] mb-1.5 md:mb-3">
                Try it on
              </p>
              <h2 className="font-serif text-[clamp(2rem,4.1vw,3.5rem)] leading-[0.95] tracking-[-0.02em] text-[#171614]">
                <span className="block">One man,</span>
                <span className="block italic text-[#5c5852]">eight pieces.</span>
              </h2>
              <p className="text-[11.5px] md:text-[12px] leading-[1.55] text-[#5c5852] mt-2 md:mt-4 max-w-[285px]">
                Scroll up or down, and the neighboring piece glides off the rail
                onto him. Same trousers, same trainers; only the top layer changes.
              </p>
            </div>

            {/* Bottom-Left Active Piece Readout (Desktop) */}
            <div className="hidden md:block">
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#6e6a64] tabular-nums mb-2">
                {current.indexLabel}
              </p>
              <h3 className="font-serif text-[2rem] leading-[0.98] text-[#171614]">
                <span className="block">{current.title}</span>
                <span className="block italic text-[#5c5852]">
                  {current.colorway}
                </span>
              </h3>
              <div className="mt-4 flex items-center gap-4">
                <span className="font-mono text-[12px] tabular-nums text-[#171614]">
                  ${current.price}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectGarment(current)}
                  className="px-4 py-1.5 rounded-full bg-[#171614] hover:bg-[#2a2826] text-[#ebe7e1] text-[11px] font-medium transition-colors cursor-pointer"
                >
                  View piece
                </button>
              </div>
            </div>
          </div>

          {/* Center Stage: Full-Body Transparent Model + Semi-Transparent Lookbook Models on BOTH Ends */}
          <div className="flex-1 min-h-0 w-full md:col-span-5 relative md:h-[78vh] flex items-center justify-center z-10">
            {/* Left End Ghost Model (Previous outfit sliding in when scrolling UP) */}
            {prevPiece && (
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute left-[-8%] sm:left-0 md:left-[-16%] lg:left-[-14%] bottom-0 h-[78%] md:h-[82%] aspect-[3/4] z-0 transition-transform duration-150 ease-out"
                style={{
                  opacity: 0.22 + prevApproach * 0.24,
                  transform: `translate3d(${prevApproach * 22}px, 0, 0) scale(${
                    0.94 + prevApproach * 0.06
                  })`,
                }}
              >
                <Image
                  src={prevPiece.lookbookImage}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 180px, 260px"
                  className="object-contain object-bottom"
                />
              </div>
            )}

            {/* Right End Ghost Model on Mobile (Next outfit sliding in when scrolling DOWN) */}
            {nextPiece && (
              <div
                aria-hidden="true"
                className="md:hidden pointer-events-none select-none absolute right-[-8%] sm:right-0 bottom-0 h-[78%] aspect-[3/4] z-0 transition-transform duration-150 ease-out"
                style={{
                  opacity: 0.22 + nextApproach * 0.24,
                  transform: `translate3d(${-nextApproach * 22}px, 0, 0) scale(${
                    0.94 + nextApproach * 0.06
                  })`,
                }}
              >
                <Image
                  src={nextPiece.lookbookImage}
                  alt=""
                  fill
                  sizes="180px"
                  className="object-contain object-bottom"
                />
              </div>
            )}

            {/* Centered Transparent Model Man Wearing Active Layer */}
            {COLLECTION.map((item, i) => (
              <div
                key={item.id}
                className={`absolute inset-0 flex items-center justify-center transition-opacity duration-350 ease-out z-10 ${
                  i === activeIndex
                    ? "opacity-100 pointer-events-auto"
                    : "opacity-0 pointer-events-none"
                }`}
              >
                <Image
                  src={item.lookbookImage}
                  alt={`Model wearing ${item.title} ${item.colorway}`}
                  fill
                  sizes="(max-width: 768px) 85vw, 42vw"
                  preload={i === 0}
                  className="object-contain object-bottom drop-shadow-[0_14px_24px_rgba(23,22,20,0.10)]"
                />
              </div>
            ))}
          </div>

          {/* Right End Ghost Model on Desktop (Next outfit gliding toward center when scrolling DOWN) */}
          <div className="hidden md:flex md:col-span-3 relative md:h-[78vh] items-end justify-center pointer-events-none select-none">
            {nextPiece && (
              <div
                className="relative h-[82%] aspect-[3/4] transition-transform duration-150 ease-out"
                style={{
                  opacity: 0.22 + nextApproach * 0.24,
                  transform: `translate3d(${(1 - nextApproach) * 28}px, 0, 0) scale(${
                    0.94 + nextApproach * 0.06
                  })`,
                }}
              >
                <Image
                  src={nextPiece.lookbookImage}
                  alt=""
                  fill
                  sizes="280px"
                  className="object-contain object-bottom"
                />
              </div>
            )}
          </div>
        </div>

        {/* Mobile Bottom Active Piece Bar (Scroll-only — no Previous/Next buttons) */}
        <div className="md:hidden pt-3 border-t border-[#171614]/10 flex items-end justify-between gap-3 shrink-0 z-20">
          <div>
            <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6e6a64] tabular-nums">
              {current.indexLabel}
            </p>
            <p className="font-serif text-[1.6rem] leading-tight text-[#171614]">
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
      </div>
    </section>
  );
}
