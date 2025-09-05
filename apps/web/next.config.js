/** @type {import('next').NextConfig} */
const path = require('path')

const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@azure/msal-node']
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@/lib': path.resolve(__dirname, '../../lib')
    }
    return config
  }
}

module.exports = nextConfig
