"use client";

import React from "react";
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

      {/* Integrated Cart Action */}
      <button
        type="button"
        data-bag-target="true"
        onClick={openBag}
        aria-label={`Open cart with ${totalCount} items`}
        className="group inline-flex items-center justify-center w-9 h-9 -mr-1.5 rounded-full hover:bg-[#171614]/[0.04] active:scale-95 transition-all cursor-pointer"
      >
        <span
          data-bag-badge="true"
          className={`relative inline-flex items-center justify-center w-[27px] h-[27px] transition-colors duration-300 ${
            totalCount > 0
              ? "text-[#171614]"
              : "text-[#5c5852] group-hover:text-[#171614]"
          }`}
        >
          <svg
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="w-full h-full overflow-visible"
          >
            {/* Minimal Cart Outline with Spacious Basket */}
            <path
              d="M2.5 5H5.6L9.0 18.8H22.6L24.8 8.5H7.2"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx="10.6"
              cy="22.8"
              r="1.45"
              stroke="currentColor"
              strokeWidth="1.45"
            />
            <circle
              cx="21.0"
              cy="22.8"
              r="1.45"
              stroke="currentColor"
              strokeWidth="1.45"
            />
            {/* Dynamic Item Count Centered Inside Basket */}
            <text
              x="16.1"
              y="14"
              textAnchor="middle"
              dominantBaseline="central"
              stroke="none"
              className="fill-current font-mono font-semibold tabular-nums select-none"
              style={{
                fontSize: totalCount > 99 ? "6.2px" : totalCount > 9 ? "7.4px" : "8.5px",
              }}
            >
              {totalCount}
            </text>
          </svg>
        </span>
      </button>
    </header>
  );
}
