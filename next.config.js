/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['pg'],
    turbo: {
      rules: {
        '*.node': {
          browser: false,
          node: true
        }
      }
    }
  },
}

module.exports = nextConfig