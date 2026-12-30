import type { NavLink } from '@/modules/main/types'

export const useAppNavigation = () => {
	const navLinks = computed<NavLink[]>(() => [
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

	return { navLinks }
}
