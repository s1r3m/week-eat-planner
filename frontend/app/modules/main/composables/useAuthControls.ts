import { useGlobalToast } from '@/common/composables/useGlobalToast'
import { logoutMutation } from '@/modules/auth/api/authApi'
import { useAuth } from '@/modules/auth/composables/useAuth'

export const useAuthControls = (onNavigate: () => void) => {
	const { mutateAsync: logout, isLoading } = logoutMutation()
	const { authState } = useAuth()
	const { show } = useGlobalToast()
	const route = useRoute()
	const showLogin = computed(
		() => authState.value !== 'authenticated' && route.name !== 'login',
	)
	const showSignup = computed(
		() => authState.value !== 'authenticated' && route.name !== 'signup',
	)
	const showLogout = computed(() => authState.value === 'authenticated')
	const navigate = async (name: string) => {
		await navigateTo({ name })
		onNavigate()
	}
	const onLogout = async () => {
		try {
			await logout()
		} catch (error) {
			console.error('Error during logout:', error)
			show('Error during logout')
		} finally {
			await navigate('index')
		}
	}
	return { isLoading, showLogin, showSignup, showLogout, navigate, onLogout }
}
