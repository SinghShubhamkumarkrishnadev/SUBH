"use client";

import React from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { COLLECTION, FOOTER_COLUMNS, type Garment } from "@/data/collection";

interface FooterProps {
  onSelectGarment: (garment: Garment) => void;
}

export function Footer({ onSelectGarment }: FooterProps) {
  const handleCategoryClick = (category: string) => {
    const match = COLLECTION.find((g) => g.category === category);
    if (match) {
      onSelectGarment(match);
    }
  };

  const scrollToTop = () => {
    document.getElementById("rail")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="relative w-full bg-[#13110f] text-[#ebe7e1] pt-14 sm:pt-16 pb-6 px-5 sm:px-8 lg:px-10 overflow-hidden">
      <div className="max-w-[1440px] mx-auto">
        {/* 4-Column Directory */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-8 text-[12px]">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading}>
              <h3 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#7c7770] mb-4">
                {col.heading}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {"filterCategory" in link && link.filterCategory ? (
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(link.filterCategory)}
                        className="text-[#d9d4cd] hover:text-white transition-colors cursor-pointer"
                      >
                        {link.label}
                      </button>
                    ) : (
                      <a
                        href={"href" in link ? link.href : "#"}
                        className="text-[#d9d4cd] hover:text-white transition-colors"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Visit Column */}
          <div>
            <h3 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#7c7770] mb-4">
              VISIT
            </h3>
            <div className="space-y-2.5 text-[#d9d4cd]">
              <p>The studio, Porto</p>
              <p>Thursday to Saturday</p>
              <p className="font-mono text-[11px] tabular-nums">11:00 – 19:00</p>
              <div className="pt-2 space-y-2">
                <a
                  href="#studio"
                  className="flex items-center gap-1 text-[#d9d4cd] hover:text-white transition-colors w-fit"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
                <a
                  href="#studio"
                  className="flex items-center gap-1 text-[#d9d4cd] hover:text-white transition-colors w-fit"
                >
                  <span>Pinterest</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
                <a
                  href="#newsletter"
                  className="flex items-center gap-1 text-[#d9d4cd] hover:text-white transition-colors w-fit"
                >
                  <span>Journal</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Giant Textile-Masked SUBH Wordmark */}
        <div className="mt-14 sm:mt-20 select-none overflow-hidden">
          <div
            aria-label="SUBH"
            className="font-sans font-bold uppercase tracking-[0.04em] leading-[0.82] text-center text-[clamp(5.2rem,24.5vw,22rem)] bg-cover bg-center bg-clip-text text-transparent"
            style={{
              backgroundImage: "url('/images/editorial/textile-footer.jpg')",
            }}
          >
            SUBH
          </div>
        </div>

        {/* Bottom Legal & Back to Rail Bar */}
        <div className="mt-6 pt-5 border-t border-[#ebe7e1]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[10px] text-[#7c7770]">
          <p className="font-mono tracking-[0.06em]">© 2026 SUBH Studio</p>
          <p className="max-w-[520px]">
            SUBH is a demo brand. Clothing, names and prices are placeholders for this
            interactive rail showcase.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1 text-[#d9d4cd] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <span>Back to the rail</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}
