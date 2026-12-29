/* eslint-disable camelcase -- API schemas use snake_case fields. */
import { expect, it } from 'vitest'

import type { WeekPreview } from '@/modules/weeks/types'

import { useWeekCard } from '@/modules/weeks/composables/useWeekCard'

import { mountComposable } from '../../helpers/composable'
import { week } from '../../helpers/fixtures'

it('normalizes missing meal slots and counts filled slots', () => {
	const preview: WeekPreview = {
		...week(),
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
	}
	const { result } = mountComposable(() => useWeekCard(preview))

	expect(result.slots.value).toEqual(preview.meal_slots)
	expect(result.slotCount.value).toBe(2)
	expect(result.filled.value).toBe(1)
	expect(result.notesCount).toBe(0)
})

it.each([undefined, null])(
	'uses an empty slot list for %s meal slots',
	(slots) => {
		const preview: WeekPreview = {
			...week(),
			// @ts-expect-error -- Exercise malformed API responses with missing or null slots.
			meal_slots: slots,
		}
		const { result } = mountComposable(() => useWeekCard(preview))

		expect(result.slots.value).toEqual([])
		expect(result.slotCount.value).toBe(0)
		expect(result.filled.value).toBe(0)
	},
)
