import { expect, it } from 'bun:test'
import { z } from 'zod'

import { useAuthFormValidation } from '@/modules/auth/composables/useAuthFormValidation'
import { schema as loginSchema } from '@/modules/auth/schemas/login'
import { schema as signupSchema } from '@/modules/auth/schemas/signup'

it('validates and normalizes login values', () => {
	const validation = useAuthFormValidation(loginSchema)
	expect(
		validation.validate({ email: ' test@example.com ', password: 'password' }),
	).toEqual({ email: 'test@example.com', password: 'password' })
	expect(validation.errors.value).toEqual({})
})
it('shows field errors and clears them when edited or validated again', () => {
	const validation = useAuthFormValidation(signupSchema)
	expect(
		validation.validate({ email: 'invalid', password: 'short', username: ' ' }),
	).toBeNull()
	expect(validation.errors.value).toEqual({
		email: 'Invalid email',
		password: 'At least 8 symbols',
		username: 'This is required',
	})
	validation.clearError('email')
	expect(validation.errors.value.email).toBeUndefined()
	expect(
		validation.validate({
			email: ' test@example.com ',
			password: 'password',
			username: ' tester ',
		}),
	).toEqual({
		email: 'test@example.com',
		password: 'password',
		username: 'tester',
	})
	expect(validation.errors.value).toEqual({})
})
it('ignores schema errors without a field path', () => {
	const schema = z.object({ name: z.string() }).refine(() => false)
	const validation = useAuthFormValidation(schema)
	expect(validation.validate({ name: 'test' })).toBeNull()
	expect(validation.errors.value).toEqual({})
})
it.each(['', ' ', 'invalid'])('rejects invalid emails: %s', (email) => {
	expect(loginSchema.safeParse({ email, password: 'password' }).success).toBe(
		false,
	)
})
