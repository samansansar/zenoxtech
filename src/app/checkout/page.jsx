import { CheckoutView } from "@/sections/checkout/view/checkout-view";

// ----------------------------------------------------------------------

export const metadata = { title: "Checkout", robots: { index: false, follow: false, nocache: true } };

export default function Page() {
    return <CheckoutView />;
}
