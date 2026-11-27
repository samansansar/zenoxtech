import { getVendorServer } from "@/api/catalog.server";
import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { generateSEOMetadata } from "@/lib/seo/metadata";
import { AboutUsView } from "@/sections/about-us";

// ----------------------------------------------------------------------

export async function generateMetadata() {
  const vendor = await getVendorServer();
  const name = vendor?.vendor_name || SITE_NAME_FALLBACK;
  const where = vendor?.address ? ` in ${vendor.address}` : " in Nepal";
  return generateSEOMetadata({
    title: "About Us",
    description: `Learn about ${name}, an online electronics and computer accessories store${where}. Find out who we are and what we sell.`,
    path: "/about-us",
    siteName: name,
  });
}

// ----------------------------------------------------------------------

export default async function AboutUsPage() {
  return <AboutUsView />;
}
