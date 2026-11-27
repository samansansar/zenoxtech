"use client";

import { SWRConfig } from "swr";

// Seeds SWR with data already fetched on the server so client-fetched sections are present in
// the initial HTML (crawlable) instead of appearing only after hydration.
// Keys must equal the SWR keys used by the hooks, i.e. the API endpoint strings.

export function SwrFallback({ fallback, children }) {
  return <SWRConfig value={{ fallback }}>{children}</SWRConfig>;
}
