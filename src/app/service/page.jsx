import { getVendorServer } from "@/api/catalog.server";
import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { generateSEOMetadata } from "@/lib/seo/metadata";

import { ServiceView } from "@/sections/service";

// ----------------------------------------------------------------------

export async function generateMetadata() {
  const vendor = await getVendorServer();
  const name = vendor?.vendor_name || SITE_NAME_FALLBACK;
  return generateSEOMetadata({
    title: "Our Services",
    description: `Explore the services offered by ${name}, including online shopping, delivery and customer support.`,
    path: "/service",
    siteName: name,
  });
}

export default function ServicePage() {
  return <ServiceView />;
}
