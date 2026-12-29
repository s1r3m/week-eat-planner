import type {
	IWeekEditVariables,
	WeekCreatePayload,
	WeekFull,
	WeekPreview,
} from '@/modules/weeks/types'

import { useGlobalToast } from '@/common/composables/useGlobalToast'
import { useAuth } from '@/modules/auth/composables/useAuth'
import { WEEKS_KEY } from '@/modules/weeks/constants'
import { createOptimisticWeek } from '@/modules/weeks/utils'

export const getWeeks = defineQueryOptions(() => {
	const { $api } = useNuxtApp()

	return {
		key: WEEKS_KEY.all(),
		query: () => $api<WeekPreview[]>('/weeks'),
	}
})

export const getWeekQuery = defineQueryOptions((weekId: string) => {
	const { $api } = useNuxtApp()

	return {
		key: WEEKS_KEY.single(weekId),
		query: () => $api<WeekFull>(`/weeks/${weekId}`),
	}
})

export const createWeekMutation = defineMutation(() => {
	const { $api } = useNuxtApp()
	const { show } = useGlobalToast()
	const { getResolvedUser } = useAuth()
	const queryCache = useQueryCache()

	return useMutation({
		mutation: (body: WeekCreatePayload) =>
			$api<WeekPreview>('/weeks', { method: 'POST', body }),
		onMutate: async (body: WeekCreatePayload) => {
			const user = await getResolvedUser()
			if (!user) throw new Error('User must be defined at this stage!')

			queryCache.cancelQueries({ key: WEEKS_KEY.all() })
			const temporaryWeek = createOptimisticWeek(body.name, user.id)
			queryCache.setQueryData(WEEKS_KEY.all(), (weeks: WeekPreview[] = []) => [
				...weeks,
				temporaryWeek,
			])
			return { temporaryWeek }
		},
		onSuccess: (createdWeek, _body, { temporaryWeek }) => {
			if (temporaryWeek) {
				queryCache.setQueryData(WEEKS_KEY.all(), (weeks: WeekPreview[] = []) =>
					weeks.map((week) =>
						week.id === temporaryWeek.id ? createdWeek : week,
					),
				)
			}
		},
		onError: (error, _body, { temporaryWeek }) => {
			if (temporaryWeek) {
				queryCache.setQueryData(WEEKS_KEY.all(), (weeks: WeekPreview[] = []) =>
					weeks.filter((week) => week.id !== temporaryWeek.id),
				)
			}
			show(error.message)
		},
		onSettled: () => {
			queryCache.invalidateQueries({ key: WEEKS_KEY.all() })
		},
	})
})

export const deleteWeekMutation = defineMutation(() => {
	const { $api } = useNuxtApp()
	const queryCache = useQueryCache()

	return useMutation({
		mutation: (weekId: string) =>
			$api<null>(`/weeks/${weekId}`, { method: 'DELETE' }),
		onMutate: (weekId: string) => {
			Promise.all([
				queryCache.cancelQueries({ key: WEEKS_KEY.all() }),
				queryCache.cancelQueries({ key: WEEKS_KEY.single(weekId) }),
			])
			const removedWeek = queryCache
				.getQueryData<WeekPreview[]>(WEEKS_KEY.all())
				?.find((week) => week.id === weekId)
			if (!removedWeek) throw new Error('Week to delete was not found.')

			queryCache.setQueryData(WEEKS_KEY.all(), (weeks: WeekPreview[] = []) =>
				weeks.filter((week) => week.id !== weekId),
			)
			return { removedWeek }
		},
		onError: (_error, _weekId, { removedWeek }) => {
			if (removedWeek) {
				queryCache.setQueryData(
					WEEKS_KEY.all(),
					(weeks: WeekPreview[] = []) => [...weeks, removedWeek],
				)
			}
		},
		onSettled: (_response, _error, weekId) => {
			Promise.all([
				queryCache.invalidateQueries({ key: WEEKS_KEY.all() }),
				queryCache.invalidateQueries({ key: WEEKS_KEY.single(weekId) }),
			])
		},
	})
})

export const editWeekMutation = defineMutation(() => {
	const { $api } = useNuxtApp()
	const { show } = useGlobalToast()
	const queryCache = useQueryCache()

	return useMutation({
		mutation: ({ weekId, body }: IWeekEditVariables) =>
			$api<WeekPreview>(`/weeks/${weekId}`, { body, method: 'PATCH' }),
		onMutate: ({ weekId, body }: IWeekEditVariables) => {
			Promise.all([
				queryCache.cancelQueries({ key: WEEKS_KEY.all() }),
				queryCache.cancelQueries({ key: WEEKS_KEY.single(weekId) }),
			])
			const previousWeek = queryCache
				.getQueryData<WeekPreview[]>(WEEKS_KEY.all())
				?.find((week) => week.id === weekId)
			if (!previousWeek) throw new Error('Week to edit was not found.')

			const optimisticWeek = { ...previousWeek, name: body.name }
			queryCache.setQueryData(WEEKS_KEY.all(), (weeks: WeekPreview[] = []) =>
				weeks.map((week) => (week.id === weekId ? optimisticWeek : week)),
			)

			return { previousWeek }
		},
		onError: (_error, _weekId, { previousWeek }) => {
			if (previousWeek) {
				queryCache.setQueryData(
					WEEKS_KEY.all(),
					(weeks: WeekPreview[] = []) =>
						weeks.map((week) =>
							week.id === previousWeek.id ? previousWeek : week,
						),
				)
			}
			show('Edit was unsuccessful', 'error')
		},
		onSettled: (_response, _error, { weekId }) => {
			Promise.all([
				queryCache.invalidateQueries({ key: WEEKS_KEY.all() }),
				queryCache.invalidateQueries({ key: WEEKS_KEY.single(weekId) }),
			])
		},
	})
})
