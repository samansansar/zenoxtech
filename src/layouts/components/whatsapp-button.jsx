"use client";

import { useRef } from "react";

import { useAppSelector } from "@/redux/hooks";
import { WhatsAppIcon } from "@/assets/icons";

import { useAvoidContent } from "./use-avoid-content";

// ----------------------------------------------------------------------

const NEPAL_CODE = "977";

/**
 * wa.me needs the number with its country code and digits only.
 * The vendor's contact field may hold several numbers, so the first mobile one is used.
 */
export function toWhatsAppNumber(contact) {
  for (const part of String(contact ?? "").split(/[,/|;]/)) {
    const digits = part.replace(/\D/g, "").replace(/^00/, "");

    // a local Nepali mobile number: 10 digits starting 97 or 98
    if (/^9[78]\d{8}$/.test(digits)) return `${NEPAL_CODE}${digits}`;
    // already written with a country code
    if (part.trim().startsWith("+") || /^9779[78]\d{8}$/.test(digits)) return digits;
  }

  return null;
}

export function WhatsAppButton() {
  const { vendor } = useAppSelector((state) => state.vendor);

  const number = toWhatsAppNumber(vendor?.contact_info);

  const ref = useRef(null);
  const covering = useAvoidContent(ref);

  if (!number) return null;

  const message = `Hello ${vendor?.name ?? ""}`.trim() + ", I have a question.";

  return (
    <a
      ref={ref}
      href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      // phones get WhatsApp in the bottom navigation bar instead, so nothing floats over content there
      className={`${covering ? "pointer-events-none opacity-0 focus:pointer-events-auto focus:opacity-100" : ""} group fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-6 z-[1090] hidden md:flex items-center rounded-full bg-[#25D366] p-3.5 text-white shadow-lg shadow-black/20 transition hover:bg-[#1fbd5a]`}
    >
      <WhatsAppIcon className="!h-7 !w-7 !text-white" />

      {/* label slides out on hover */}
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-40 group-hover:pl-2 group-focus-visible:max-w-40 group-focus-visible:pl-2">
        Chat with us
      </span>
    </a>
  );
}
