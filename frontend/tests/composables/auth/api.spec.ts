/* eslint-disable camelcase -- Backend schemas use snake_case. */
import { beforeEach, expect, it, mock } from 'bun:test'
import assert from 'node:assert/strict'
import { FetchError } from 'ofetch'

import type {
	LoginPayload,
	SignupPayload,
	UserData,
} from '@/modules/auth/types'

import {
	getUser,
	loginMutation,
	logoutMutation,
	registerMutation,
} from '@/modules/auth/api/authApi'
import { AUTH_KEY } from '@/modules/auth/constants'

const api = mock()
const setQueryData = mock()
const invalidateQueries = mock()
const user: UserData = {
	id: 'user-1',
	email: 'test@example.com',
	username: 'Tester',
	is_email_verified: true,
	avatar_url: null,
	oauth_provider: null,
}
interface MutationOptions {
	mutation: (body?: LoginPayload | SignupPayload) => Promise<unknown>
	onSettled: () => void
	onSuccess: (user: UserData) => void
}
interface QueryOptions {
	key: readonly string[]
	query: () => Promise<unknown>
}
const queryHook = mock((options: QueryOptions) => options)
const mutationHook = mock((options: MutationOptions) => options)

beforeEach(() => {
	queryHook.mockClear()
	mutationHook.mockClear()
	api.mockReset().mockResolvedValue(user)
	setQueryData.mockReset()
	invalidateQueries.mockReset()
	Object.assign(globalThis, {
		useNuxtApp: () => ({ $api: api }),
		useQueryCache: () => ({ setQueryData, invalidateQueries }),
		useQuery: queryHook,
		useMutation: mutationHook,
	})
})
it('fetches the current user and treats a fetch-level 401 as a guest', async () => {
	getUser()
	const query = queryHook.mock.calls[0]?.[0]
	assert.ok(query)
	expect(query.key).toEqual(AUTH_KEY.user())
	expect(await query.query()).toEqual(user)
	expect(api).toHaveBeenCalledWith('/user')
	const unauthorized = Object.assign(new FetchError('Unauthorized'), {
		response: { status: 401 },
	})
	api.mockRejectedValueOnce(unauthorized)
	expect(await query.query()).toBeNull()
	const error = new Error('offline')
	api.mockRejectedValueOnce(error)
	await expect(query.query()).rejects.toBe(error)
})
it.each([
	[
		loginMutation,
		'/auth/login',
		{ email: 'test@example.com', password: 'password123' },
	],
	[
		registerMutation,
		'/auth/signup',
		{ email: 'test@example.com', password: 'password123', username: 'Tester' },
	],
] as const)(
	'stores the returned user after authentication',
	async (create, path, body) => {
		create()
		const mutation = mutationHook.mock.calls[0]?.[0]
		assert.ok(mutation)
		expect(await mutation.mutation(body)).toEqual(user)
		expect(api).toHaveBeenCalledWith(path, { method: 'POST', body })
		mutation.onSuccess(user)
		expect(setQueryData).toHaveBeenCalledWith(AUTH_KEY.user(), user)
	},
)
it('invalidates the user query when logout settles', async () => {
	logoutMutation()
	const mutation = mutationHook.mock.calls[0]?.[0]
	assert.ok(mutation)
	await mutation.mutation()
	expect(api).toHaveBeenCalledWith('/auth/logout', { method: 'POST' })
	mutation.onSettled()
	expect(invalidateQueries).toHaveBeenCalledWith({ key: AUTH_KEY.user() })
})
