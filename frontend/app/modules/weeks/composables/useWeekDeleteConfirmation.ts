import { deleteWeekMutation } from '@/modules/weeks/api/weeksApi'
import { useWeekDeleteDialog } from '@/modules/weeks/composables/useWeekDeleteDialog'

export const useWeekDeleteConfirmation = () => {
	const { close, isOpen, week } = useWeekDeleteDialog()
	const { mutate: remove, isLoading } = deleteWeekMutation()
	const confirm = async () => {
		if (!week.value) return
		remove(week.value.id)
		close()
		await navigateTo({ name: 'my-weeks' })
	}
	return { confirm, isLoading, isOpen, week }
}
