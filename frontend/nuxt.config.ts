export default defineNuxtConfig({
	app: {
		head: {
			htmlAttrs: { lang: 'en' },
			title: 'Week Eat Planner :: dev',
		},
		pageTransition: {
			name: 'fade',
			mode: 'out-in',
		},
		layoutTransition: {
			name: 'fade',
			mode: 'out-in',
		},
	},

	compatibilityDate: '2025-07-15',

	css: ['@fontsource-variable/manrope', '@/core/assets/styles/main.css'],

	devtools: { enabled: true },

	dir: {
		assets: '~~/app/core/assets',
		layouts: '~~/app/core/layouts',
		middleware: '~~/app/core/router/middleware',
	},

	imports: {
		dirs: [],
		scan: false,
	},
	modules: [
		'@nuxt/eslint',
		'@pinia/nuxt',
		'@pinia/colada-nuxt',
		'@nuxt/icon',
		'@nuxtjs/color-mode',
		'nuxt-open-fetch',
	],

	colorMode: { classSuffix: '', storageKey: 'wep-theme' },

	nitro: {
		devProxy: {
			'/backend-api': {
				changeOrigin: true,
				cookieDomainRewrite: '',
				target: process.env.NUXT_PUBLIC_API_URL,
			},
		},
	},

	openFetch: {
		clients: {
			baseApi: {
				baseURL: process.env.NUXT_PUBLIC_API_URL,
				schema:
					process.env.NUXT_OPENAPI_SCHEMA ||
					'http://localhost:8000/openapi.json',
			},
		},
		disableNuxtPlugin: true,
	},

	postcss: {
		plugins: {
			'@csstools/postcss-global-data': {
				files: ['app/core/assets/styles/foundation/media.css'],
			},
			'postcss-custom-media': {},
			'postcss-mixins': {
				mixinsFiles: ['app/core/assets/styles/foundation/mixins.css'],
			},
		},
	},

	runtimeConfig: {
		apiUrl: '',
		public: {
			apiUrl: process.env.NUXT_PUBLIC_API_URL,
		},
	},

	vite: {
		optimizeDeps: {
			include: ['@vue/devtools-core', '@vue/devtools-kit', 'reka-ui'],
		},
	},
})
