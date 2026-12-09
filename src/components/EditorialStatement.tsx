"use client";

import React, { useEffect, useId, useRef } from "react";
import Image from "next/image";
import { getGsap } from "@/lib/gsap";

export function EditorialStatement() {
  const maskId = useId();
  const sectionRef = useRef<HTMLElement | null>(null);
  const topCopyRef = useRef<HTMLParagraphElement | null>(null);
  const bottomCopyRef = useRef<HTMLParagraphElement | null>(null);
  const maskGroupRef = useRef<SVGGElement | null>(null);
  const maskOverlayRef = useRef<HTMLDivElement | null>(null);
  const workshopImgRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.4,
        },
      });

      // Stage 1 (0.0 -> 0.25): "Cut once." and "Worn for years." gently part and fade
      if (topCopyRef.current) {
        tl.to(
          topCopyRef.current,
          { y: -36, opacity: 0, duration: 0.28, ease: "power2.in" },
          0
        );
      }
      if (bottomCopyRef.current) {
        tl.to(
          bottomCopyRef.current,
          { y: 36, opacity: 0, duration: 0.28, ease: "power2.in" },
          0
        );
      }

      // Stage 2 (0.04 -> 0.76): Zoom cleanly into the "SUBH" letter cutout revealing full-screen photo
      if (maskGroupRef.current) {
        tl.fromTo(
          maskGroupRef.current,
          { scale: 1 },
          {
            scale: 28,
            duration: 0.72,
            ease: "power2.in",
          },
          0.04
        );
      }

      // Fade cream mask completely by end of zoom so ultra-wide screens are 100% clear
      if (maskOverlayRef.current) {
        tl.fromTo(
          maskOverlayRef.current,
          { opacity: 1 },
          { opacity: 0, duration: 0.22, ease: "none" },
          0.56
        );
      }

      // Stage 3: Subtle depth settle on the hidden workshop photograph behind the letters
      if (workshopImgRef.current) {
        tl.fromTo(
          workshopImgRef.current,
          { scale: 1.12 },
          { scale: 1, duration: 0.95, ease: "power1.out" },
          0
        );
      }

      // Fade in workshop caption once image is full-screen
      if (captionRef.current) {
        tl.fromTo(
          captionRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" },
          0.74
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="studio"
      ref={sectionRef}
      className="relative w-full h-[250vh] bg-[#ebe7e1]"
    >
      {/* Sticky full-screen stage: starts as "Cut once. SUBH Worn for years.", zooms through SUBH to full photo */}
      <div className="sticky top-0 h-[100svh] supports-[height:100dvh]:h-[100dvh] w-full overflow-hidden flex items-center justify-center bg-[#ddd9d1]">
        {/* Layer 1 (Back): Full-Bleed Sunlit Porto Workshop Photo hidden behind the SUBH mask */}
        <div ref={workshopImgRef} className="absolute inset-0 w-full h-full">
          <Image
            src="/images/editorial/workshop.jpg"
            alt="SUBH Studio tailoring workshop in Porto with pattern table, shears, and corduroy chore jacket"
            fill
            sizes="100vw"
            preload
            className="object-cover object-center"
          />
        </div>

        {/* Layer 2 (Middle): Cream #ebe7e1 Overlay with expanding SVG vector knockout of "SUBH" */}
        <div
          ref={maskOverlayRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        >
          <svg className="w-full h-full block">
            <defs>
              <mask id={maskId}>
                <rect x="0" y="0" width="100%" height="100%" fill="white" />
                <g
                  ref={maskGroupRef}
                  style={{
                    transformBox: "fill-box",
                    transformOrigin: "54% 50%",
                  }}
                >
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="black"
                    style={{
                      fontFamily:
                        "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
                      fontWeight: 700,
                      fontSize: "clamp(5.2rem, 22vw, 18.5rem)",
                      letterSpacing: "0.04em",
                    }}
                  >
                    SUBH
                  </text>
                </g>
              </mask>
            </defs>
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="#ebe7e1"
              mask={`url(#${maskId})`}
            />
          </svg>
        </div>

        {/* Layer 3 (Front): "Cut once." and "Worn for years." pinned strictly above & below dead-centered SUBH cutout */}
        <div className="relative z-20 inline-flex items-center justify-center px-5 text-center pointer-events-none select-none">
          <p
            ref={topCopyRef}
            className="absolute bottom-full mb-3 sm:mb-4 whitespace-nowrap font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-tight text-[#171614]"
          >
            Cut once.
          </p>

          {/* Invisible dead-centered sizing reference matching the SVG "SUBH" wordmark */}
          <div
            aria-label="SUBH"
            className="font-sans font-bold uppercase tracking-[0.04em] leading-[0.86] text-[clamp(5.2rem,22vw,18.5rem)] opacity-0"
          >
            SUBH
          </div>

          <p
            ref={bottomCopyRef}
            className="absolute top-full mt-4 sm:mt-5 whitespace-nowrap font-serif italic text-[clamp(1.75rem,3vw,2.6rem)] leading-tight text-[#5c5852]"
          >
            Worn for years.
          </p>
        </div>

        {/* Subtle bottom-left workshop caption shown once photo reaches full screen */}
        <div
          ref={captionRef}
          className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10 bg-gradient-to-t from-[#13110f]/45 via-transparent to-transparent z-30 pointer-events-none opacity-0"
        >
          <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#ebe7e1]/90">
            SUBH Studio · Pattern Table &amp; Autumn 26 Rail
          </p>
        </div>
      </div>
    </section>
  );
}
