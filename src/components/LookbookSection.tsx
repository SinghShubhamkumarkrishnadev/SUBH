"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { COLLECTION, type Garment } from "@/data/collection";
import { getGsap } from "@/lib/gsap";

interface LookbookSectionProps {
  onSelectGarment: (garment: Garment) => void;
}

export function LookbookSection({ onSelectGarment }: LookbookSectionProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [ghostProgress, setGhostProgress] = useState(0);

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
          // Sub-step progress for the incoming ghost garment sliding from right onto model
          setGhostProgress(exact - Math.floor(exact));
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const current = COLLECTION[activeIndex];
  const nextPiece = COLLECTION[Math.min(COLLECTION.length - 1, activeIndex + 1)];

  return (
    <section
      id="lookbook"
      ref={wrapperRef}
      className="relative w-full md:h-[420vh] bg-[#ebe7e1]"
    >
      {/* Sticky full-viewport stage on desktop; normal comfortable block on mobile */}
      <div className="md:sticky md:top-0 md:h-[100svh] w-full overflow-hidden flex flex-col justify-between pt-20 pb-8 md:py-16 px-5 sm:px-8 lg:px-10">
        <div className="max-w-[1440px] w-full mx-auto flex-1 grid grid-cols-1 md:grid-cols-12 items-center gap-6 relative">
          {/* Left Editorial Column */}
          <div className="md:col-span-4 z-20 flex flex-col justify-between md:h-[74vh] space-y-6">
            <div>
              <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#8b867f] mb-3">
                Try it on
              </p>
              <h2 className="font-serif text-[clamp(2.3rem,4.1vw,3.5rem)] leading-[0.95] tracking-[-0.02em] text-[#171614]">
                <span className="block">One man,</span>
                <span className="block italic text-[#5c5852]">eight pieces.</span>
              </h2>
              <p className="text-[12px] leading-[1.6] text-[#5c5852] mt-4 max-w-[285px]">
                Scroll, and the next piece comes off the rail and onto him. Same
                trousers, same trainers; only the top layer changes.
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

          {/* Center: Full-Body Model Wearing Active Layer */}
          <div className="md:col-span-5 relative h-[470px] sm:h-[560px] md:h-[78vh] flex items-center justify-center z-10">
            {/* Soft Studio Floor Shadow Ellipse */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[3%] left-1/2 -translate-x-1/2 w-[180px] sm:w-[220px] h-5 rounded-full bg-[#171614]/14 blur-md"
            />

            {COLLECTION.map((item, i) => (
              <div
                key={item.id}
                className={`absolute inset-0 flex items-center justify-center transition-opacity duration-400 ease-out ${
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
                  className="object-contain object-bottom"
                />
              </div>
            ))}
          </div>

          {/* Right: Ghosted Next Garment Gliding From Rail */}
          <div className="hidden md:flex md:col-span-3 relative h-[55vh] items-center justify-center pointer-events-none select-none">
            <div
              ref={ghostRef}
              className="relative w-[240px] lg:w-[280px] aspect-[900/1150] transition-transform duration-300 ease-out"
              style={{
                opacity: activeIndex < COLLECTION.length - 1 ? 0.14 : 0,
                transform: `translate3d(${(1 - ghostProgress) * 28}px, 0, 0) scale(${
                  0.94 + ghostProgress * 0.06
                })`,
              }}
            >
              <Image
                src={nextPiece.frontImage}
                alt=""
                fill
                sizes="280px"
                className="object-contain grayscale-[30%]"
              />
            </div>
          </div>
        </div>

        {/* Mobile Bottom Controls + Active Piece Bar */}
        <div className="md:hidden mt-6 pt-4 border-t border-[#171614]/10 flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6e6a64] tabular-nums">
              {current.indexLabel}
            </p>
            <p className="font-serif text-2xl leading-tight text-[#171614]">
              {current.title}{" "}
              <span className="italic text-[#5c5852]">{current.colorway}</span>
            </p>
            <div className="mt-2 flex items-center gap-3">
              <span className="font-mono text-[11.5px] tabular-nums">
                ${current.price}
              </span>
              <button
                type="button"
                onClick={() => onSelectGarment(current)}
                className="px-3.5 py-1 rounded-full bg-[#171614] text-[#ebe7e1] text-[11px] cursor-pointer"
              >
                View piece
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveIndex((p) => (p > 0 ? p - 1 : COLLECTION.length - 1))
              }
              aria-label="Previous look"
              className="w-8 h-8 rounded-full border border-[#171614]/15 bg-[#e6e2dc] flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((p) => (p < COLLECTION.length - 1 ? p + 1 : 0))
              }
              aria-label="Next look"
              className="w-8 h-8 rounded-full border border-[#171614]/15 bg-[#e6e2dc] flex items-center justify-center cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
