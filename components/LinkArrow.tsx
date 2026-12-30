"use client";

import { useLinkStatus } from "next/link";

/** The arrow of a link. While the page behind it is still on its way, it turns into a small wheel. */
export default function LinkArrow({ className }: { className?: string }) {
  const { pending } = useLinkStatus();
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className ?? ""} ${pending ? "animate-spin" : ""}`}
    >
      <path d={pending ? "M12 3a9 9 0 1 0 9 9" : "M5 12h14m-6-6 6 6-6 6"} />
    </svg>
  );
}
