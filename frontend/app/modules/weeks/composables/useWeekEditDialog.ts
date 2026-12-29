import type { SelectedWeek } from '@/modules/weeks/types'

export const useWeekEditDialog = () => {
	const week = useState<null | SelectedWeek>(
		'week-edit-dialog:week',
		() => null,
	)
	const isOpen = useState<boolean>('week-edit-dialog-open', () => false)

	const open = ({ id, name }: SelectedWeek) => {
		week.value = { id, name }
		isOpen.value = true
	}

	const close = () => {
		isOpen.value = false
	}

	return { close, isOpen, open, week: readonly(week) }
}
