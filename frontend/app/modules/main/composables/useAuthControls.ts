import { useAuth } from '@/modules/auth/composables/useAuth'

export const useAuthControls = () => {
	const { authState } = useAuth()
	const route = useRoute()
	const showLogin = computed(
		() => authState.value !== 'authenticated' && route.name !== 'login',
	)
	const showSignup = computed(
		() => authState.value !== 'authenticated' && route.name !== 'signup',
	)

	return { showLogin, showSignup }
}
