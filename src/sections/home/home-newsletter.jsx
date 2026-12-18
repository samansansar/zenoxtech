
"use client";

import { useState } from "react";
import { useAppSelector } from "@/redux/hooks";
import { toast } from "@/components/snackbar";

// ----------------------------------------------------------------------

const DEFAULT_PRIMARY = "#1976d2";

// ----------------------------------------------------------------------
// Inline SVGs (replaces Iconify)
// ----------------------------------------------------------------------

function ArrowRightIcon({ size = 20, className = "" }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M12.97 3.97a.75.75 0 0 1 1.06 0l7 7a.75.75 0 0 1 0 1.06l-7 7a.75.75 0 1 1-1.06-1.06l5.72-5.72H4a.75.75 0 0 1 0-1.5h14.69l-5.72-5.72a.75.75 0 0 1 0-1.06z" clipRule="evenodd" />
    </svg>
  );
}

function SpinnerIcon({ size = 20, className = "" }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={`animate-spin ${className}`}>
      <path opacity={0.3} d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" />
      <path d="M20 12h2A10 10 0 0 0 12 2v2a8 8 0 0 1 8 8z" />
    </svg>
  );
}

// ----------------------------------------------------------------------

export function HomeNewsletter() {
  const { vendor } = useAppSelector((state) => state.vendor);

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const primaryColor = vendor?.primary_color || DEFAULT_PRIMARY;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("Please enter your email address");
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    toast.success("Thank you for subscribing!");
    setEmail("");
    setIsLoading(false);
  };

  return (
    <section
      className="relative overflow-hidden rounded-3xl lg:rounded-4xl bg-[#0c0c0e] lg:my-10 my-6 mx-2 lg:mx-0 px-6 py-10 md:px-12 md:py-14 xl:px-16"
      style={{ "--accent": primaryColor }}
    >
      {/* Brand accent bar */}
      <span className="absolute left-6 md:left-12 xl:left-16 top-0 h-1 w-16 rounded-b-full bg-[var(--accent)]" />

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 lg:gap-12">
        {/* Typography */}
        <div className="max-w-xl text-center lg:text-left mx-auto lg:mx-0">
          <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/50">
            Newsletter
          </span>
          <h2 className="mt-3 text-2xl md:text-4xl font-bold tracking-tight leading-tight text-white">
            Stay Ahead with {vendor?.vendor_name || "Zenox Tech"}
          </h2>
          <p className="mt-3 text-sm md:text-base leading-relaxed text-white/60">
            Join our exclusive newsletter. Be the first to unlock new product drops, insider news, and special offers.
          </p>
        </div>

        {/* Form */}
        <div className="w-full max-w-lg mx-auto lg:mx-0">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 sm:gap-2 sm:rounded-full sm:bg-white sm:p-1.5 sm:focus-within:ring-4 sm:focus-within:ring-white/20"
          >
            <input
              type="email"
              aria-label="Email address"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-14 w-full min-w-0 rounded-full bg-white sm:bg-transparent px-6 text-gray-900 placeholder:text-gray-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="group flex h-14 shrink-0 items-center justify-center gap-3 rounded-full bg-[var(--accent)] pl-8 pr-2 text-sm font-bold uppercase tracking-[0.15em] text-white transition-all duration-300 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <span className="flex-1">{isLoading ? "Subscribing" : "Subscribe"}</span>
              <span className="flex size-10 items-center justify-center rounded-full bg-white text-gray-900 transition-transform duration-300 group-hover:rotate-[-45deg]">
                {isLoading ? <SpinnerIcon size={18} /> : <ArrowRightIcon size={18} />}
              </span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
