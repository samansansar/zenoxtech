import React from "react";

import { paths } from "@/routes/paths";
import { RouterLink } from "@/routes/components";

import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { brandHref, categoryHref, indexBrands, indexCategories } from "@/lib/seo/slugs";

import { FacebookIcon, LinkedinIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/assets/icons";

import { Logo } from "@/components/logo";

import { useGetBrands, useGetHomeRecentProducts } from "@/api";
import { useGetSocialMediaData } from "@/api/social-media";

// ----------------------------------------------------------------------

const LEGAL_SECTIONS = [
  { name: "Terms and condition", href: "#" },
  { name: "Privacy policy", href: "#" },
];

// ----------------------------------------------------------------------

function YouTubeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M5 5h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zm5 4v6l5-3-5-3z" />
    </svg>
  );
}

function ThreadsIcon() {
  return (
    <span className="flex size-5 items-center justify-center text-base font-bold leading-none" aria-hidden="true">
      @
    </span>
  );
}

// ----------------------------------------------------------------------

export function Footer({ className = "", layoutQuery = "md", pages, categories, ...other }) {
  const { vendor } = useAppSelector((state) => state.vendor);
  const { brands } = useGetBrands();
  const { recentProducts } = useGetHomeRecentProducts();
  const { socialMediaData } = useGetSocialMediaData();

  const primaryColor = vendor?.primary_color || "#e53935";

  // Shared footer link style (accent dash grows on hover)
  const footerLinkClass =
    "group flex items-center justify-center md:justify-start max-lg:min-h-11 max-lg:min-w-11 pointer-coarse:min-h-11 pointer-coarse:min-w-11 text-sm text-white/60 no-underline transition-colors duration-200 hover:text-white";

  const footerLinkArrow = (
    <span className="h-[2px] w-0 shrink-0 bg-[var(--accent)] transition-all duration-300 group-hover:mr-2 group-hover:w-4" />
  );

  // Shared section heading style
  const headingClass = "text-xs font-bold uppercase tracking-[0.25em] text-white";

  return (
    <footer
      className={`relative bg-[#0c0c0e] text-white pb-[var(--layout-nav-mobile-bottom-height,0px)] md:pb-0 ${className}`}
      style={{ "--accent": primaryColor }}
      {...other}
    >
      {/* Brand accent line */}
      <div className="h-1 bg-[var(--accent)]" />

      {/* Container */}
      <div className="mx-auto w-full px-2 lg:px-4 py-10 md:py:10">
        {/* ── Row 1: Logo col + Links col ── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 justify-items-center md:justify-items-start">

          {/* Logo + description + socials — col span 4 */}
          <div className="md:col-span-4 flex flex-col gap-5 items-center md:items-start">
            {/* Logo box */}
            <div className="inline-block rounded-2xl bg-white p-3">
              <Logo />
            </div>

            {/* Description */}
            <p
              className="mx-auto md:mx-0 max-w-[320px] text-sm leading-[1.8] text-white/60"
            >
              We're dedicated to providing a smooth and reliable shopping
              experience with a wide selection of quality products, fast
              delivery, and customer service you can count on. Shop with
              confidence and convenience.
            </p>

            {/* Social icons */}
            <div className="flex flex-row flex-wrap justify-center gap-3">
              {socialMediaData?.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  title={social.platform}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-11 items-center justify-center rounded-full bg-[#1c1c1f] text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[var(--accent)]"
                >
                  {social.platform === "Facebook" && <FacebookIcon />}
                  {social.platform === "Instagram" && <InstagramIcon />}
                  {social.platform === "Linkedin" && <LinkedinIcon />}
                  {social.platform === "TikTok" && <TikTokIcon />}
                  {social.platform === "WhatsApp" && <WhatsAppIcon />}
                  {social.platform === "YouTube" && <YouTubeIcon />}
                  {social.platform === "Threads" && <ThreadsIcon />}
                </a>
              ))}
            </div>
          </div>

          {/* Links — col span 8 */}
          <div className="md:col-span-8 w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 md:gap-8">

            {/* Brands */}
            <div className="flex flex-col gap-5">
              <h2 className={headingClass}>Top Brands</h2>
              <div className="flex flex-col gap-3">
                {indexBrands(brands || [])?.slice(0, 5)?.map((brand) => (
                  <RouterLink
                    key={brand.brand_id}
                    href={brandHref(brand)}
                    title={brand.brand_name}
                    className={footerLinkClass}
                  >
                    {footerLinkArrow}
                    {brand.brand_name}
                  </RouterLink>
                ))}
              </div>
            </div>

            {/* Company */}
            <div className="flex flex-col gap-5">
              <h2 className={headingClass}>Company</h2>
              <div className="flex flex-col gap-3">
                <RouterLink
                  href={paths.blog.root}
                  title="Blogs"
                  className={footerLinkClass}
                >
                  {footerLinkArrow}
                  Blogs
                </RouterLink>
                <RouterLink
                  href={paths.service.root}
                  title="Services"
                  className={footerLinkClass}
                >
                  {footerLinkArrow}
                  Services
                </RouterLink>
                <RouterLink
                  href={paths.contact}
                  title="Contact"
                  className={footerLinkClass}
                >
                  {footerLinkArrow}
                  Contact
                </RouterLink>

                {pages?.map((link) => {
                  if (link.show_in_footer === "0" || !link.path) return null;
                  return (
                    <RouterLink
                      key={link.title}
                      href={link.path}
                      className={footerLinkClass}
                    >
                      {footerLinkArrow}
                      {link.title}
                    </RouterLink>
                  );
                })}
              </div>
            </div>

            {/* Categories */}
            <div className="flex flex-col gap-5">
              <h2 className={headingClass}>Categories</h2>
              <div className="flex flex-col gap-2">
                {indexCategories(categories || [])
                  ?.filter((category) => category.show_in_home)
                  ?.slice(0, 5)
                  ?.map((category) => (
                    <RouterLink
                      key={category.category_id}
                      href={categoryHref(category)}
                      className={footerLinkClass}
                    >
                      {footerLinkArrow}
                      {category.name}
                    </RouterLink>
                  ))}
              </div>
            </div>

            {/* Contact */}
            <div className="flex flex-col gap-5">
              <h2 className={headingClass}>Contact Us</h2>
              <div className="flex flex-col gap-3">
                <p className="text-sm leading-7 text-white/60 break-words">
                  {vendor?.contact_info}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* ── Row 2: Latest Products ── */}
        {/*
      
        {recentProducts && recentProducts.length > 0 && (
          <div
            className="rounded-3xl p-3.5 border border-white/15"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(10px)",
            }}
          >
            <h2 className="font-bold text-white mb-3 text-[0.9rem] sm:text-[1rem] md:text-[1.2rem]">
              Latest Products
            </h2>

            <div className="flex flex-wrap gap-2">
              {recentProducts?.slice(0, 8)?.map((product) => (
                <RouterLink
                  key={product.product_id}
                  href={paths.product.details(product.slug)}
                  className="px-3 py-2 rounded-2xl text-white no-underline text-sm font-medium border border-white/20 transition-all duration-300 hover:-translate-y-[3px] hover:shadow-[0_6px_12px_rgba(0,0,0,0.15)]"
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.15)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.25)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.15)")
                  }
                >
                  {product.name}
                </RouterLink>
              ))}
            </div>
          </div>
        )}
  */}
        {/* ── Row 3: Bottom bar ── */}
        <div>
          <hr className="border-white/10 mb-6" />

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-white/40">
              © {new Date().getFullYear()} {vendor?.vendor_name}. All rights reserved.
            </p>

            {/* <div className="flex flex-row items-center gap-4">
              {LEGAL_SECTIONS.map((link, index) => (
                <React.Fragment key={link.name}>
                  <RouterLink
                    href={link.href}
                    className="text-sm no-underline transition-colors duration-200 hover:text-white"
                    style={{ color: "rgba(255, 255, 255, 0.85)" }}
                  >
                    {link.name}
                  </RouterLink>

                  {index < LEGAL_SECTIONS.length - 1 && (
                    <span
                      className="inline-block w-px border-l border-white/30"
                      style={{ height: "16px" }}
                    />
                  )}
                </React.Fragment>
              ))}
            </div> */}
          </div>
        </div>

      </div>
    </footer>
  );
}