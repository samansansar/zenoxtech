import { NotFoundView } from "@/sections/error";

// ----------------------------------------------------------------------

// Real 404 responses must never be indexed. The root layout template appends the site name.
export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

// ----------------------------------------------------------------------

export default function Page() {
  return <NotFoundView />;
}
