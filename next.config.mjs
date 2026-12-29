/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep the project root here when a parent folder also has a lockfile.
  turbopack: { root: import.meta.dirname },
  // The image optimizer reads the files without the site password, so the lock in src/proxy.ts stops it.
  // Remove this line together with the lock.
  images: { unoptimized: true },
};

export default nextConfig;
