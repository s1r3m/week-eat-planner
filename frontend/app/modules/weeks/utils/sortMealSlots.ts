import type { MealSlot, MealType } from '@/modules/weeks/types'

const mealOrder: MealType[] = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER']
export const sortMealSlots = (slots: MealSlot[]) =>
	slots.toSorted(
		(first, second) =>
			mealOrder.indexOf(first.meal_type) - mealOrder.indexOf(second.meal_type),
	)
