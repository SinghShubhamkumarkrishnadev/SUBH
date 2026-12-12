"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { COLLECTION, type Garment } from "@/data/collection";
import { getGsap } from "@/lib/gsap";

interface WholeRailGalleryProps {
  onSelectGarment: (garment: Garment) => void;
}

export function WholeRailGallery({ onSelectGarment }: WholeRailGalleryProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "subscribed">("idle");
  const sectionRef = useRef<HTMLElement | null>(null);
  const lastX = useRef<number>(0);
  const lastBrushedIdx = useRef<number | null>(null);
  const swingRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ambientRefs = useRef<(HTMLDivElement | null)[]>([]);

  const impulseHanger = useCallback((index: number, angle: number) => {
    const el = swingRefs.current[index];
    if (!el) return;
    const { gsap } = getGsap();
    gsap.killTweensOf(el);
    gsap.to(el, {
      rotation: angle,
      y: -1.5,
      duration: 0.22,
      ease: "power2.out",
      onComplete: () => {
        gsap.to(el, {
          rotation: 0,
          y: 0,
          duration: 1.65,
          ease: "elastic.out(1.15, 0.26)",
        });
      },
    });
  }, []);

  // Trigger a rack-wide hanger shake when entering the section + gentle idle sway
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const { gsap, ScrollTrigger } = getGsap();

    const triggerRailShake = (direction: 1 | -1) => {
      const order =
        direction === 1
          ? COLLECTION.map((_, idx) => idx)
          : COLLECTION.map((_, idx) => idx).reverse();

      order.forEach((idx, step) => {
        const el = swingRefs.current[idx];
        if (!el) return;
        const peakAngle = direction * (6.2 + (idx % 3) * 1.1);
        gsap.killTweensOf(el);
        gsap
          .timeline({ delay: step * 0.055 })
          .to(el, {
            rotation: peakAngle,
            y: -2,
            duration: 0.2,
            ease: "power2.out",
          })
          .to(el, {
            rotation: -peakAngle * 0.48,
            y: 0.5,
            duration: 0.22,
            ease: "sine.inOut",
          })
          .to(el, {
            rotation: 0,
            y: 0,
            duration: 1.55,
            ease: "elastic.out(1.15, 0.26)",
          });
      });
    };

    const ctx = gsap.context(() => {
      // Subtle ambient cloth motion while section is active
      ambientRefs.current.forEach((el, idx) => {
        if (!el) return;
        const drift = idx % 2 === 0 ? 1.15 : -1.05;
        gsap.fromTo(
          el,
          { rotation: -drift * 0.6 },
          {
            rotation: drift,
            duration: 2.2 + (idx % 4) * 0.45,
            delay: idx * 0.18,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }
        );
      });

      ScrollTrigger.create({
        trigger: section,
        start: "top 82%",
        onEnter: () => triggerRailShake(1),
        onEnterBack: () => triggerRailShake(-1),
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const handleBrushPast = (
    e: React.MouseEvent<HTMLButtonElement>,
    idx: number
  ) => {
    setHoveredIdx(idx);
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    // Clamp velocity into natural physical swing (-8.5deg .. +8.5deg)
    const rawImpulse = dx === 0 ? 5.5 : dx * 0.55;
    const swayAngle = Math.max(
      -8.5,
      Math.min(
        8.5,
        Math.abs(rawImpulse) < 2.2 ? (dx >= 0 ? 4.5 : -4.5) : rawImpulse
      )
    );

    impulseHanger(idx, swayAngle);
    // Sympathetic ripple to neighboring hangers
    if (idx > 0) impulseHanger(idx - 1, swayAngle * 0.42);
    if (idx < COLLECTION.length - 1) impulseHanger(idx + 1, swayAngle * 0.42);
  };

  // Support finger-brushing across the stacked mobile rail
  const handleTouchBrush = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    const dx = lastX.current === 0 ? 4.5 : touch.clientX - lastX.current;
    lastX.current = touch.clientX;

    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    const btn = target?.closest<HTMLElement>("[data-rail-idx]");
    if (!btn) return;
    const idx = Number(btn.dataset.railIdx);
    if (Number.isNaN(idx) || idx === lastBrushedIdx.current) return;

    lastBrushedIdx.current = idx;
    const swayAngle = Math.max(
      -8.5,
      Math.min(8.5, dx >= 0 ? Math.max(5, dx * 0.6) : Math.min(-5, dx * 0.6))
    );
    impulseHanger(idx, swayAngle);
    if (idx > 0) impulseHanger(idx - 1, swayAngle * 0.4);
    if (idx < COLLECTION.length - 1) impulseHanger(idx + 1, swayAngle * 0.4);
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@") || !trimmed.includes(".")) {
      setStatus("error");
      return;
    }
    setStatus("subscribed");
    setEmail("");
  };

  return (
    <section
      ref={sectionRef}
      id="whole-rail"
      className="relative w-full bg-[#ebe7e1] pt-16 sm:pt-20 pb-16 sm:pb-20 scroll-mt-14 overflow-hidden"
    >
      {/* Top Subheader */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-6">
        <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#6e6a64]">
          That&apos;s the whole rail — 08 pieces
        </p>
        <p className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-[#8b867f]">
          Brush past them · Tap one to open it
        </p>
      </div>

      {/* Full-Width Horizontal Rail + 8 Hanging Pieces */}
      <div className="relative w-full">
        {/* Rail + Garments Wrapper (no extra height below so 9.0435% aligns dead-center on every hook!) */}
        <div className="relative w-full">
          {/* Continuous Straight Brushed Steel Bar aligned to exact 9.0435% hook saddle on both mobile & desktop */}
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 h-[2.5px] md:h-[3px] -translate-y-1/2 z-0 pointer-events-none"
            style={{
              top: "9.0435%",
              background:
                "linear-gradient(180deg, #4b4742 0%, #1c1a18 50%, #11100f 100%)",
              boxShadow: "0 2px 5px rgba(23,22,20,0.16)",
            }}
          />

          {/* 8 Garments Row: tightly stacked overlapping rack on mobile, spacious 8-column rack on desktop */}
          <div
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) lastX.current = t.clientX;
              lastBrushedIdx.current = null;
            }}
            onTouchMove={handleTouchBrush}
            className="w-[94%] max-w-[400px] md:w-full md:max-w-[1520px] mx-auto px-0 md:px-6 lg:px-8 flex md:grid md:grid-cols-8 items-start relative z-10"
          >
            {COLLECTION.map((item, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <div
                  key={item.id}
                  style={{ zIndex: idx + 1 }}
                  className={`relative shrink-0 w-[34%] md:w-full ${
                    idx > 0 ? "-ml-[24.57%] md:ml-0" : ""
                  } flex flex-col items-center`}
                >
                  <button
                    type="button"
                    data-rail-idx={idx}
                    onMouseEnter={(e) => handleBrushPast(e, idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => onSelectGarment(item)}
                    aria-label={`Open ${item.title} ${item.colorway}`}
                    className="w-full cursor-pointer focus:outline-none"
                  >
                    <div
                      ref={(el) => {
                        ambientRefs.current[idx] = el;
                      }}
                      style={{ transformOrigin: "50% 9.0435%" }}
                      className="relative w-full will-change-transform"
                    >
                      <div
                        ref={(el) => {
                          swingRefs.current[idx] = el;
                        }}
                        style={{ transformOrigin: "50% 9.0435%" }}
                        className="relative w-full aspect-[900/1150] will-change-transform"
                      >
                        <Image
                          src={item.frontImage}
                          alt={`${item.title} ${item.colorway}`}
                          fill
                          sizes="(max-width: 768px) 136px, 12.5vw"
                          className={`object-contain garment-shadow-soft transition-transform duration-300 ${
                            isHovered ? "scale-[1.03]" : "scale-100"
                          }`}
                        />
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hover Label Row Below Rail */}
        <div className="hidden md:grid grid-cols-8 max-w-[1520px] mx-auto px-3 sm:px-6 lg:px-8 mt-2 min-h-[38px]">
          {COLLECTION.map((item, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={item.id}
                className={`text-center transition-all duration-300 pointer-events-none ${
                  isHovered
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 -translate-y-1"
                }`}
              >
                <span className="block font-serif text-sm text-[#171614] leading-tight">
                  {item.title}
                </span>
                <span className="block font-mono text-[9.5px] text-[#6e6a64] tabular-nums">
                  ${item.price}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Newsletter Sign-Up ("Hear when the rail changes.") */}
      <div
        id="newsletter"
        className="mt-8 sm:mt-10 px-5 max-w-[660px] mx-auto text-center"
      >
        <h2 className="font-serif text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.02] tracking-[-0.02em] text-[#171614]">
          Hear when the <span className="italic text-[#5c5852]">rail changes.</span>
        </h2>

        <p className="text-[12.5px] sm:text-[13px] leading-[1.6] text-[#5c5852] mt-3 max-w-[470px] mx-auto">
          One letter a season. New pieces, the workshops behind them, nothing else.
        </p>

        {status === "subscribed" ? (
          <div className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#171614] text-[#ebe7e1] text-xs">
            <Check className="w-3.5 h-3.5" />
            <span>You&apos;re on the studio letter for Autumn 26.</span>
          </div>
        ) : (
          <form
            onSubmit={handleNewsletter}
            noValidate
            className="mt-6 flex items-center bg-[#f4f1ec] border border-[#171614]/10 rounded-full p-1 max-w-[440px] mx-auto shadow-[0_2px_12px_rgba(23,22,20,0.04)] focus-within:border-[#171614]/35 transition-colors"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              placeholder="Your email"
              aria-label="Email address"
              className="flex-1 min-w-0 bg-transparent px-4 py-2 text-[12px] text-[#171614] placeholder:text-[#8b867f] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#171614] hover:bg-[#2a2826] text-[#ebe7e1] text-[11px] font-medium shrink-0 transition-colors cursor-pointer"
            >
              <span>Sign up</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </form>
        )}

        {status === "error" && (
          <p className="text-[11px] text-[#8f422b] mt-2">
            Please enter a valid email address.
          </p>
        )}
      </div>
    </section>
  );
}
