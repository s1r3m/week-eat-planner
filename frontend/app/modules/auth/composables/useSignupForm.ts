import { registerMutation } from '@/modules/auth/api/authApi'
import { useAuthFormValidation } from '@/modules/auth/composables/useAuthFormValidation'
import { schema } from '@/modules/auth/schemas/signup'
import { getFormErrorMessage } from '@/modules/auth/utils/formError'

export const useSignupForm = () => {
	const form = reactive({ email: '', password: '', username: '' })

	const { clearError, errors, validate } = useAuthFormValidation(schema)
	const { isLoading, mutateAsync: request } = registerMutation()
	const serverError = ref<null | string>(null)

	const register = async () => {
		const data = validate(form)
		if (!data) return false
		serverError.value = null
		try {
			await request(data)
			return true
		} catch (error) {
			serverError.value = getFormErrorMessage(error)
			return false
		}
	}

	return { clearError, errors, form, isLoading, register, serverError }
}
