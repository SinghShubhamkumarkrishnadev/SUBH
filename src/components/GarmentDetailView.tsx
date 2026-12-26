"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, ChevronDown, X } from "lucide-react";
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
  const [showMoreSpecs, setShowMoreSpecs] = useState(false);
  const [expandedCopyId, setExpandedCopyId] = useState<string | null>(null);
  const [copyOverflow, setCopyOverflow] = useState<{
    id: string;
    title: boolean;
    desc: boolean;
  }>({ id: "", title: false, desc: false });

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const flySourceRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);
  const dragStart = useRef<{
    x: number;
    startSide: "front" | "back";
    lastX: number;
    width: number;
  } | null>(null);
  const swayRef = useRef<HTMLDivElement | null>(null);
  const flyNodesRef = useRef<Set<HTMLElement>>(new Set());
  const addTimersRef = useRef<number[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const isCopyExpanded = Boolean(garment && expandedCopyId === garment.id);

  // Measure title/description overflow on mobile while collapsed so "See More" renders only when needed
  useEffect(() => {
    if (!garment || isCopyExpanded) return;
    let rafId = 0;

    const measure = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const titleEl = titleRef.current;
        const descEl = descRef.current;
        const titleOverflows = Boolean(
          titleEl && titleEl.scrollWidth > titleEl.clientWidth + 1
        );
        const descOverflows = Boolean(
          descEl && descEl.scrollHeight > descEl.clientHeight + 1
        );
        setCopyOverflow((prev) =>
          prev.id === garment.id &&
          prev.title === titleOverflows &&
          prev.desc === descOverflows
            ? prev
            : { id: garment.id, title: titleOverflows, desc: descOverflows }
        );
      });
    };

    measure();
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (observer && dialogRef.current) {
      observer.observe(dialogRef.current);
    }
    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [garment, isCopyExpanded]);

  // Cleanup any active flying garment nodes or timers on unmount
  useEffect(() => {
    const timers = addTimersRef.current;
    const nodes = flyNodesRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      nodes.forEach((node) => node.remove());
      nodes.clear();
    };
  }, []);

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
    setRotationY(0);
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
    dragStart.current = {
      x: e.clientX,
      startSide: side,
      lastX: e.clientX,
      width: e.currentTarget.clientWidth || 320,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStart.current;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const vx = e.clientX - drag.lastX;
    drag.lastX = e.clientX;

    // Clamp strictly to a single Front <-> Back turn (max 180 deg in either direction)
    const turnDistance = Math.max(160, Math.min(260, drag.width * 0.65));
    const clampedDeg = Math.max(-180, Math.min(180, (dx / turnDistance) * 180));
    const crossed = Math.abs(clampedDeg) > 90;
    const nextSide = crossed
      ? drag.startSide === "front"
        ? "back"
        : "front"
      : drag.startSide;
    const dir = clampedDeg >= 0 ? 1 : -1;
    const displayAngle = crossed ? clampedDeg - dir * 180 : clampedDeg;

    setSide(nextSide);
    setRotationY(displayAngle);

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

    // Settle cleanly onto whichever face is currently visible (0 deg offset, no extra spin)
    setRotationY(0);
  };

  const launchFlyToBag = useCallback(
    (onArrive: () => void) => {
      const srcEl = flySourceRef.current;
      const bagBtn = dialogRef.current?.querySelector<HTMLElement>(
        '[data-bag-target="true"]'
      );
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!srcEl || !bagBtn || reducedMotion || !garment) {
        onArrive();
        return;
      }

      const sourceImg = srcEl.querySelector<HTMLImageElement>("img");
      const fallbackSrc =
        side === "front" ? garment.frontImage : garment.backImage;
      const resolvedSrc = sourceImg?.currentSrc || sourceImg?.src || fallbackSrc;

      const img = document.createElement("img");
      img.alt = "";
      img.decoding = "sync";
      img.loading = "eager";
      img.src = resolvedSrc;
      img.style.display = "block";
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.objectFit = "contain";
      img.style.filter = "drop-shadow(0 20px 28px rgba(23,22,20,0.2))";

      const runFlight = () => {
        if (!dialogRef.current) {
          onArrive();
          return;
        }

        const srcRect = srcEl.getBoundingClientRect();
        const dstBadge =
          bagBtn.querySelector<HTMLElement>('[data-bag-badge="true"]') ?? bagBtn;
        const dstRect = dstBadge.getBoundingClientRect();

        const flyEl = document.createElement("div");
        flyEl.setAttribute("aria-hidden", "true");
        flyEl.style.position = "fixed";
        flyEl.style.left = `${srcRect.left}px`;
        flyEl.style.top = `${srcRect.top}px`;
        flyEl.style.width = `${srcRect.width}px`;
        flyEl.style.height = `${srcRect.height}px`;
        flyEl.style.zIndex = "80";
        flyEl.style.pointerEvents = "none";
        flyEl.style.willChange = "transform, opacity";
        flyEl.style.transformOrigin = "center center";
        flyEl.appendChild(img);

        document.body.appendChild(flyEl);
        flyNodesRef.current.add(flyEl);

        const dx =
          dstRect.left + dstRect.width / 2 - (srcRect.left + srcRect.width / 2);
        const dy =
          dstRect.top + dstRect.height / 2 - (srcRect.top + srcRect.height / 2);

        const { gsap } = getGsap();

        // Soft reactive hanger sway when a piece lifts off to bag
        if (swayRef.current) {
          gsap.fromTo(
            swayRef.current,
            { rotation: -2.4 },
            { rotation: 0, duration: 1.1, ease: "elastic.out(1, 0.36)" }
          );
        }

        gsap
          .timeline({
            onComplete: () => {
              flyEl.remove();
              flyNodesRef.current.delete(flyEl);
            },
          })
          // Brief lift toward viewer
          .to(flyEl, {
            y: -14,
            scale: 0.9,
            rotation: -3,
            duration: 0.12,
            ease: "power2.out",
          })
          // Curved flight straight into top-right bag badge
          .to(flyEl, {
            x: dx,
            y: dy,
            scale: 0.08,
            rotation: 8,
            duration: 0.58,
            ease: "power3.inOut",
          })
          .to(
            flyEl,
            {
              opacity: 0,
              duration: 0.14,
              ease: "power1.in",
            },
            "-=0.14"
          )
          .call(
            () => {
              onArrive();
              gsap.fromTo(
                dstBadge,
                { scale: 1 },
                {
                  scale: 1.35,
                  duration: 0.18,
                  ease: "power2.out",
                  yoyo: true,
                  repeat: 1,
                  clearProps: "transform",
                }
              );
            },
            undefined,
            "-=0.12"
          );
      };

      // Start immediately when cached/ready; otherwise wait for decode (with safety timeout)
      if (img.complete && img.naturalWidth > 0) {
        runFlight();
        return;
      }

      let started = false;
      const startOnce = () => {
        if (started) return;
        started = true;
        runFlight();
      };

      const timeoutId = window.setTimeout(startOnce, 450);
      addTimersRef.current.push(timeoutId);

      const finishWait = () => {
        window.clearTimeout(timeoutId);
        startOnce();
      };

      if (typeof img.decode === "function") {
        img.decode().then(finishWait, finishWait);
      } else {
        img.addEventListener("load", finishWait, { once: true });
        img.addEventListener("error", finishWait, { once: true });
      }
    },
    [garment, side]
  );

  const handleAddToBag = () => {
    if (!garment || addState === "adding") return;
    setAddState("adding");

    launchFlyToBag(() => {
      addItem(garment, selectedSize);
      setAddState("added");
      const resetId = window.setTimeout(() => setAddState("idle"), 1300);
      addTimersRef.current.push(resetId);
    });
  };

  if (!garment) return null;

  const visualAngle = rotationY;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-label={`${garment.title} ${garment.colorway} details`}
      className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden overscroll-contain transition-colors duration-500 lg:overflow-hidden lg:flex lg:flex-col"
      style={{ backgroundColor: garment.studioTone }}
    >
      {/* Top Studio Header */}
      <Header
        onNavigate={(sectionId) => {
          onClose();
          setTimeout(() => onNavigateSection(sectionId), 120);
        }}
      />

      {/* Sub-bar: Close icon button on right */}
      <div className="pt-[60px] sm:pt-16 lg:pt-[62px] px-5 sm:px-8 lg:px-10 max-w-[1280px] w-full mx-auto flex items-center justify-end shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to the rail"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#ebe7e1]/75 hover:bg-[#171614] hover:text-[#ebe7e1] active:scale-95 border border-[#171614]/12 text-[#171614] transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content Split */}
      <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 lg:px-10 pb-6 sm:pb-8 lg:pb-4 pt-1 lg:pt-0 lg:flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 lg:gap-8 items-center">
        {/* Left: Lifted Single-Hanger Showcase + Front/Back Drag-to-Turn */}
        <div className="lg:col-span-6 lg:h-full lg:min-h-0 relative flex flex-col items-center justify-center">
          {/* Interactive 3D Drag + Pendulum Stage */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="perspective-stage relative w-full max-w-[205px] sm:max-w-[320px] lg:w-auto lg:h-[min(calc(100dvh-180px),520px)] lg:max-w-full aspect-[900/1150] flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y select-none shrink-0"
          >
            {/* Brushed Steel Horizontal Rail Bar Locked to Exact Hook Saddle (9.0435%) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-[40vw] lg:-left-[35%] right-[4%] lg:right-[6%] h-[3.5px] -translate-y-1/2 z-0 rounded-full"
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
                ref={flySourceRef}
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
          <div className="w-full max-w-[350px] lg:max-w-[440px] flex flex-wrap items-center justify-between gap-2 mt-1 lg:mt-2 shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => stepGarment(-1)}
                aria-label="Previous piece"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#171614]/15 bg-[#ebe7e1]/60 hover:bg-[#171614] hover:text-[#ebe7e1] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => stepGarment(1)}
                aria-label="Next piece"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#171614]/15 bg-[#ebe7e1]/60 hover:bg-[#171614] hover:text-[#ebe7e1] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 ml-auto sm:mx-0">
              <div className="inline-flex items-center rounded-full bg-[#e6e2dc] p-0.5 border border-[#171614]/10">
                <button
                  type="button"
                  onClick={() => handleToggleSide("front")}
                  className={`px-3 sm:px-3.5 py-1 rounded-full text-[11px] transition-colors cursor-pointer ${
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
                  className={`px-3 sm:px-3.5 py-1 rounded-full text-[11px] transition-colors cursor-pointer ${
                    side === "back"
                      ? "bg-[#171614] text-[#ebe7e1]"
                      : "text-[#6e6a64] hover:text-[#171614]"
                  }`}
                >
                  Back
                </button>
              </div>
              <span className="font-mono text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.1em] sm:tracking-[0.14em] text-[#6e6a64] whitespace-nowrap">
                or drag to turn
              </span>
            </div>

            <div className="hidden lg:block w-12" />
          </div>
        </div>

        {/* Right: Product Info, Sizes, Responsive Specs, Add to Bag */}
        <div className="lg:col-span-6 max-w-[540px] w-full mx-auto lg:mx-0">
          <p className="font-mono text-[11px] sm:text-[10.5px] tracking-[0.16em] sm:tracking-[0.18em] uppercase text-[#6e6a64] tabular-nums h-[18px] flex items-center truncate mb-1.5 sm:mb-2">
            {garment.indexLabel} — {garment.category}
          </p>

          <div className="min-h-[30px] sm:min-h-[44px] flex items-baseline justify-between gap-x-3 sm:gap-x-4">
            <h2
              ref={titleRef}
              className={`font-serif font-medium text-[clamp(1.5rem,4.1vw,2.65rem)] sm:text-[clamp(2rem,2.9vw,2.75rem)] leading-[1.06] tracking-[-0.015em] text-[#171614] min-w-0 ${
                isCopyExpanded ? "whitespace-normal" : "truncate lg:overflow-visible lg:whitespace-normal"
              }`}
            >
              <span>{garment.title}</span>{" "}
              <span className="italic font-normal text-[#5c5852] whitespace-nowrap">{garment.colorway}</span>
            </h2>

            <p className="font-mono text-[15px] tabular-nums text-[#171614] shrink-0">
              ${garment.price}
            </p>
          </div>

          <div className="mt-2 sm:mt-2.5 min-h-[64px] lg:min-h-[42px]">
            <p
              ref={descRef}
              className={`text-[14px] sm:text-[13.5px] leading-[1.52] sm:leading-[1.55] text-[#4b4843] ${
                isCopyExpanded ? "" : "line-clamp-2 lg:line-clamp-none"
              }`}
            >
              {garment.description}
            </p>
            <div className="h-[20px] mt-0.5 flex items-center lg:hidden">
              {(isCopyExpanded ||
                (copyOverflow.id === garment.id &&
                  (copyOverflow.title || copyOverflow.desc))) && (
                <button
                  type="button"
                  aria-expanded={isCopyExpanded}
                  onClick={() =>
                    setExpandedCopyId((prev) =>
                      prev === garment.id ? null : garment.id
                    )
                  }
                  className="font-mono text-[10.5px] tracking-[0.11em] uppercase text-[#171614]/80 hover:text-[#171614] underline underline-offset-4 cursor-pointer"
                >
                  {isCopyExpanded ? "See Less" : "See More"}
                </button>
              )}
            </div>
          </div>

          {/* Size Picker */}
          <div className="mt-3 sm:mt-4">
            <div className="flex items-center justify-between gap-2 text-[12.5px] sm:text-[11.5px] h-[18px] mb-1.5 sm:mb-2">
              <span className="font-medium text-[#171614] shrink-0">Size</span>
              <span className="text-[#6e6a64] truncate">{garment.sizeNote}</span>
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
                    className={`h-10 lg:h-9 rounded-lg font-mono text-[12px] sm:text-[11.5px] tracking-[0.06em] transition-all cursor-pointer ${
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

          {/* Responsive Specifications Above Add to Bag: expanded on desktop (lg+), collapsed on mobile */}
          <div className="mt-3.5 sm:mt-4 border-y border-[#171614]/12 text-[13px] sm:text-[12px]">
            <div className="py-2 flex items-center justify-between gap-3">
              <dl className="flex-1 min-w-0 grid grid-cols-[74px_1fr] sm:grid-cols-[96px_1fr] items-baseline gap-2.5 sm:gap-3">
                <dt className="text-[#6e6a64]">Fabric</dt>
                <dd className="text-[#171614] truncate">{garment.fabricShort}</dd>
              </dl>
              <button
                type="button"
                aria-expanded={showMoreSpecs}
                onClick={() => setShowMoreSpecs((prev) => !prev)}
                className="lg:hidden inline-flex items-center gap-1 font-mono text-[11px] tracking-[0.11em] uppercase text-[#171614]/80 hover:text-[#171614] transition-colors cursor-pointer shrink-0"
              >
                <span>{showMoreSpecs ? "View Less" : "View More"}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-300 ${
                    showMoreSpecs ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out lg:grid-rows-[1fr] lg:opacity-100 lg:pointer-events-auto ${
                showMoreSpecs
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0 pointer-events-none"
              }`}
            >
              <div className="overflow-hidden">
                <dl className="divide-y divide-[#171614]/12">
                  <div className="py-2 border-t border-[#171614]/12 grid grid-cols-[74px_1fr] sm:grid-cols-[96px_1fr] gap-2.5 sm:gap-3">
                    <dt className="text-[#6e6a64]">Fit</dt>
                    <dd className="text-[#171614]">{garment.fitDetail}</dd>
                  </div>
                  <div className="py-2 grid grid-cols-[74px_1fr] sm:grid-cols-[96px_1fr] gap-2.5 sm:gap-3">
                    <dt className="text-[#6e6a64]">Made in</dt>
                    <dd className="text-[#171614]">{garment.madeIn}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* Primary Add to Bag Pill CTA */}
          <button
            type="button"
            onClick={handleAddToBag}
            className="mt-3.5 sm:mt-4 w-full h-12 lg:h-11 rounded-full bg-[#171614] hover:bg-[#2a2826] text-[#ebe7e1] px-6 flex items-center justify-between text-[14px] sm:text-[13px] font-medium transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              {addState === "adding" ? (
                "Adding..."
              ) : addState === "added" ? (
                <>
                  <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  Added to bag
                </>
              ) : (
                "Add to bag"
              )}
            </span>
            <span className="font-mono text-[13.5px] sm:text-[12.5px] tabular-nums opacity-90">
              ${garment.price}
            </span>
          </button>

          <p className="text-[12px] sm:text-[11px] text-[#6e6a64] mt-2 sm:mt-2.5">
            Free shipping over $250 · Returns in 30 days
          </p>
        </div>
      </div>
    </div>
  );
}
