import type { input, output, ZodTypeAny } from 'zod'

export const useAuthFormValidation = <S extends ZodTypeAny>(schema: S) => {
	type Field = Extract<keyof input<S>, string>
	const errors = ref<Partial<Record<Field, string>>>({})

	const validate = (form: input<S>): null | output<S> => {
		errors.value = {}
		const result = schema.safeParse(form)
		if (result.success) return result.data

		errors.value = Object.fromEntries(
			result.error.issues
				.filter((issue) => typeof issue.path[0] === 'string')
				.map((issue) => [issue.path[0], issue.message]),
		)
		return null
	}

	const clearError = (field: Field) => {
		errors.value = { ...errors.value, [field]: undefined }
	}

	return { clearError, errors, validate }
}
