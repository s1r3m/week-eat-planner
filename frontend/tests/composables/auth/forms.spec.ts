import { beforeEach, expect, it, mock } from 'bun:test'

import { useLoginForm } from '@/modules/auth/composables/useLoginForm'
import { useSignupForm } from '@/modules/auth/composables/useSignupForm'

const request = mock()
const loading = ref(false)
beforeEach(() => {
	request.mockReset().mockResolvedValue({})
	loading.value = false
	Object.assign(globalThis, {
		useMutation: () => ({ mutateAsync: request, isLoading: loading }),
	})
})
it('validates login before sending credentials', async () => {
	const login = useLoginForm()
	expect(await login.login()).toBe(false)
	expect(request).not.toHaveBeenCalled()
	login.clearError('password')
	expect(login.errors.value.password).toBeUndefined()
	login.form.email = ' test@example.com '
	login.form.password = 'password123'
	expect(await login.login()).toBe(true)
	expect(request).toHaveBeenCalledWith({
		email: 'test@example.com',
		password: 'password123',
	})
	loading.value = true
	expect(login.isLoading.value).toBe(true)
})
it.each([
	[{ data: { detail: 'Invalid credentials' } }, 'Invalid credentials'],
	[new Error('offline'), 'Something went wrong'],
])(
	'shows login failures, clears the password, and allows retry',
	async (error, message) => {
		const login = useLoginForm()
		Object.assign(login.form, {
			email: 'test@example.com',
			password: 'password123',
		})
		request.mockRejectedValueOnce(error)
		expect(await login.login()).toBe(false)
		expect(login.form.password).toBe('')
		expect(login.serverError.value).toBe(message)
		login.form.password = 'password123'
		expect(await login.login()).toBe(true)
		expect(login.serverError.value).toBeNull()
	},
)
it('validates and normalizes signup values', async () => {
	const signup = useSignupForm()
	expect(await signup.register()).toBe(false)
	expect(request).not.toHaveBeenCalled()
	signup.clearError('username')
	expect(signup.errors.value.username).toBeUndefined()
	Object.assign(signup.form, {
		email: ' test@example.com ',
		password: 'password123',
		username: ' tester ',
	})
	expect(await signup.register()).toBe(true)
	expect(request).toHaveBeenCalledWith({
		email: 'test@example.com',
		password: 'password123',
		username: 'tester',
	})
})
it('keeps the signup draft after a server error and clears that error on retry', async () => {
	const signup = useSignupForm()
	Object.assign(signup.form, {
		email: 'test@example.com',
		password: 'password123',
		username: 'tester',
	})
	request.mockRejectedValueOnce({ data: { detail: 'Email taken' } })
	expect(await signup.register()).toBe(false)
	expect(signup.serverError.value).toBe('Email taken')
	expect(signup.form.password).toBe('password123')
	expect(await signup.register()).toBe(true)
	expect(signup.serverError.value).toBeNull()
})
