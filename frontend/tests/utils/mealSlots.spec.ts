/* eslint-disable camelcase -- API schemas use snake_case fields. */
import { expect, it } from 'bun:test'

import type { MealSlot, MealType } from '@/modules/weeks/types'

import { sortMealSlots } from '@/modules/weeks/utils/sortMealSlots'

it('sorts each day into meal order without mutating API data', () => {
	const meals: MealType[] = ['DINNER', 'SNACK', 'BREAKFAST', 'LUNCH']
	const slots: MealSlot[] = meals.map((meal) => ({
		id: meal,
		meal_type: meal,
		day_of_week: 'MONDAY',
		recipe: null,
	}))
	expect(sortMealSlots(slots).map((slot) => slot.meal_type)).toEqual([
		'BREAKFAST',
		'LUNCH',
		'SNACK',
		'DINNER',
	])
	expect(slots.map((slot) => slot.meal_type)).toEqual(meals)
	expect(sortMealSlots([])).toEqual([])
})
