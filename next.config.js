/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: '/v4', destination: '/', permanent: false }];
  },
};

module.exports = nextConfig;
