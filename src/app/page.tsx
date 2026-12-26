"use client";

import React, { useState, useCallback, useEffect } from "react";
import type { Garment } from "@/data/collection";
import { Header } from "@/components/Header";
import { BagDrawer } from "@/components/BagDrawer";
import { PerspectiveRail } from "@/components/PerspectiveRail";
import { GarmentDetailView } from "@/components/GarmentDetailView";
import { LookbookSection } from "@/components/LookbookSection";
import { EditorialStatement } from "@/components/EditorialStatement";
import { WholeRailGallery } from "@/components/WholeRailGallery";
import { Footer } from "@/components/Footer";

export default function Home() {
  const [selectedGarment, setSelectedGarment] = useState<Garment | null>(null);
  const isDetailOpen = Boolean(selectedGarment);

  // Lock background page scroll (desktop + mobile/iOS) while single-product view is open.
  // Lives in Home so stepping between garments (key change on GarmentDetailView) never unlocks/relocks.
  useEffect(() => {
    if (!isDetailOpen) return;

    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;
    const prevBodyPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      body.style.paddingRight = prevBodyPaddingRight;
      window.scrollTo({ top: scrollY, behavior: "instant" });
    };
  }, [isDetailOpen]);

  const navigateToSection = useCallback((sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#ebe7e1] text-[#171614]">
      <Header onNavigate={navigateToSection} />

      <main className="flex-1">
        <PerspectiveRail onSelectGarment={setSelectedGarment} />
        <LookbookSection onSelectGarment={setSelectedGarment} />
        <EditorialStatement />
        <WholeRailGallery onSelectGarment={setSelectedGarment} />
      </main>

      <Footer onSelectGarment={setSelectedGarment} />

      <GarmentDetailView
        key={selectedGarment?.id ?? "closed"}
        garment={selectedGarment}
        onClose={() => setSelectedGarment(null)}
        onSelectGarment={setSelectedGarment}
        onNavigateSection={navigateToSection}
      />

      <BagDrawer />
    </div>
  );
}
