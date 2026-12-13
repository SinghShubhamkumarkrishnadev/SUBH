"use client";

import React from "react";
import { ShoppingCart } from "lucide-react";
import { useBag } from "@/context/BagContext";
import { SubhMark } from "@/components/SubhLogo";

interface HeaderProps {
  onNavigate?: (sectionId: string) => void;
}

export function Header({ onNavigate }: HeaderProps) {
  const { totalCount, openBag } = useBag();

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(targetId);
    } else {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-14 px-5 sm:px-8 lg:px-10 flex items-center justify-between bg-[#ebe7e1]/80 backdrop-blur-md transition-colors duration-300">
      {/* Brand Logo & Wordmark */}
      <a
        href="#rail"
        onClick={(e) => handleLink(e, "rail")}
        className="inline-flex items-center gap-2 text-[12px] sm:text-[13px] font-medium tracking-[0.28em] text-[#171614] uppercase select-none"
      >
        <SubhMark className="w-5 h-5 text-[#171614]" />
        <span>SUBH</span>
      </a>

      {/* Desktop Center Navigation */}
      <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
        <a
          href="#rail"
          onClick={(e) => handleLink(e, "rail")}
          className="text-[11px] font-normal tracking-[0.02em] text-[#6e6a64] hover:text-[#171614] transition-colors"
        >
          Rail
        </a>
        <a
          href="#lookbook"
          onClick={(e) => handleLink(e, "lookbook")}
          className="text-[11px] font-normal tracking-[0.02em] text-[#6e6a64] hover:text-[#171614] transition-colors"
        >
          Lookbook
        </a>
        <a
          href="#studio"
          onClick={(e) => handleLink(e, "studio")}
          className="text-[11px] font-normal tracking-[0.02em] text-[#6e6a64] hover:text-[#171614] transition-colors"
        >
          Studio
        </a>
      </nav>

      {/* Cart Action */}
      <button
        type="button"
        data-bag-target="true"
        onClick={openBag}
        aria-label={`Open cart with ${totalCount} items`}
        className="group flex items-center gap-1.5 text-[11px] font-normal tracking-[0.02em] text-[#171614] cursor-pointer"
      >
        <ShoppingCart
          aria-hidden="true"
          strokeWidth={1.6}
          className="w-4 h-4 text-[#6e6a64] group-hover:text-[#171614] transition-colors"
        />
        <span
          data-bag-badge="true"
          className={`inline-flex items-center justify-center w-5 h-5 rounded-full font-mono text-[10px] tabular-nums transition-all duration-300 ${
            totalCount > 0
              ? "bg-[#171614] text-[#ebe7e1] border border-[#171614] scale-105"
              : "bg-transparent text-[#171614] border border-[#171614]/25 group-hover:border-[#171614]"
          }`}
        >
          {totalCount}
        </span>
      </button>
    </header>
  );
}
