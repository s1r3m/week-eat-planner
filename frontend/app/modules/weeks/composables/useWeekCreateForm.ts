import { createWeekMutation } from '@/modules/weeks/api/weeksApi'
import { useWeekCreateDialog } from '@/modules/weeks/composables/useWeekCreateDialog'

export const useWeekCreateForm = () => {
	const { close, isOpen } = useWeekCreateDialog()
	const { mutate: create, isLoading } = createWeekMutation()
	const form = ref({ name: '' })
	const canSubmit = computed(
		() => Boolean(form.value.name.trim()) && !isLoading.value,
	)
	const submit = () => {
		if (!canSubmit.value) return
		create({ name: form.value.name.trim() })
		close()
		form.value = { name: '' }
	}
	return { canSubmit, form, isLoading, isOpen, submit }
}
