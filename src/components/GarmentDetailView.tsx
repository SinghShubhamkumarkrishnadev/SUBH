"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { COLLECTION, type Garment, type GarmentSize } from "@/data/collection";
import { useBag } from "@/context/BagContext";
import { Header } from "@/components/Header";
import { getGsap } from "@/lib/gsap";

interface GarmentDetailViewProps {
  garment: Garment | null;
  onClose: () => void;
  onSelectGarment: (garment: Garment) => void;
  onNavigateSection: (sectionId: string) => void;
}

export function GarmentDetailView({
  garment,
  onClose,
  onSelectGarment,
  onNavigateSection,
}: GarmentDetailViewProps) {
  const { addItem } = useBag();
  const [side, setSide] = useState<"front" | "back">("front");
  const [rotationY, setRotationY] = useState(0);
  const [selectedSize, setSelectedSize] = useState<GarmentSize>(() => {
    if (!garment) return "M";
    const available = garment.sizes.filter(
      (s) => !garment.unavailableSizes?.includes(s)
    );
    return available.includes("M") ? "M" : available[0] ?? "M";
  });
  const [addState, setAddState] = useState<"idle" | "adding" | "added">("idle");

  const dragStart = useRef<{ x: number; startRot: number; lastX: number } | null>(null);
  const swayRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Subtle pendulum entrance swing when lifting a garment off the rail
  useEffect(() => {
    if (!garment || !swayRef.current) return;
    const { gsap } = getGsap();
    gsap.fromTo(
      swayRef.current,
      { rotation: -3.2 },
      { rotation: 0, duration: 1.45, ease: "elastic.out(1, 0.35)" }
    );
  }, [garment]);

  // Escape closes detail view
  useEffect(() => {
    if (!garment) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [garment, onClose]);

  const stepGarment = useCallback(
    (delta: number) => {
      if (!garment) return;
      const idx = COLLECTION.findIndex((g) => g.id === garment.id);
      const next = (idx + delta + COLLECTION.length) % COLLECTION.length;
      onSelectGarment(COLLECTION[next]);
    },
    [garment, onSelectGarment]
  );

  const handleToggleSide = (target: "front" | "back") => {
    setSide(target);
    setRotationY(target === "back" ? 180 : 0);
    if (swayRef.current) {
      const { gsap } = getGsap();
      gsap.fromTo(
        swayRef.current,
        { rotation: target === "back" ? 3.5 : -3.5 },
        { rotation: 0, duration: 1.3, ease: "elastic.out(1, 0.35)" }
      );
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStart.current = { x: e.clientX, startRot: rotationY, lastX: e.clientX };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const vx = e.clientX - dragStart.current.lastX;
    dragStart.current.lastX = e.clientX;

    const nextRot = dragStart.current.startRot + dx * 0.7;
    setRotationY(nextRot);
    const norm = ((nextRot % 360) + 360) % 360;
    setSide(norm > 90 && norm < 270 ? "back" : "front");

    if (swayRef.current) {
      const { gsap } = getGsap();
      gsap.to(swayRef.current, {
        rotation: Math.max(-5, Math.min(5, vx * -0.25)),
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  };

  const handlePointerUp = () => {
    if (!dragStart.current) return;
    dragStart.current = null;
    setIsDragging(false);

    if (swayRef.current) {
      const { gsap } = getGsap();
      gsap.to(swayRef.current, {
        rotation: 0,
        duration: 1.3,
        ease: "elastic.out(1, 0.36)",
        overwrite: "auto",
      });
    }

    const norm = ((rotationY % 360) + 360) % 360;
    if (norm > 90 && norm < 270) {
      setSide("back");
      setRotationY(180);
    } else {
      setSide("front");
      setRotationY(0);
    }
  };

  const handleAddToBag = () => {
    if (!garment || addState === "adding") return;
    setAddState("adding");
    setTimeout(() => {
      addItem(garment, selectedSize);
      setAddState("added");
      setTimeout(() => setAddState("idle"), 1300);
    }, 360);
  };

  if (!garment) return null;

  const visualAngle = side === "back" ? rotationY - 180 : rotationY;

  return (
    <div
      role="dialog"
      aria-label={`${garment.title} ${garment.colorway} details`}
      className="fixed inset-0 z-50 overflow-y-auto transition-colors duration-500"
      style={{ backgroundColor: garment.studioTone }}
    >
      {/* Top Studio Header */}
      <Header
        onNavigate={(sectionId) => {
          onClose();
          setTimeout(() => onNavigateSection(sectionId), 120);
        }}
      />

      {/* Sub-bar: Back to the rail pill on right */}
      <div className="pt-16 px-5 sm:px-8 lg:px-10 max-w-[1440px] mx-auto flex items-center justify-end">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ebe7e1]/75 hover:bg-[#ebe7e1] border border-[#171614]/12 text-[11px] text-[#171614] transition-colors cursor-pointer"
        >
          <span>Back to the rail</span>
          <X className="w-3 h-3" />
        </button>
      </div>

      {/* Main Content Split */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 pb-10 pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center min-h-[calc(100svh-120px)]">
        {/* Left: Lifted Single-Hanger Showcase + Front/Back Drag-to-Turn */}
        <div className="lg:col-span-7 relative flex flex-col items-center justify-center">
          {/* Interactive 3D Drag + Pendulum Stage */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="perspective-stage relative w-full max-w-[420px] sm:max-w-[460px] aspect-[900/1150] flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y select-none"
          >
            {/* Brushed Steel Horizontal Rail Bar Locked to Exact Hook Saddle (9.0435%) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-[35%] right-[6%] h-[3.5px] -translate-y-1/2 z-0 rounded-full"
              style={{
                top: "9.0435%",
                background:
                  "linear-gradient(90deg, #1b1917 0%, #2b2825 72%, rgba(27,25,23,0.35) 90%, transparent 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.28), 0 3px 6px rgba(23,22,20,0.16)",
              }}
            />

            {/* Pendulum Wrapper Pivoting at Exact Hook-on-Rail Contact */}
            <div
              ref={swayRef}
              style={{ transformOrigin: "50% 9.0435%" }}
              className="relative w-full h-full z-10 will-change-transform"
            >
              <div
                className={`relative w-full h-full preserve-3d ${
                  isDragging
                    ? "transition-none"
                    : "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                }`}
                style={{
                  transform: `rotateY(${visualAngle}deg)`,
                  transformOrigin: "50% 9.0435%",
                }}
              >
                <Image
                  src={side === "front" ? garment.frontImage : garment.backImage}
                  alt={`${garment.title} ${garment.colorway} (${side} view)`}
                  fill
                  sizes="(max-width: 768px) 90vw, 460px"
                  preload
                  draggable={false}
                  className="object-contain garment-shadow pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* Bottom Controls: Prev/Next on left + Front/Back & Drag Hint */}
          <div className="w-full flex flex-wrap items-center justify-between gap-4 mt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepGarment(-1)}
                aria-label="Previous piece"
                className="w-8 h-8 rounded-full border border-[#171614]/15 bg-[#ebe7e1]/60 hover:bg-[#171614] hover:text-[#ebe7e1] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => stepGarment(1)}
                aria-label="Next piece"
                className="w-8 h-8 rounded-full border border-[#171614]/15 bg-[#ebe7e1]/60 hover:bg-[#171614] hover:text-[#ebe7e1] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-3 mx-auto sm:mx-0">
              <div className="inline-flex items-center rounded-full bg-[#e6e2dc] p-0.5 border border-[#171614]/10">
                <button
                  type="button"
                  onClick={() => handleToggleSide("front")}
                  className={`px-3.5 py-1 rounded-full text-[11px] transition-colors cursor-pointer ${
                    side === "front"
                      ? "bg-[#171614] text-[#ebe7e1]"
                      : "text-[#6e6a64] hover:text-[#171614]"
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleSide("back")}
                  className={`px-3.5 py-1 rounded-full text-[11px] transition-colors cursor-pointer ${
                    side === "back"
                      ? "bg-[#171614] text-[#ebe7e1]"
                      : "text-[#6e6a64] hover:text-[#171614]"
                  }`}
                >
                  Back
                </button>
              </div>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#6e6a64]">
                or drag to turn
              </span>
            </div>

            <div className="hidden sm:block w-16" />
          </div>
        </div>

        {/* Right: Product Info, Sizes, Add to Bag, Specifications */}
        <div className="lg:col-span-5 max-w-[440px] w-full mx-auto lg:mx-0">
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#6e6a64] tabular-nums mb-3">
            {garment.indexLabel} — {garment.category}
          </p>

          <h2 className="font-serif text-[clamp(2.5rem,4.5vw,3.75rem)] leading-[0.94] tracking-[-0.02em] text-[#171614]">
            <span className="block">{garment.title}</span>
            <span className="block italic text-[#5c5852]">{garment.colorway}</span>
          </h2>

          <p className="font-mono text-[14px] tabular-nums text-[#171614] mt-3">
            ${garment.price}
          </p>

          <p className="text-[12.5px] sm:text-[13px] leading-[1.6] text-[#4b4843] mt-4">
            {garment.description}
          </p>

          {/* Size Picker */}
          <div className="mt-7">
            <div className="flex items-center justify-between text-[11px] mb-2.5">
              <span className="font-medium text-[#171614]">Size</span>
              <span className="text-[#6e6a64]">{garment.sizeNote}</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {garment.sizes.map((size) => {
                const unavailable = garment.unavailableSizes?.includes(size);
                const selected = selectedSize === size && !unavailable;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={unavailable}
                    onClick={() => setSelectedSize(size)}
                    className={`h-10 rounded-lg font-mono text-[11px] tracking-[0.06em] transition-all cursor-pointer ${
                      unavailable
                        ? "bg-[#ebe7e1]/35 text-[#8b867f]/60 border border-[#171614]/8 line-through cursor-not-allowed"
                        : selected
                        ? "bg-[#ebe7e1] text-[#171614] border border-[#171614] shadow-xs"
                        : "bg-[#ebe7e1]/65 text-[#171614] border border-[#171614]/10 hover:border-[#171614]/35"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Add to Bag Pill CTA */}
          <button
            type="button"
            onClick={handleAddToBag}
            className="mt-4 w-full h-12 rounded-full bg-[#171614] hover:bg-[#2a2826] text-[#ebe7e1] px-6 flex items-center justify-between text-[12.5px] font-medium transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              {addState === "adding" ? (
                "Adding..."
              ) : addState === "added" ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Added to bag
                </>
              ) : (
                "Add to bag"
              )}
            </span>
            <span className="font-mono text-[12px] tabular-nums opacity-90">
              ${garment.price}
            </span>
          </button>

          <p className="text-[10.5px] text-[#6e6a64] mt-3">
            Free shipping over $250 · Returns in 30 days
          </p>

          {/* Hairline Specs Table */}
          <dl className="mt-7 border-t border-[#171614]/12 divide-y divide-[#171614]/12 text-[11.5px]">
            <div className="py-3 grid grid-cols-[96px_1fr] gap-3">
              <dt className="text-[#6e6a64]">Fabric</dt>
              <dd className="text-[#171614]">{garment.fabricShort}</dd>
            </div>
            <div className="py-3 grid grid-cols-[96px_1fr] gap-3">
              <dt className="text-[#6e6a64]">Fit</dt>
              <dd className="text-[#171614]">{garment.fitDetail}</dd>
            </div>
            <div className="py-3 grid grid-cols-[96px_1fr] gap-3">
              <dt className="text-[#6e6a64]">Made in</dt>
              <dd className="text-[#171614]">{garment.madeIn}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
