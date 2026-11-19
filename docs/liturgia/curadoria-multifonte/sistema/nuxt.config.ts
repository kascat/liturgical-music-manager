export default defineNuxtConfig({
  devtools: { enabled: false },

  app: {
    head: {
      htmlAttrs: {
        lang: 'pt-BR'
      },
      meta: [
        {
          'http-equiv': 'Content-Language',
          content: 'pt-BR'
        }
      ]
    }
  },

  css: ['~/assets/css/main.css'],

  modules: [
    '@nuxt/ui',
    '@nuxtjs/tailwindcss',
    '@nuxt/icon',
  ],

  icon: {
    clientBundle: {
      scan: true,
      includeCustomCollections: true,
    },
  },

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
      appName: 'Canto Sacro',
    },
  },

  nitro: {},

  typescript: {
    strict: false,
  },

  compatibilityDate: '2024-07-30',
})
