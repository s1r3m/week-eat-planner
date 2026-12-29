/* eslint-disable camelcase -- Backend schemas use snake_case. */
import { expect, it } from 'bun:test'

import type { WeekPreview } from '@/modules/weeks/types'

import { useGlobalToast } from '@/common/composables/useGlobalToast'
import { useSidebar } from '@/common/composables/useSidebar'
import { useMobileSidebar } from '@/modules/main/composables/useMobileSidebar'
import { useWeekCard } from '@/modules/weeks/composables/useWeekCard'
import { useWeekCreateDialog } from '@/modules/weeks/composables/useWeekCreateDialog'
import { useWeekDeleteDialog } from '@/modules/weeks/composables/useWeekDeleteDialog'

it('shares readonly sidebar state and toggles it', () => {
	const first = useSidebar()
	const second = useSidebar()
	expect(isReadonly(first.collapsed)).toBe(true)
	first.toggleCollapsed()
	expect(second.collapsed.value).toBe(true)
	second.toggleCollapsed()
	expect(first.collapsed.value).toBe(false)
})

it('shares open and close state for mobile navigation and week creation', () => {
	const mobile = useMobileSidebar()
	mobile.open()
	expect(useMobileSidebar().isOpen.value).toBe(true)
	mobile.close()
	expect(mobile.isOpen.value).toBe(false)
	const dialog = useWeekCreateDialog()
	dialog.open()
	expect(useWeekCreateDialog().isOpen.value).toBe(true)
	dialog.close()
	expect(dialog.isOpen.value).toBe(false)
})

it('shares only the identity of the selected week and clears it on close', () => {
	const dialog = useWeekDeleteDialog()
	dialog.open({ id: 'week-1', name: 'Week one' })
	expect(useWeekDeleteDialog().week.value).toEqual({
		id: 'week-1',
		name: 'Week one',
	})
	expect(isReadonly(dialog.week)).toBe(true)
	dialog.close()
	expect(dialog.week.value).toBeNull()
	expect(dialog.isOpen.value).toBe(false)
})

it('shares toast IDs and defaults across consumers and dismisses by ID', () => {
	const first = useGlobalToast()
	const second = useGlobalToast()
	first.show('Failed')
	second.show('Saved', 'success', 1000)
	expect(isReadonly(first.toasts)).toBe(true)
	expect(first.toasts.value).toEqual([
		{ id: 0, message: 'Failed', variant: 'error', duration: 5000 },
		{ id: 1, message: 'Saved', variant: 'success', duration: 1000 },
	])
	first.dismiss(0)
	expect(second.toasts.value.map((toast) => toast.id)).toEqual([1])
})

it('counts filled meal slots reactively', () => {
	const week = ref<WeekPreview>({
		id: 'week-1',
		name: 'Week',
		user_id: 'user-1',
		created_at: '2026-01-01T00:00:00Z',
		meal_slots: [
			{
				id: 'filled',
				day_of_week: 'MONDAY',
				meal_type: 'BREAKFAST',
				recipe_id: 'recipe-1',
			},
			{
				id: 'empty',
				day_of_week: 'MONDAY',
				meal_type: 'LUNCH',
				recipe_id: null,
			},
		],
	})
	const card = useWeekCard(week)
	expect(card.filled.value).toBe(1)
	expect(card.slotCount.value).toBe(2)
	expect(card.slots.value.map((slot) => slot.id)).toEqual(['filled', 'empty'])
	expect(card.notesCount).toBe(0)
	week.value.meal_slots = []
	expect(card.filled.value).toBe(0)
})
