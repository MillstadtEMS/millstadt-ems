import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { execFileSync } from "node:child_process";
import packageMetadata from "./package.json";
import { packagedRescueReady } from "./scripts/street-shift-rescue.mjs";

function resolveBuildRevision(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_BUILD_REVISION ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GITHUB_SHA;
  if (configured) return configured.slice(0, 8);

  try {
    return execFileSync("git", ["rev-parse", "--short=8", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "local";
  }
}

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  serverExternalPackages: ["node-ical", "pdfjs-dist"],
  env: {
    // Verify the signed package at build time. Importing the verifier in
    // the route bundles the entire public game into the server function.
    DISTRICT39_PACKAGED_RESCUE: packagedRescueReady() ? "1" : "0",
    NEXT_PUBLIC_SITE_RELEASE_VERSION: packageMetadata.version,
    NEXT_PUBLIC_SITE_BUILD_REVISION: resolveBuildRevision(),
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "api.weather.gov" },
      // Vercel Blob storage — profile photos + form PDFs + media live here.
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(), payment=(), interest-cohort=()" },
        ],
      },
    ];
  },
};

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) {
    // Also enforce protection when a deploy invokes next build directly.
    for (const script of ["protect-public-form-contract.mjs", "protect-public-form-files.mjs"]) {
      execFileSync(process.execPath, [`scripts/${script}`], { stdio: "inherit" });
    }
  }
  return nextConfig;
}
