import { notFound } from "next/navigation";

import { ServiceDetailView } from "@/sections/service/view/service-detail-view";
import { SwrFallback } from "@/components/seo/swr-fallback";

import { getServicesServer, getVendorServer } from "@/api/catalog.server";
import { endpoints } from "@/api/endpoints";

import { SITE_NAME_FALLBACK } from "@/lib/seo/config";
import { JsonLd } from "@/lib/seo/json-ld";
import { generateSEOMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/schema";

export const revalidate = 300;

// ----------------------------------------------------------------------

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [services, vendor] = await Promise.all([getServicesServer(), getVendorServer()]);
  const service = services.find((s) => s.slug === slug);

  if (!service) return { title: "Service not found", robots: { index: false, follow: false } };

  return generateSEOMetadata({
    title: service.title,
    description: service.short_description || service.description,
    path: `/service/${slug}`,
    siteName: vendor?.vendor_name || SITE_NAME_FALLBACK,
  });
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const services = await getServicesServer();
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  return (
    <>
      <JsonLd
        data={generateBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Services", path: "/service" },
          { name: service.title, path: `/service/${slug}` },
        ])}
      />
      <SwrFallback fallback={{ [endpoints.service.list]: { data: services } }}>
        <ServiceDetailView slug={slug} />
      </SwrFallback>
    </>
  );
}
