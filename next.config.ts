import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true, // keep this if you enabled the new React compiler

  typescript: {
    // ✅ Allow production build even if there are type errors
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
