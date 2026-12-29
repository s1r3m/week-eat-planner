import * as z from 'zod'

export const schema = z.object({
	email: z
		.string()
		.trim()
		.min(1, { message: 'This is required' })
		.email({ message: 'Invalid email' }),
	password: z
		.string()
		.min(1, { message: 'This is required' })
		.min(8, { message: 'At least 8 symbols' }),
})

export type LoginForm = z.infer<typeof schema>
