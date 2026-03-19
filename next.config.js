/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    serverComponentsExternalPackages: ['dockerode', 'systeminformation', 'ssh2', 'bcryptjs'],
  },
}

module.exports = nextConfig
