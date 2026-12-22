"use client";

import { m } from "framer-motion";

import { useAppSelector } from "@/redux/hooks";

// ----------------------------------------------------------------------
// Shared design tokens & building blocks for the About Us page
// ----------------------------------------------------------------------

/** Background for the dark "band" sections (hero, stats, CTA) */
export const DARK_SURFACE = "#0c0c0e";

/** Vertical rhythm for light sections */
export const SECTION_SPACING = "py-14 md:py-20";

/** Typography for CMS rich text (no @tailwindcss/typography plugin installed) */
export const RICH_TEXT_CLASS = [
  "min-w-0 max-w-full break-words [overflow-wrap:anywhere]",
  "[&_p:not(:last-child)]:mb-4",
  "[&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5",
  "[&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5",
  "[&_li]:mb-1.5",
  "[&_strong]:font-semibold",
  "[&_:is(h1,h2,h3,h4)]:mb-3 [&_:is(h1,h2,h3,h4)]:font-semibold",
  "[&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl",
].join(" ");

export function useBrandColors() {
  const { vendor } = useAppSelector((state) => state.vendor);

  return {
    vendor,
    primary: vendor?.primary_color || "#4f46e5",
    // one accent only: a dark second brand colour disappears on the dark bands
    secondary: vendor?.primary_color || "#4f46e5",
  };
}

/** Works with any CSS color (hex of any length, rgb(), named colors) */
export const alpha = (color, percent) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;

export function getInitials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/** Splits a title so the last word(s) can be highlighted */
export function splitTitle(title = "", highlightWords = 1) {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= highlightWords) return { lead: "", highlight: words.join(" ") };
  return {
    lead: words.slice(0, -highlightWords).join(" "),
    highlight: words.slice(-highlightWords).join(" "),
  };
}

// ----------------------------------------------------------------------

export function Reveal({ children, delay = 0, className = "" }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function AccentText({ children, color }) {
  return <span style={{ color }}>{children}</span>;
}

export function Eyebrow({ children, color, dark = false }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] ${
        dark ? "border-white/10 bg-white/5 text-white/80" : "bg-white"
      }`}
      style={dark ? undefined : { color, borderColor: alpha(color, 20) }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {children}
    </span>
  );
}

export function SectionHeader({ eyebrow, lead, highlight, description, colors, dark = false, align = "center" }) {
  const centered = align === "center";

  return (
    <Reveal
      className={`flex flex-col gap-4 ${centered ? "mx-auto max-w-3xl items-center text-center" : "items-start"}`}
    >
      {eyebrow && (
        <Eyebrow color={colors.primary} dark={dark}>
          {eyebrow}
        </Eyebrow>
      )}

      <h2
        className={`text-[clamp(1.75rem,1rem+3vw,3rem)] font-extrabold leading-tight tracking-tight ${
          dark ? "text-white" : "text-slate-900"
        }`}
      >
        {lead}
        {lead && highlight && " "}
        {highlight && (
          <AccentText color={colors.primary}>
            {highlight}
          </AccentText>
        )}
      </h2>

      {description && (
        <p className={`max-w-2xl text-base md:text-lg ${dark ? "text-zinc-400" : "text-slate-500"}`}>
          {description}
        </p>
      )}
    </Reveal>
  );
}

/** Solid dark rounded band with a short brand-colored bar on its top edge */
export function DarkBand({ children, colors, className = "" }) {
  return (
    <section
      className={`relative isolate overflow-hidden rounded-[28px] md:rounded-[40px] ${className}`}
      style={{ backgroundColor: DARK_SURFACE }}
    >
      <span
        aria-hidden
        className="absolute left-1/2 top-0 h-1 w-24 -translate-x-1/2 rounded-b-full"
        style={{ backgroundColor: colors.primary }}
      />
      {children}
    </section>
  );
}
