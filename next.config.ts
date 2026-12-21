import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Preview imagery is served from Unsplash. When you upload Saildeck's own
    // photography to /public/images, swap the `image` fields in src/data/*.ts
    // to local paths and this remotePatterns block can be deleted.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
    formats: ["image/avif", "image/webp"],
    // Every `quality` value used anywhere in the app must be listed here —
    // Next.js 16 makes this mandatory and silently ignores unlisted values.
    qualities: [72, 75, 80],
  },
  poweredByHeader: false,
  compress: true,
  async redirects() {
    return [
      // The sample events page was retired; Sundown Society is the events page now.
      {
        source: "/events",
        destination: "/sundown-society",
        permanent: true,
      },
      // Management moved from under /about to the top level when it was
      // promoted into the main menu. Permanent redirects so the old URLs keep
      // whatever authority they had picked up.
      {
        source: "/about/management",
        destination: "/management",
        permanent: true,
      },
      {
        source: "/about/management/:slug",
        destination: "/management/:slug",
        permanent: true,
      },
      // The placeholder flagship was replaced by the real Princess 61 listing.
      {
        source: "/fleet/celestial-wave",
        destination: "/fleet/princess-61-luxury-motor-yacht-mumbai",
        permanent: true,
      },
      // Elysian Tide was renamed to Tara Sailing Catamaran Mumbai.
      {
        source: "/fleet/elysian-tide",
        destination: "/fleet/tara-sailing-catamaran-mumbai",
        permanent: true,
      },
      // Six listings retired to make room for new boats, with no direct
      // replacement — sent to the fleet listing rather than left as 404s so
      // any inbound links or search results still land somewhere useful.
      ...[
        "vanguard-serenity",
        "solstice-dream",
        "triton-odyssey",
        "mariners-haven",
        "luminous-horizon",
        "nautica-nova",
      ].map((slug) => ({
        source: `/fleet/${slug}`,
        destination: "/fleet",
        permanent: true,
      })),
      // Azure Horizon retired — real boats with genuine photography have
      // since taken her place in the fleet.
      {
        source: "/fleet/azure-horizon",
        destination: "/fleet",
        permanent: true,
      },
      // MAC 30 listing removed at the user's request, 2026-12-21.
      {
        source: "/fleet/mac-30-sailing-yacht-mumbai",
        destination: "/fleet",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
