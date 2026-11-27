import { getVendorServer } from "@/api/catalog.server";
import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { generateSEOMetadata } from "@/lib/seo/metadata";
import { ContactView } from '@/sections/contact/view';

export async function generateMetadata() {
  const vendor = await getVendorServer();
  const name = vendor?.vendor_name || SITE_NAME_FALLBACK;
  const bits = [vendor?.address, vendor?.contact_info ? `Phone: ${vendor.contact_info}` : null].filter(Boolean).join(". ");
  return generateSEOMetadata({
    title: "Contact Us",
    description: `Contact ${name} for product enquiries, orders and support.${bits ? ` ${bits}.` : ""}`,
    path: "/contact-us",
    siteName: name,
  });
}
export default function Page() {
    return (
        <>
            <ContactView />
        </>
    );
}
