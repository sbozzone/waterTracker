import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The repo root also has a package-lock.json (the React Native app), so Next
  // would otherwise infer the monorepo root as the file-tracing root and place
  // build output where Vercel can't find it (404). Pin tracing to this folder.
  outputFileTracingRoot: __dirname,
  // The repo root holds a React Native ESLint config; ESLint's directory
  // cascade would otherwise pull it (and its uninstalled plugins) into this
  // build on Vercel. Type-checking still runs and gates the build.
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
