"use client";

import dynamic from "next/dynamic";
import { isGameStage } from "@/lib/ems-arcade/rules";
import { usePathname } from "next/navigation";
import { useWinterTheme } from "@/lib/seasonal/useWinterTheme";
import { useDeviceMarker } from "@/lib/device/profile";
import { allowsWinterRoom } from "@/lib/seasonal/winterRoom";

// Hold the space below the lights while the dynamic room and its CSS arrive.
// No artwork, media or scene styles load on ordinary visits.
function RoomSpace() {
  const pathname = usePathname() ?? "";
  if (!allowsWinterRoom(pathname) || process.env.NEXT_PUBLIC_WINTER_SOUNDTRACK_PATH) return null;
  return <div aria-hidden="true" className="h-[clamp(76px,25vw,124px)] min-[701px]:h-[200px]" />;
}

// Keep service content and its state mounted when the Chicago season changes.
// Each decorative slot loads only when that slot is actually in use.
const WinterLivingRoom = dynamic(() => import("./WinterLivingRoom"), { ssr: false, loading: RoomSpace });
const WinterTrinketHunt = dynamic(() => import("./WinterTrinketHunt"), { ssr: false });
const WinterSnowballAmbush = dynamic(() => import("./WinterSnowballAmbush"), { ssr: false });
const WinterSnowballFight = dynamic(() => import("./WinterSnowballFight"), { ssr: false });
const WinterPageSurprises = dynamic(() => import("./WinterPageSurprises"), { ssr: false });
const WinterStreetParade = dynamic(() => import("./WinterStreetParade"), { ssr: false });
const WinterRoofline = dynamic(() => import("./WinterRoofline"), { ssr: false });
const WinterTimeoutButton = dynamic(() => import("./WinterTimeoutButton"), { ssr: false });

export default function SiteShell({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  const winter = useWinterTheme() && pathname !== "/games";
  useDeviceMarker();
  // The full-screen monitor owns its audio, focus and pause lifecycle.
  if (pathname === "/games/lead-ii") return children;

  // Routes that render their own full chrome (their own header/sidebar) and
  // must NOT also get the public site header. /admin uses the same LoungeShell
  // as /lounge, so it belongs here too — otherwise the global CAD ticker +
  // weather nav stacks on top of the lounge sidebar and overlaps page content.
  const standalone =
    pathname.startsWith("/truckcheck") ||
    pathname.startsWith("/inventory") ||
    pathname.startsWith("/lounge") ||
    pathname.startsWith("/admin") ||
    pathname === "/board" || pathname.startsWith("/board/");

  if (isGameStage(pathname)) return <div role="main" id="main-content" tabIndex={-1}>{children}</div>;

  // Kids Club supplies its own family navigation. Keep live call information,
  // video players and seasonal games separate from the pretend dispatches.
  if (pathname === "/kids-club" || pathname.startsWith("/kids-club/")) {
    return <main id="main-content" tabIndex={-1} className="flex-1 w-full">{children}</main>;
  }

  // The station TV (/station) is one hands-free screen that composes its own scene (the lights, the
  // living room, the village, the snowball fight and the drive-by): no ticker, header, footer, Time
  // Out sign, page surprises or trinkets.
  if (pathname === "/station" || pathname.startsWith("/station/")) {
    return <main className="mems-station flex-1 w-full">{children}</main>;
  }

  // The public game owns the viewport and sound. Keep other games and
  // seasonal overlays out of its touch area, including on pause and scores.
  if (pathname === "/games/medic-munch") {
    return <main className="flex-1 w-full overflow-x-clip">{children}</main>;
  }

  const ambush = winter && <WinterSnowballAmbush key={pathname} pathname={pathname} />;

  if (standalone) {
    return (
      <main className="mems-standalone flex-1 w-full overflow-x-hidden" style={{ paddingTop: 0 }}>
        {ambush}
        {winter && <WinterRoofline standalone />}
        {/* Staff pages have no candy-cane ribbon, so Time Out docks in the corner instead. */}
        {winter && <WinterTimeoutButton floating />}
        {winter && <WinterStreetParade pathname={pathname} compact />}
        {children}
      </main>
    );
  }

  return (
    <>
      {ambush}
      <a href="#main-content" className="mems-skip">Skip to main content</a>
      {header}
      <main
        id="main-content" tabIndex={-1}
        className="flex-1 w-full overflow-x-hidden mems-main-pad"
        style={{ paddingTop: "var(--public-header-height, 132px)" }}
      >
        {winter && <WinterLivingRoom />}
        {children}
      </main>
      {winter && <WinterPageSurprises pathname={pathname} />}
      {winter && <WinterTrinketHunt pathname={pathname} />}
      {/* Public pages only: the staff tools (lounge, admin, inventory, truck check, board) stay calm. */}
      {winter && <WinterSnowballFight />}
      {footer}
    </>
  );
}
