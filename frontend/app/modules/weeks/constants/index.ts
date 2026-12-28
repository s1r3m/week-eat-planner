import type { MealDayType, MealType } from '@/modules/weeks/types'

export const WEEKS_KEY = {
	all: () => [...WEEKS_KEY.root(), 'all'],
	root: () => ['weeks'],
	single: (id: string) => [...WEEKS_KEY.root(), id],
}

export const DAYS = [
	'MONDAY',
	'TUESDAY',
	'WEDNESDAY',
	'THURSDAY',
	'FRIDAY',
	'SATURDAY',
	'SUNDAY',
] satisfies MealDayType[]

export const MEAL_TYPES = [
	'BREAKFAST',
	'LUNCH',
	'DINNER',
	'SNACK',
] satisfies MealType[]
