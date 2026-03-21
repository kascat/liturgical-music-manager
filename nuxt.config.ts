export default defineNuxtConfig({
  devtools: { enabled: false },

  css: ['~/assets/css/main.css'],

  modules: [
    '@nuxt/ui',
    '@nuxtjs/tailwindcss',
  ],

  ui: {
    global: true,
  },

  experimental: {
    appManifest: false,
  },

  runtimeConfig: {
    jwtSecret: process.env.JWT_SECRET || 'change-me-in-production',
    databaseUrl: process.env.DATABASE_URL || 'file:./data/liturgy.db',
    public: {
      appName: 'Cantos Litúrgicos',
    },
  },

  nitro: {},

  typescript: {
    strict: false,
  },

  compatibilityDate: '2024-07-30',
})
