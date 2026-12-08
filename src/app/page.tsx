"use client";

import React, { useState, useCallback } from "react";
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
