/* eslint-disable camelcase -- Backend schemas use snake_case. */
import { beforeEach, expect, it, mock } from 'bun:test'
import assert from 'node:assert/strict'

import type {
	IWeekEditVariables,
	WeekCreatePayload,
	WeekPreview,
} from '@/modules/weeks/types'

import { useGlobalToast } from '@/common/composables/useGlobalToast'
import {
	createWeekMutation,
	deleteWeekMutation,
	editWeekMutation,
	getWeekQuery,
	getWeeks,
} from '@/modules/weeks/api/weeksApi'
import { WEEKS_KEY } from '@/modules/weeks/constants'

interface CreateOptions {
	mutation: (body: WeekCreatePayload) => Promise<WeekPreview>
	onError: (
		error: Error,
		body: WeekCreatePayload,
		context: { temporaryWeek?: WeekPreview },
	) => void
	onMutate: (body: WeekCreatePayload) => Promise<{ temporaryWeek: WeekPreview }>
	onSettled: () => void
	onSuccess: (
		week: WeekPreview,
		body: WeekCreatePayload,
		context: { temporaryWeek?: WeekPreview },
	) => void
}
interface DeleteOptions {
	mutation: (id: string) => Promise<null>
	onError: (
		error: Error,
		id: string,
		context: { removedWeek?: WeekPreview },
	) => void
	onMutate: (id: string) => { removedWeek: WeekPreview }
	onSettled: (response: null, error: null, id: string) => void
}
interface EditOptions {
	mutation: (variables: IWeekEditVariables) => Promise<WeekPreview>
	onError: (
		error: Error,
		variables: IWeekEditVariables,
		context: { previousWeek?: WeekPreview },
	) => void
	onMutate: (variables: IWeekEditVariables) => { previousWeek: WeekPreview }
	onSettled: (
		response: null | WeekPreview,
		error: Error | null,
		variables: IWeekEditVariables,
	) => void
}
const existing: WeekPreview = {
	id: 'week-1',
	name: 'Week one',
	user_id: 'user-1',
	created_at: '2026-01-01T00:00:00Z',
	meal_slots: [],
}
const body = { name: 'New' }
const api = mock()
const cancelQueries = mock()
const invalidateQueries = mock()
const getQueryData = mock()
const setQueryData = mock(
	(_key: unknown, update: (weeks?: WeekPreview[]) => WeekPreview[]) => update,
)
const refresh = mock()
const createHook = mock((options: CreateOptions) => options)
const deleteHook = mock((options: DeleteOptions) => options)
const editHook = mock((options: EditOptions) => options)
beforeEach(() => {
	createHook.mockClear()
	deleteHook.mockClear()
	editHook.mockClear()
	existing.name = 'Week one'
	for (const function_ of [
		api,
		cancelQueries,
		invalidateQueries,
		getQueryData,
		setQueryData,
		refresh,
	]) {
		function_.mockReset()
	}
	api.mockResolvedValue(existing)
	getQueryData.mockReturnValue([existing])
	refresh.mockResolvedValue({ data: { id: 'user-1' }, error: null })
	Object.assign(globalThis, {
		useNuxtApp: () => ({ $api: api }),
		useQuery: () => ({
			data: ref(null),
			status: ref('success'),
			error: ref(null),
			refresh,
		}),
		useQueryCache: () => ({
			cancelQueries,
			invalidateQueries,
			getQueryData,
			setQueryData,
		}),
		useMutation: createHook,
	})
})
it('uses distinct list and detail URLs and keys', async () => {
	const list = getWeeks()
	const detail = getWeekQuery('week-1')
	expect([...list.key]).toEqual(WEEKS_KEY.all())
	expect([...detail.key]).toEqual(WEEKS_KEY.single('week-1'))
	await list.query({} as Parameters<typeof list.query>[0])
	await detail.query({} as Parameters<typeof detail.query>[0])
	expect(api).toHaveBeenCalledWith('/weeks')
	expect(api).toHaveBeenCalledWith('/weeks/week-1')
})
it('creates an optimistic week, replaces it on success and invalidates the list', async () => {
	createWeekMutation()
	const create = createHook.mock.calls[0]?.[0]
	assert.ok(create)
	const context = await create.onMutate(body)
	expect(context.temporaryWeek.name).toBe('New')
	expect(context.temporaryWeek.user_id).toBe('user-1')
	expect(context.temporaryWeek.meal_slots).toHaveLength(28)
	expect(setQueryData.mock.calls[0]?.[1]()).toEqual([context.temporaryWeek])
	expect(setQueryData.mock.calls[0]?.[1]([existing])).toEqual([
		existing,
		context.temporaryWeek,
	])
	await create.mutation(body)
	expect(api).toHaveBeenCalledWith('/weeks', { method: 'POST', body })
	create.onSuccess(existing, body, context)
	expect(setQueryData.mock.calls[1]?.[1]([context.temporaryWeek])).toEqual([
		existing,
	])
	create.onSuccess(existing, body, {})
	create.onSettled()
	expect(invalidateQueries).toHaveBeenCalledWith({ key: WEEKS_KEY.all() })
})
it('removes only the optimistic entry when creation fails and shows the error', async () => {
	createWeekMutation()
	const create = createHook.mock.calls[0]?.[0]
	assert.ok(create)
	const context = await create.onMutate(body)
	create.onError(new Error('offline'), body, context)
	expect(
		setQueryData.mock.calls[1]?.[1]([existing, context.temporaryWeek]),
	).toEqual([existing])
	expect(setQueryData.mock.calls[1]?.[1]()).toEqual([])
	create.onError(new Error('no context'), body, {})
	expect(useGlobalToast().toasts.value.map((toast) => toast.message)).toEqual([
		'offline',
		'no context',
	])
})
it('requires a resolved user before creating a week', async () => {
	createWeekMutation()
	const create = createHook.mock.calls[0]?.[0]
	assert.ok(create)
	refresh.mockResolvedValueOnce({ data: null, error: null })
	await expect(create.onMutate(body)).rejects.toThrow('User must be defined')
	expect(setQueryData).not.toHaveBeenCalled()
})
it('removes a week optimistically and restores it on failure', async () => {
	Object.assign(globalThis, { useMutation: deleteHook })
	deleteWeekMutation()
	const remove = deleteHook.mock.calls[0]?.[0]
	assert.ok(remove)
	const context = remove.onMutate('week-1')
	expect(setQueryData.mock.calls[0]?.[1]([existing])).toEqual([])
	expect(setQueryData.mock.calls[0]?.[1]()).toEqual([])
	await remove.mutation('week-1')
	expect(api).toHaveBeenCalledWith('/weeks/week-1', { method: 'DELETE' })
	remove.onError(new Error('offline'), 'week-1', context)
	expect(setQueryData.mock.calls[1]?.[1]()).toEqual([existing])
	expect(setQueryData.mock.calls[1]?.[1]([existing])).toEqual([
		existing,
		existing,
	])
	remove.onError(new Error('missing context'), 'week-1', {})
	remove.onSettled(null, null, 'week-1')
	expect(cancelQueries).toHaveBeenCalledWith({ key: WEEKS_KEY.all() })
	expect(cancelQueries).toHaveBeenCalledWith({
		key: WEEKS_KEY.single('week-1'),
	})
	getQueryData.mockReturnValueOnce([])
	expect(() => remove.onMutate('missing')).toThrow(
		'Week to delete was not found',
	)
})
it('edits a week optimistically and restores the previous week on failure', async () => {
	Object.assign(globalThis, { useMutation: editHook })
	editWeekMutation()
	const edit = editHook.mock.calls[0]?.[0]
	assert.ok(edit)
	const variables = { weekId: 'week-1', body }

	const context = edit.onMutate(variables)
	expect(context.previousWeek.name).toBe('Week one')
	expect(setQueryData.mock.calls[0]?.[1]([existing])).toEqual([
		{ ...existing, name: 'New' },
	])
	await edit.mutation(variables)
	expect(api).toHaveBeenCalledWith('/weeks/week-1', {
		method: 'PATCH',
		body,
	})

	edit.onError(new Error('offline'), variables, context)
	expect(
		setQueryData.mock.calls[1]?.[1]([{ ...existing, name: 'New' }]),
	).toEqual([context.previousWeek])
	edit.onError(new Error('missing context'), variables, {})
	expect(useGlobalToast().toasts.value.map((toast) => toast.message)).toEqual([
		'Edit was unsuccessful',
		'Edit was unsuccessful',
	])

	edit.onSettled(existing, null, variables)
	expect(invalidateQueries).toHaveBeenCalledWith({ key: WEEKS_KEY.all() })
	expect(invalidateQueries).toHaveBeenCalledWith({
		key: WEEKS_KEY.single('week-1'),
	})

	getQueryData.mockReturnValueOnce([])
	expect(() => edit.onMutate({ weekId: 'missing', body })).toThrow(
		'Week to edit was not found',
	)
})
