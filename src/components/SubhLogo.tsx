"use client";

import React from "react";

interface SubhMarkProps {
  className?: string;
}

/** Architectural hanger-hook & triangle monogram for SUBH Studio. */
export function SubhMark({ className = "w-5 h-5" }: SubhMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M13.6 9.8C13.6 8.15 14.95 6.8 16.6 6.8C18.25 6.8 19.6 8.15 19.6 9.8C19.6 11.2 18.6 12.4 17.25 12.7C16.42 12.88 15.95 13.42 15.95 14.15V14.8"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <path
        d="M15.95 14.8L7.2 20.6C6.25 21.25 6.72 22.7 7.86 22.7H24.14C25.28 22.7 25.75 21.25 24.8 20.6L15.95 14.8Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <line
        x1="9.5"
        y1="10.9"
        x2="22.5"
        y2="10.9"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  );
}
