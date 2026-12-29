/* eslint-disable camelcase -- Backend schemas use snake_case. */
import { beforeEach, expect, it, mock } from 'bun:test'

import type { UserData } from '@/modules/auth/types'

import { useAuth } from '@/modules/auth/composables/useAuth'

const refresh = mock()
const state = {
	data: ref<null | UserData>(null),
	status: ref('pending'),
	error: ref<Error | null>(null),
	refresh,
}
beforeEach(() => {
	state.data.value = null
	state.status.value = 'pending'
	state.error.value = null
	refresh.mockReset().mockResolvedValue({ data: null, error: null })
	Object.assign(globalThis, { useQuery: () => state })
})
it('derives pending, guest, authenticated and error states', async () => {
	const auth = useAuth()
	expect(auth.authState.value).toBe('pending')
	state.status.value = 'success'
	expect(auth.authState.value).toBe('guest')
	state.data.value = {
		id: 'user-1',
		email: 'test@example.com',
		username: 'Tester',
		is_email_verified: true,
		avatar_url: null,
		oauth_provider: null,
	}
	expect(auth.authState.value).toBe('authenticated')
	refresh.mockResolvedValueOnce({ data: state.data.value, error: null })
	expect(await auth.getResolvedUser()).toEqual(state.data.value)
	expect(await auth.getResolvedUser()).toBeNull()
	const error = new Error('offline')
	state.error.value = error
	expect(auth.authState.value).toBe('error')
	refresh.mockResolvedValueOnce({ error })
	await expect(auth.getResolvedUser()).rejects.toBe(error)
})
