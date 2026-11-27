import { OAuthSuccessView } from "@/auth/view";

// ----------------------------------------------------------------------

export const metadata = { title: "Google OAuth", robots: { index: false, follow: false, nocache: true } };

export default function Page() {
  return <OAuthSuccessView />;
}
