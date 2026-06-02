/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow importing the shared, pure-TS domain logic from ../src.
  experimental: {
    externalDir: true,
  },
  // The repo root holds a React Native ESLint config; ESLint's directory
  // cascade would otherwise pull it (and its uninstalled plugins) into this
  // build on Vercel. Type-checking still runs and gates the build.
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
