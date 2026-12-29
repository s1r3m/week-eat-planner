import type { components } from '#open-fetch-schemas/base-api'

export interface IWeekEditVariables {
	body: WeekEditPayload
	weekId: string
}

export type MealDayType = components['schemas']['DayOfWeek']
export type MealSlot = components['schemas']['MealSlotRead']
export type MealType = components['schemas']['MealType']
export type SelectedWeek = Pick<WeekPreview, 'id' | 'name'>
export type WeekCreatePayload = components['schemas']['WeekCreate']
export type WeekEditPayload = components['schemas']['WeekUpdate']
export type WeekFull = components['schemas']['WeekRead']
export type WeekPreview = components['schemas']['WeekReadMinimal']
