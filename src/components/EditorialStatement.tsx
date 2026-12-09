"use client";

import React, { useEffect, useId, useRef } from "react";
import Image from "next/image";
import { getGsap } from "@/lib/gsap";

export function EditorialStatement() {
  const maskId = useId();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bLetterRef = useRef<HTMLSpanElement | null>(null);
  const topCopyRef = useRef<HTMLParagraphElement | null>(null);
  const bottomCopyRef = useRef<HTMLParagraphElement | null>(null);
  const maskGroupRef = useRef<SVGGElement | null>(null);
  const maskOverlayRef = useRef<HTMLDivElement | null>(null);
  const workshopImgRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const maskGroup = maskGroupRef.current;
    if (!section || !stage || !maskGroup) return;

    const { gsap, ScrollTrigger } = getGsap();

    let anchorX = stage.clientWidth * 0.52;
    let anchorY = stage.clientHeight * 0.5;

    const measureAnchor = () => {
      const stageRect = stage.getBoundingClientRect();
      anchorY = stageRect.height * 0.5;
      if (bLetterRef.current) {
        const bRect = bLetterRef.current.getBoundingClientRect();
        // Land dead-center on the solid vertical left stem of the letter "B"
        anchorX = bRect.left - stageRect.left + bRect.width * 0.14;
        anchorY = bRect.top - stageRect.top + bRect.height * 0.5;
      } else {
        anchorX = stageRect.width * 0.52;
      }
    };

    measureAnchor();

    const applyProgress = (p: number) => {
      // Stage 1 (0.00 -> 0.28): "Cut once." and "Worn for years." drift apart and fade out
      const textFadeP = Math.min(1, p / 0.28);
      if (topCopyRef.current) {
        topCopyRef.current.style.opacity = String(1 - textFadeP);
        topCopyRef.current.style.transform = `translate3d(0, ${-36 * textFadeP}px, 0)`;
      }
      if (bottomCopyRef.current) {
        bottomCopyRef.current.style.opacity = String(1 - textFadeP);
        bottomCopyRef.current.style.transform = `translate3d(0, ${36 * textFadeP}px, 0)`;
      }

      // Stage 2 (0.02 -> 0.74): Zoom exponentially into the solid vertical spine of "B" in SUBH
      const zoomRaw = Math.max(0, Math.min(1, (p - 0.02) / 0.72));
      const scale = Math.pow(38, zoomRaw); // 1x -> 38x smooth perceptual zoom
      maskGroup.setAttribute(
        "transform",
        `translate(${anchorX.toFixed(2)}, ${anchorY.toFixed(2)}) scale(${scale.toFixed(4)}) translate(${(-anchorX).toFixed(2)}, ${(-anchorY).toFixed(2)})`
      );

      // Smoothly dissolve cream overlay between 0.40 -> 0.68 so B's bowls melt cleanly into fullscreen
      if (maskOverlayRef.current) {
        const rawFade = p <= 0.4 ? 0 : p >= 0.68 ? 1 : (p - 0.4) / 0.28;
        const smoothFade = rawFade * rawFade * (3 - 2 * rawFade);
        maskOverlayRef.current.style.opacity = String(1 - smoothFade);
      }

      // Subtle settle on the full-screen background workshop image (1.12 -> 1.00)
      if (workshopImgRef.current) {
        const imgScale = 1.12 - 0.12 * Math.min(1, p / 0.9);
        workshopImgRef.current.style.transform = `scale(${imgScale.toFixed(4)})`;
      }

      // Reveal studio caption cleanly once image is full-screen (0.72 -> 0.88)
      if (captionRef.current) {
        const capAlpha = p < 0.72 ? 0 : Math.min(1, (p - 0.72) / 0.16);
        captionRef.current.style.opacity = String(capAlpha);
        captionRef.current.style.transform = `translate3d(0, ${(1 - capAlpha) * 12}px, 0)`;
      }
    };

    applyProgress(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onRefresh: () => {
          measureAnchor();
        },
        onUpdate: (self) => {
          applyProgress(self.progress);
        },
      });
    }, sectionRef);

    window.addEventListener("resize", measureAnchor);
    return () => {
      window.removeEventListener("resize", measureAnchor);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="studio"
      ref={sectionRef}
      className="relative w-full h-[250vh] bg-[#ebe7e1]"
    >
      {/* Sticky full-screen stage: starts as "Cut once. SUBH Worn for years.", zooms through SUBH to full photo */}
      <div
        ref={stageRef}
        className="sticky top-0 h-[100svh] supports-[height:100dvh]:h-[100dvh] w-full overflow-hidden flex items-center justify-center bg-[#ddd9d1]"
      >
        {/* Layer 1 (Back): Full-Bleed Sunlit Porto Workshop Photo hidden behind the SUBH mask */}
        <div
          ref={workshopImgRef}
          className="absolute inset-0 w-full h-full will-change-transform"
        >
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
                <g ref={maskGroupRef}>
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
            className="absolute bottom-full mb-3 sm:mb-4 whitespace-nowrap font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-tight text-[#171614] will-change-transform"
          >
            Cut once.
          </p>

          {/* Invisible dead-centered sizing reference matching the SVG "SUBH" wordmark & exposing "B" rect */}
          <div
            aria-label="SUBH"
            className="font-sans font-bold uppercase tracking-[0.04em] leading-[0.86] text-[clamp(5.2rem,22vw,18.5rem)] opacity-0"
          >
            <span>SU</span>
            <span ref={bLetterRef}>B</span>
            <span>H</span>
          </div>

          <p
            ref={bottomCopyRef}
            className="absolute top-full mt-4 sm:mt-5 whitespace-nowrap font-serif italic text-[clamp(1.75rem,3vw,2.6rem)] leading-tight text-[#5c5852] will-change-transform"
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
