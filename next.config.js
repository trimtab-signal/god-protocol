/** @type {import('next').NextConfig} */
const nextConfig = {
  // G.O.D. Protocol Configuration
  // No external analytics allowed (Constitutional Prohibition)
  
  // WEBGL FIX: Disable Strict Mode in dev to prevent double-mounting
  // which causes WebGL context churn and "Context Lost" errors.
  // In production, React only mounts once regardless of this setting.
  reactStrictMode: false,
  
  // Transpile Three.js packages
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei'],
  
  // Webpack configuration for Three.js
  webpack: (config) => {
    config.externals = [...(config.externals || []), { canvas: 'canvas' }];
    return config;
  },
  
  // Headers for security
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;

