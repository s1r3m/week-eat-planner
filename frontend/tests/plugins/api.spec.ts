import { afterEach, expect, it, mock } from 'bun:test'

import apiPlugin from '@/plugins/api'

const originalSsr = process.env.SSR
afterEach(() => {
	if (originalSsr === undefined) delete process.env.SSR
	else process.env.SSR = originalSsr
})
it.each([
	[true, 'http://backend:8000', 'http://backend:8000'],
	[true, '', 'https://api.example.test'],
	[false, 'http://backend:8000', 'https://api.example.test'],
])(
	'configures the API client for the runtime',
	async (server, internalUrl, expected) => {
		if (server) process.env.SSR = '1'
		else delete process.env.SSR
		const api = mock()
		const create = mock()
		create.mockReturnValue(api)
		Object.assign(globalThis, {
			useRuntimeConfig: () => ({
				apiUrl: internalUrl,
				public: { apiUrl: 'https://api.example.test' },
			}),
			useRequestHeaders: () => ({}),
			$fetch: { create },
		})
		const result = await apiPlugin({} as Parameters<typeof apiPlugin>[0])
		expect(create).toHaveBeenCalledWith(
			expect.objectContaining({ baseURL: expected, credentials: 'include' }),
		)
		expect(result).toHaveProperty('provide.api', api)
	},
)
it.each([undefined, 'session=abc'])(
	'forwards a supplied cookie',
	async (cookie) => {
		let onRequest!: (context: { options: { headers: Headers } }) => void
		Object.assign(globalThis, {
			useRuntimeConfig: () => ({ apiUrl: '', public: { apiUrl: '/api' } }),
			useRequestHeaders: () => ({ cookie }),
			$fetch: {
				create: (options: { onRequest: typeof onRequest }) => {
					onRequest = options.onRequest
				},
			},
		})
		await apiPlugin({} as Parameters<typeof apiPlugin>[0])
		const headers = new Headers()
		onRequest({ options: { headers } })
		expect(headers.get('cookie')).toBe(cookie ?? null)
	},
)
