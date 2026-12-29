import { loginMutation } from '@/modules/auth/api/authApi'
import { useAuthFormValidation } from '@/modules/auth/composables/useAuthFormValidation'
import { schema } from '@/modules/auth/schemas/login'
import { getFormErrorMessage } from '@/modules/auth/utils/formError'

export const useLoginForm = () => {
	const form = reactive({ email: '', password: '' })
	const { clearError, errors, validate } = useAuthFormValidation(schema)
	const { isLoading, mutateAsync: request } = loginMutation()
	const serverError = ref<null | string>(null)

	const login = async () => {
		const data = validate(form)
		if (!data) return false
		serverError.value = null
		try {
			await request(data)
			return true
		} catch (error) {
			form.password = ''
			serverError.value = getFormErrorMessage(error)
			return false
		}
	}

	return { clearError, errors, form, isLoading, login, serverError }
}
