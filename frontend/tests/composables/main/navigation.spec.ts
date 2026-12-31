/* eslint-disable camelcase -- Backend schemas use snake_case. */
import { beforeEach, expect, it, mock } from 'bun:test'

import type { UserData } from '@/modules/auth/types'

import { useAppNavigation } from '@/modules/main/composables/useAppNavigation'
import { useAuthControls } from '@/modules/main/composables/useAuthControls'
import { useUserMenu } from '@/modules/main/composables/useUserMenu'

const logout = mock()
const onNavigate = mock()
const route = reactive({ name: 'index' })
const user: UserData = {
	id: 'user-1',
	email: 'test@example.com',
	username: 'Tester',
	is_email_verified: true,
	avatar_url: null,
	oauth_provider: null,
}
const query = {
	data: ref<null | UserData>(null),
	status: ref('success'),
	error: ref(null),
	refresh: mock(),
}
beforeEach(() => {
	logout.mockReset().mockResolvedValue(null)
	onNavigate.mockReset()
	route.name = 'index'
	query.data.value = null
	Object.assign(globalThis, {
		useQuery: () => query,
		useRoute: () => route,
		useMutation: () => ({ mutateAsync: logout, isLoading: ref(false) }),
	})
})
it('provides the application navigation links', () => {
	const { navLinks } = useAppNavigation()
	expect(navLinks.value).toEqual([
		{
			icon: 'lucide:calendar-days',
			title: 'My Weeks',
			to: 'my-weeks',
		},
		{
			icon: 'lucide:utensils',
			title: 'My Recipes',
			to: 'my-recipes',
		},
	])
})
it('shows only guest controls for routes that are not the current guest route', () => {
	const controls = useAuthControls()
	expect(controls.showLogin.value).toBe(true)
	route.name = 'login'
	expect(controls.showLogin.value).toBe(false)
	route.name = 'signup'
	expect(controls.showSignup.value).toBe(false)
	query.data.value = user
})
it.each([false, true])(
	'the user menu navigates only after successful logout: failure=%s',
	async (fails) => {
		query.data.value = user
		if (fails) logout.mockRejectedValueOnce(new Error('offline'))
		const menu = useUserMenu(onNavigate)
		expect(menu.user.value).toEqual(user)
		await menu.onLogout()
		expect(onNavigate.mock.calls.length).toBe(fails ? 0 : 1)
	},
)
