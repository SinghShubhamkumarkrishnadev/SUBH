"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { getGsap } from "@/lib/gsap";

export function EditorialStatement() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const workshopImgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      if (wordmarkRef.current) {
        gsap.fromTo(
          wordmarkRef.current,
          { scale: 0.94, backgroundPosition: "50% 35%" },
          {
            scale: 1.03,
            backgroundPosition: "50% 62%",
            ease: "none",
            scrollTrigger: {
              trigger: wordmarkRef.current,
              start: "top 85%",
              end: "bottom 20%",
              scrub: true,
            },
          }
        );
      }

      if (workshopImgRef.current) {
        gsap.fromTo(
          workshopImgRef.current,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.02,
            ease: "none",
            scrollTrigger: {
              trigger: workshopImgRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="studio"
      ref={sectionRef}
      className="relative w-full bg-[#ebe7e1] overflow-hidden"
    >
      {/* Part 1: "Cut once. SUBH Worn for years." */}
      <div className="min-h-[78svh] sm:min-h-[92svh] flex flex-col items-center justify-center px-5 py-24 sm:py-32 text-center">
        <p className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-tight text-[#171614] mb-3 sm:mb-4">
          Cut once.
        </p>

        {/* Giant Image-Masked SUBH Wordmark */}
        <div
          ref={wordmarkRef}
          aria-label="SUBH"
          className="font-sans font-bold uppercase tracking-[0.04em] leading-[0.86] select-none text-[clamp(5.2rem,22vw,18.5rem)] bg-cover bg-center bg-clip-text text-transparent"
          style={{
            backgroundImage: "url('/images/editorial/workshop.jpg')",
          }}
        >
          SUBH
        </div>

        <p className="font-serif italic text-[clamp(1.75rem,3vw,2.6rem)] leading-tight text-[#5c5852] mt-4 sm:mt-5">
          Worn for years.
        </p>
      </div>

      {/* Part 2: Full-Bleed Sunlit Porto Workshop Banner */}
      <div className="relative w-full h-[64svh] sm:h-[86svh] overflow-hidden bg-[#ddd9d1]">
        <div ref={workshopImgRef} className="absolute inset-0 w-full h-full">
          <Image
            src="/images/editorial/workshop.jpg"
            alt="SUBH Studio tailoring workshop in Porto with pattern table, shears, and corduroy chore jacket"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        {/* Subtle bottom-left editorial workshop tag */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10 bg-gradient-to-t from-[#13110f]/40 via-transparent to-transparent">
          <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#ebe7e1]/90">
            The Studio · Porto · Pattern Table &amp; Autumn Rail
          </p>
        </div>
      </div>
    </section>
  );
}
