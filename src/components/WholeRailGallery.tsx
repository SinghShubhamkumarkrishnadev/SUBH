"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { COLLECTION, type Garment } from "@/data/collection";
import { getGsap } from "@/lib/gsap";

interface WholeRailGalleryProps {
  onSelectGarment: (garment: Garment) => void;
}

export function WholeRailGallery({ onSelectGarment }: WholeRailGalleryProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "subscribed">("idle");
  const lastX = useRef<number>(0);

  const handleBrushPast = (
    e: React.MouseEvent<HTMLButtonElement>,
    garmentId: string
  ) => {
    setHoveredId(garmentId);
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    const swayAngle = dx >= 0 ? 5.5 : -5.5;

    const { gsap } = getGsap();
    const el = e.currentTarget.querySelector("[data-hanger-swing]");
    if (!el) return;

    gsap.killTweensOf(el);
    gsap.to(el, {
      rotation: swayAngle,
      duration: 0.22,
      ease: "power2.out",
      onComplete: () => {
        gsap.to(el, {
          rotation: 0,
          duration: 1.35,
          ease: "elastic.out(1, 0.32)",
        });
      },
    });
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
      id="whole-rail"
      className="relative w-full bg-[#ebe7e1] pt-16 sm:pt-20 pb-24 sm:pb-32 overflow-hidden"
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
        {/* Continuous Straight Steel Bar */}
        <div
          aria-hidden="true"
          className="absolute top-[11px] sm:top-[14px] left-0 right-0 h-[2px] bg-[#171614] z-10 pointer-events-none"
        />

        {/* 8 Garments Side-by-Side (Scrollable strip on tiny screens, 8-column rail on desktop) */}
        <div className="max-w-[1520px] mx-auto px-3 sm:px-6 lg:px-8 flex md:grid md:grid-cols-8 items-start overflow-x-auto md:overflow-visible no-scrollbar gap-0">
          {COLLECTION.map((item) => {
            const isHovered = hoveredId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={(e) => handleBrushPast(e, item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectGarment(item)}
                aria-label={`Open ${item.title} ${item.colorway}`}
                className="group relative shrink-0 w-[130px] sm:w-[155px] md:w-full flex flex-col items-center cursor-pointer focus:outline-none pb-6"
              >
                <div
                  data-hanger-swing
                  style={{ transformOrigin: "50% 7.4%" }}
                  className="relative w-full aspect-[900/1150] will-change-transform"
                >
                  <Image
                    src={item.frontImage}
                    alt={`${item.title} ${item.colorway}`}
                    fill
                    sizes="(max-width: 768px) 155px, 12.5vw"
                    className={`object-contain garment-shadow-soft transition-transform duration-300 ${
                      isHovered ? "scale-[1.04]" : "scale-100"
                    }`}
                  />
                </div>

                {/* Subtle Micro Label on Hover */}
                <span
                  className={`mt-1 text-center transition-all duration-300 pointer-events-none ${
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
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Newsletter Sign-Up ("Hear when the rail changes.") */}
      <div
        id="newsletter"
        className="mt-16 sm:mt-24 px-5 max-w-[540px] mx-auto text-center"
      >
        <h2 className="font-serif text-[clamp(2.1rem,4.2vw,3.35rem)] leading-[1.02] tracking-[-0.02em] text-[#171614]">
          Hear when the <span className="italic text-[#5c5852]">rail changes.</span>
        </h2>

        <p className="text-[12px] leading-[1.6] text-[#5c5852] mt-3 max-w-[390px] mx-auto">
          One letter a season. New pieces, the workshops behind them, nothing else.
        </p>

        {status === "subscribed" ? (
          <div className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#171614] text-[#ebe7e1] text-xs">
            <Check className="w-3.5 h-3.5" />
            <span>You&apos;re on the studio letter for Autumn 26.</span>
          </div>
        ) : (
          <form
            onSubmit={handleNewsletter}
            noValidate
            className="mt-7 flex items-center bg-[#f4f1ec] border border-[#171614]/10 rounded-full p-1 max-w-[400px] mx-auto shadow-[0_2px_12px_rgba(23,22,20,0.04)] focus-within:border-[#171614]/35 transition-colors"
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
