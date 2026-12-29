import * as zod from 'zod'

export const schema = zod.object({
	email: zod
		.string()
		.trim()
		.min(1, { message: 'This is required' })
		.email({ message: 'Invalid email' }),
	password: zod
		.string()
		.min(1, { message: 'This is required' })
		.min(8, { message: 'At least 8 symbols' }),
	username: zod.string().trim().min(1, { message: 'This is required' }),
})
export type SignupForm = zod.infer<typeof schema>
