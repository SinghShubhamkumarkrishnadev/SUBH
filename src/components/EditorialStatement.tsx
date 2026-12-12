"use client";

import React, { useEffect, useId, useRef } from "react";
import { getImageProps } from "next/image";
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

  const commonImageProps = {
    alt: "SUBH Studio tailoring workshop in Porto with pattern table, shears, and corduroy chore jacket",
    sizes: "100vw",
    unoptimized: true,
  };

  const { props: desktopImgProps } = getImageProps({
    ...commonImageProps,
    width: 1344,
    height: 756,
    src: "/images/editorial/workshop-desktop.jpg",
  });

  const { props: mobileImgProps } = getImageProps({
    ...commonImageProps,
    width: 756,
    height: 1344,
    src: "/images/editorial/workshop-mobile.jpg",
  });

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const maskGroup = maskGroupRef.current;
    if (!section || !stage || !maskGroup) return;

    const { gsap } = getGsap();

    let anchorX = stage.clientWidth * 0.52;
    let anchorY = stage.clientHeight * 0.5;

    const measureAnchor = () => {
      const stageRect = stage.getBoundingClientRect();
      if (bLetterRef.current) {
        const bRect = bLetterRef.current.getBoundingClientRect();
        // Land dead-center on the solid vertical left stem of the letter "B"
        anchorX = bRect.left - stageRect.left + bRect.width * 0.14;
        anchorY = bRect.top - stageRect.top + bRect.height * 0.5;
      } else {
        anchorX = stageRect.width * 0.52;
        anchorY = stageRect.height * 0.5;
      }
    };

    measureAnchor();

    const applyProgress = (p: number) => {
      // Stage 1 (0.00 -> 0.28): "Cut once." and "Worn for years." gently part and fade
      const textFadeRaw = Math.min(1, p / 0.28);
      const textFadeEase = textFadeRaw * textFadeRaw * (3 - 2 * textFadeRaw);
      if (topCopyRef.current) {
        topCopyRef.current.style.opacity = String(1 - textFadeEase);
        topCopyRef.current.style.transform = `translate3d(0, ${(-38 * textFadeEase).toFixed(2)}px, 0)`;
      }
      if (bottomCopyRef.current) {
        bottomCopyRef.current.style.opacity = String(1 - textFadeEase);
        bottomCopyRef.current.style.transform = `translate3d(0, ${(38 * textFadeEase).toFixed(2)}px, 0)`;
      }

      // Stage 2 (0.02 -> 0.74): Smooth exponential zoom into the vertical spine of "B" in SUBH
      const zoomRaw = Math.max(0, Math.min(1, (p - 0.02) / 0.72));
      const easedZoom = zoomRaw * zoomRaw * (3 - 2 * zoomRaw);
      const scale = Math.pow(40, easedZoom);
      maskGroup.setAttribute(
        "transform",
        `translate(${anchorX.toFixed(2)}, ${anchorY.toFixed(2)}) scale(${scale.toFixed(4)}) translate(${(-anchorX).toFixed(2)}, ${(-anchorY).toFixed(2)})`
      );

      // Quintic dissolve (0.32 -> 0.58) melts B's inner counters seamlessly into fullscreen
      if (maskOverlayRef.current) {
        const t = p <= 0.32 ? 0 : p >= 0.58 ? 1 : (p - 0.32) / 0.26;
        const quintic = t * t * t * (t * (t * 6 - 15) + 10);
        maskOverlayRef.current.style.opacity = String(1 - quintic);
      }

      // Gentle backdrop depth settle (1.10 -> 1.00)
      if (workshopImgRef.current) {
        const imgT = Math.min(1, p / 0.92);
        const imgScale = 1.1 - 0.1 * (imgT * (2 - imgT));
        workshopImgRef.current.style.transform = `scale(${imgScale.toFixed(4)})`;
      }

      // Fade in studio caption cleanly once image reaches full screen (0.72 -> 0.88)
      if (captionRef.current) {
        const capAlpha = p < 0.72 ? 0 : Math.min(1, (p - 0.72) / 0.16);
        captionRef.current.style.opacity = String(capAlpha);
        captionRef.current.style.transform = `translate3d(0, ${((1 - capAlpha) * 12).toFixed(2)}px, 0)`;
      }
    };

    applyProgress(0);

    const scrollProxy = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.to(scrollProxy, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          onRefresh: () => {
            measureAnchor();
            applyProgress(scrollProxy.p);
          },
        },
        onUpdate: () => {
          applyProgress(scrollProxy.p);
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
        {/* Layer 1 (Back): Responsive Art-Directed Porto Workshop Photo (16:9 Desktop / 9:16 Mobile) */}
        <div
          ref={workshopImgRef}
          className="absolute inset-0 w-full h-full will-change-transform"
        >
          <picture className="block w-full h-full">
            <source
              media="(min-width: 768px)"
              srcSet={desktopImgProps.srcSet ?? desktopImgProps.src}
            />
            <source
              media="(max-width: 767px)"
              srcSet={mobileImgProps.srcSet ?? mobileImgProps.src}
            />
            <img
              {...mobileImgProps}
              alt={commonImageProps.alt}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center"
            />
          </picture>
        </div>

        {/* Layer 2 (Middle): Cream #ebe7e1 Overlay with expanding SVG vector knockout of "SUBH" */}
        <div
          ref={maskOverlayRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none z-10 will-change-opacity"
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
