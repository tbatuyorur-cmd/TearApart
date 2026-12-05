import type { NextConfig } from 'next';

// shortcut: CORS her kaynağa açık. Giriş/çerez olmadığı için risk düşük; Supabase Auth eklenince
// yalnızca frontend'in adresine izin verilir (FRONTEND_ORIGIN).
const config: NextConfig = {
  async headers() {
    return [{
      source: '/api/:path*',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: process.env.FRONTEND_ORIGIN ?? '*' },
        { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
        { key: 'Access-Control-Allow-Headers', value: 'Content-Type' },
      ],
    }];
  },
};

export default config;
