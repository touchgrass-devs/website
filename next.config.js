/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: '/', destination: '/v3', permanent: false }];
  },
};

module.exports = nextConfig;
