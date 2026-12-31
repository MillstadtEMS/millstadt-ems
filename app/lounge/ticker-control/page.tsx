import type { Metadata, Viewport } from "next";
import { currentEmployee } from "@/lib/lounge/auth";
import { tickerAccessFor } from "@/lib/lounge/ticker-access";
import { listCredentialsForEmployee } from "@/lib/lounge/webauthn";
import TickerControlClient, {
  TickerControlDenied,
  TickerControlLogin,
} from "./TickerControlClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ticker Control",
  robots: "noindex,nofollow",
  manifest: "/lounge/ticker-control.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Ticker Control",
  },
  icons: {
    apple: "/images/millstadt-ems/pwa-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#000000",
  viewportFit: "cover",
};

export default async function TickerControlPage() {
  const me = await currentEmployee();
  if (!me) return <TickerControlLogin />;
  if (!(await tickerAccessFor(me))) return <TickerControlDenied />;
  const passkeys = await listCredentialsForEmployee(me.id);
  return <TickerControlClient firstName={me.firstName} hasPasskey={passkeys.length > 0} />;
}
