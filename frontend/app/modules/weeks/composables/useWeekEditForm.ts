import { editWeekMutation } from '@/modules/weeks/api/weeksApi'
import { useWeekEditDialog } from '@/modules/weeks/composables/useWeekEditDialog'

export const useWeekEditForm = () => {
	const { close, isOpen, week } = useWeekEditDialog()
	const { mutate: edit, isLoading } = editWeekMutation()

	const form = ref({ name: '' })

	watch([isOpen, week], ([open, selectedWeek]) => {
		if (open && selectedWeek) form.value = { name: selectedWeek.name }
	})

	const canSubmit = computed(
		() => Boolean(form.value.name.trim()) && !isLoading.value,
	)

	const submit = () => {
		if (!canSubmit.value || !week.value) return
		edit({ weekId: week.value.id, body: { name: form.value.name.trim() } })
		close()
		form.value = { name: '' }
	}

	return { canSubmit, form, isLoading, isOpen, submit, week: readonly(week) }
}
