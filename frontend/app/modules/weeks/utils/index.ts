/* eslint-disable camelcase -- API schemas use snake_case fields. */
import type { WeekPreview } from '@/modules/weeks/types'

import { DAYS, MEAL_TYPES } from '@/modules/weeks/constants'

export const createOptimisticWeek = (
	name: string,
	userId: string,
): WeekPreview => {
	const createdAt = new Date()

	return {
		id: crypto.randomUUID(),
		user_id: userId,
		name,
		created_at: createdAt.toISOString(),
		meal_slots: DAYS.flatMap((day) =>
			MEAL_TYPES.map((mealType) => ({
				id: crypto.randomUUID(),
				day_of_week: day,
				meal_type: mealType,
				recipe_id: null,
			})),
		),
	}
}
