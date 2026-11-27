import { getVendorServer } from "@/api/catalog.server";
import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { generateSEOMetadata } from "@/lib/seo/metadata";
import { BlogView } from "@/sections/blog/view";

// ----------------------------------------------------------------------

export async function generateMetadata() {
  const vendor = await getVendorServer();
  const name = vendor?.vendor_name || SITE_NAME_FALLBACK;
  return generateSEOMetadata({
    title: "Blog - Buying Guides & Tech Tips",
    description: `Read buying guides, tips and updates on laptops, gadgets and computer accessories from ${name}.`,
    path: "/blog",
    siteName: name,
  });
}

// ----------------------------------------------------------------------

export default function Page() {
  return <BlogView />;
}
