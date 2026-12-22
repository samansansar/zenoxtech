"use client";

import { useGetAboutData } from "@/api/about";
import { Markdown } from "@/components/markdown";
import { Iconify } from "@/components/iconify";
import { RouterLink } from "@/routes/components";
import { paths } from "@/routes/paths";

import { AccentText, DarkBand, Eyebrow, RICH_TEXT_CLASS, Reveal, splitTitle, useBrandColors } from "./about-shared";

// ----------------------------------------------------------------------

const TILES = [
  { title: "Products", text: "Browse the store", href: paths.product.root, icon: "solar:bag-4-bold-duotone", tone: "accent" },
  { title: "Services", text: "See what we do", href: paths.service.root, icon: "solar:settings-bold-duotone", tone: "light" },
  { title: "Blogs", text: "News and guides", href: paths.blog.root, icon: "solar:document-text-bold-duotone", tone: "dark" },
  { title: "Contact", text: "Talk to our team", href: paths.contact, icon: "solar:chat-round-dots-bold-duotone", tone: "dark" },
];

const TONES = {
  accent: "text-white",
  light: "bg-white text-gray-900",
  dark: "bg-[#1a1a1e] text-white",
};

export function AboutHero() {
  const colors = useBrandColors();
  const { aboutData } = useGetAboutData();
  const { title = "About Us", subtitle, description } = aboutData || {};

  const { lead, highlight } = splitTitle(title);

  return (
    <DarkBand colors={colors}>
      <div className="grid items-center gap-10 px-6 py-12 md:px-12 md:py-16 lg:grid-cols-2 lg:gap-16 xl:px-16">
        <div className="flex flex-col items-start gap-5">
          <Reveal>
            <Eyebrow color={colors.primary} dark>
              {subtitle || "Who we are"}
            </Eyebrow>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="text-[clamp(2rem,1.2rem+3.6vw,3.75rem)] font-black leading-[1.05] tracking-tight text-white">
              {lead}
              {lead && " "}
              <AccentText color={colors.primary}>{highlight}</AccentText>
            </h1>
          </Reveal>

          {description && (
            <Reveal delay={0.16} className="max-w-lg">
              <div className={`text-base leading-relaxed text-zinc-400 md:text-lg ${RICH_TEXT_CLASS}`}>
                <Markdown>{description}</Markdown>
              </div>
            </Reveal>
          )}

          <Reveal delay={0.24} className="flex flex-wrap gap-3 pt-2">
            <RouterLink
              href={paths.product.root}
              className="group inline-flex items-center gap-3 rounded-full py-1.5 pl-6 pr-1.5 text-sm font-bold text-white transition hover:brightness-110"
              style={{ backgroundColor: colors.primary }}
            >
              Shop now
              <span className="flex size-9 items-center justify-center rounded-full bg-white text-gray-900 transition-transform duration-300 group-hover:-rotate-45">
                <Iconify icon="solar:arrow-right-bold" width={16} />
              </span>
            </RouterLink>
            <RouterLink
              href={paths.contact}
              className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-6 text-sm font-bold text-white transition hover:bg-white hover:text-gray-900"
            >
              Contact us
            </RouterLink>
          </Reveal>
        </div>

        <Reveal delay={0.16}>
          <div className="grid grid-cols-2 gap-3 md:gap-4">
            {TILES.map((tile, index) => (
              <RouterLink
                key={tile.title}
                href={tile.href}
                className={`group flex min-h-36 flex-col justify-between rounded-3xl p-5 transition-transform duration-300 hover:-translate-y-1.5 md:min-h-44 md:p-6 ${TONES[tile.tone]} ${index % 2 ? "translate-y-0 lg:mt-6 lg:-mb-6" : ""}`}
                style={tile.tone === "accent" ? { backgroundColor: colors.primary } : undefined}
              >
                <span className="flex items-start justify-between">
                  <Iconify icon={tile.icon} width={34} />
                  <Iconify
                    icon="solar:arrow-right-bold"
                    width={18}
                    className="-rotate-45 opacity-50 transition-all duration-300 group-hover:rotate-0 group-hover:opacity-100"
                  />
                </span>
                <span>
                  <span className="block text-lg font-bold md:text-xl">{tile.title}</span>
                  <span className="block text-xs opacity-70 md:text-sm">{tile.text}</span>
                </span>
              </RouterLink>
            ))}
          </div>
        </Reveal>
      </div>
    </DarkBand>
  );
}
