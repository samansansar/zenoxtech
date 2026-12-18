"use client";

import { useAppSelector } from "@/redux/hooks";
import { WhatsAppIcon } from "@/assets/icons";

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

  if (!number) return null;

  const message = `Hello ${vendor?.name ?? ""}`.trim() + ", I have a question.";

  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      // on phones it sits above the bottom navigation bar
      className="group fixed right-4 bottom-[calc(var(--layout-nav-mobile-bottom-height,64px)+1rem)] z-[1090] flex items-center rounded-full bg-[#25D366] p-3.5 text-white shadow-lg shadow-black/20 transition hover:bg-[#1fbd5a] md:right-6 md:bottom-6"
    >
      <WhatsAppIcon className="!h-7 !w-7 !text-white" />

      {/* label slides out on hover */}
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-40 group-hover:pl-2 group-focus-visible:max-w-40 group-focus-visible:pl-2">
        Chat with us
      </span>
    </a>
  );
}
