import { beforeEach, expect, it, mock } from 'bun:test'

import auth from '@/core/router/middleware/auth.global'

const refresh = mock()
beforeEach(() => {
	refresh.mockReset().mockResolvedValue({ data: null, error: null })
	Object.assign(globalThis, {
		useQuery: () => ({
			data: ref(null),
			status: ref('success'),
			error: ref(null),
			refresh,
		}),
		createError: (error: { status: number; statusText: string }) =>
			Object.assign(new Error(error.statusText), error),
	})
})
const route = (
	access: 'guest' | 'public' | 'required',
	shouldRedirectAuthenticated = false,
): Parameters<typeof auth>[0] => ({
	path: '/target',
	fullPath: '/target?view=grid#top',
	meta: { auth: access, redirectAuthenticated: shouldRedirectAuthenticated },
	name: undefined,
	matched: [],
	query: {},
	params: {},
	hash: '',
	redirectedFrom: undefined,
})
it('skips public pages without requesting the user', async () => {
	await auth(route('public'), route('public'))
	expect(refresh).not.toHaveBeenCalled()
})
it('redirects guests to login while preserving the original URL', async () => {
	await auth(route('required'), route('public'))
	expect(navigateTo).toHaveBeenCalledWith({
		name: 'login',
		query: { redirect: '/target?view=grid#top' },
	})
})
it.each(['guest', 'public'] as const)(
	'redirects authenticated users away from %s routes when requested',
	async (access) => {
		refresh.mockResolvedValueOnce({ data: { id: 'user-1' }, error: null })
		await auth(route(access, true), route('public'))
		expect(navigateTo).toHaveBeenCalledWith({ name: 'my-weeks' })
	},
)
it('keeps guests on guest-only pages', async () => {
	await auth(route('guest'), route('public'))
	expect(navigateTo).not.toHaveBeenCalled()
})
it('reports session lookup failures for protected routes', async () => {
	refresh.mockResolvedValueOnce({ error: new Error('offline') })
	await expect(auth(route('required'), route('public'))).rejects.toMatchObject({
		status: 503,
	})
})
it('logs lookup failures for pages that remain public', async () => {
	const error = new Error('offline')
	refresh.mockResolvedValueOnce({ error })
	const log = mock()
	const original = console.error
	console.error = log
	try {
		await auth(route('public', true), route('public'))
		expect(log).toHaveBeenCalledWith('An error during GET /user', error)
	} finally {
		console.error = original
	}
})
