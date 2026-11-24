import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Experimental: lets a project's drawing glide from the list to its page. Next advises against it in
  // production, so remove this flag if a Next update breaks navigation.
  experimental: { viewTransition: true },
};

export default nextConfig;
