import { getUser, logoutMutation } from '@/modules/auth/api/authApi'

export const useUserMenu = (onNavigate: () => void) => {
	const { data: user } = getUser()
	const { isLoading, mutateAsync: logout } = logoutMutation()
	const onLogout = async () => {
		try {
			await logout()
			onNavigate()
			navigateTo({ name: 'index' })
		} catch {
			// The user menu keeps the current page when logout fails.
		}
	}
	return { user, isLoading, onLogout }
}
