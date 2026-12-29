import type { WeekPreview } from '@/modules/weeks/types'

export const useWeekCard = (week: MaybeRefOrGetter<WeekPreview>) => {
	const slots = computed(() => toValue(week).meal_slots ?? [])

	const slotCount = computed(() => slots.value.length)
	const filled = computed(
		() => slots.value.filter((s) => s.recipe_id !== null).length,
	)
	const notesCount = 0

	return { filled, slots, slotCount, notesCount }
}
