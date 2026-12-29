import { beforeEach, expect, it, mock } from 'bun:test'

import { useWeekCreateDialog } from '@/modules/weeks/composables/useWeekCreateDialog'
import { useWeekCreateForm } from '@/modules/weeks/composables/useWeekCreateForm'
import { useWeekDeleteConfirmation } from '@/modules/weeks/composables/useWeekDeleteConfirmation'
import { useWeekDeleteDialog } from '@/modules/weeks/composables/useWeekDeleteDialog'
import { useWeekEditDialog } from '@/modules/weeks/composables/useWeekEditDialog'
import { useWeekEditForm } from '@/modules/weeks/composables/useWeekEditForm'

const mutate = mock()
const loading = ref(false)
beforeEach(() => {
	mutate.mockReset()
	loading.value = false
	Object.assign(globalThis, {
		useMutation: () => ({ mutate, isLoading: loading }),
	})
})
it('submits a trimmed name, closes and clears the create draft', () => {
	Object.assign(globalThis, {
		useQuery: () => ({
			data: ref(null),
			status: ref('success'),
			error: ref(null),
			refresh: mock(),
		}),
	})
	const dialog = useWeekCreateDialog()
	const create = useWeekCreateForm()
	dialog.open()
	create.submit()
	expect(mutate).not.toHaveBeenCalled()
	create.form.value.name = '  New  '
	loading.value = true
	expect(create.canSubmit.value).toBe(false)
	loading.value = false
	create.submit()
	expect(mutate).toHaveBeenCalledWith({ name: 'New' })
	expect(dialog.isOpen.value).toBe(false)
	expect(create.form.value.name).toBe('')
})
it('resets the edit draft when reopening, including for the same week', async () => {
	Object.assign(globalThis, {
		useMutation: () => ({ mutate, isLoading: loading }),
	})
	const dialog = useWeekEditDialog()
	const edit = useWeekEditForm()

	dialog.open({ id: 'week-1', name: 'Week one' })
	await nextTick()
	edit.form.value.name = 'Canceled draft'
	dialog.close()
	dialog.open({ id: 'week-1', name: 'Week one' })
	await nextTick()
	expect(edit.form.value.name).toBe('Week one')

	edit.form.value.name = 'Canceled again'
	dialog.close()
	dialog.open({ id: 'week-2', name: 'Week two' })
	await nextTick()
	expect(edit.form.value.name).toBe('Week two')
	edit.form.value.name = 'Renamed week two'
	edit.submit()
	expect(mutate).toHaveBeenCalledWith({
		weekId: 'week-2',
		body: { name: 'Renamed week two' },
	})
})
it('deletes the selection and ignores stale confirmations after close', async () => {
	const dialog = useWeekDeleteDialog()
	const confirmation = useWeekDeleteConfirmation()
	await confirmation.confirm()
	expect(mutate).not.toHaveBeenCalled()
	dialog.open({ id: 'week-1', name: 'Week' })
	await confirmation.confirm()
	expect(mutate).toHaveBeenCalledWith('week-1')
	expect(dialog.isOpen.value).toBe(false)
	await confirmation.confirm()
	expect(mutate).toHaveBeenCalledTimes(1)
})
