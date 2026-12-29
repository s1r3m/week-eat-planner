import { afterEach, beforeEach, expect, it, mock } from 'bun:test'

import { useGlobalToast } from '@/common/composables/useGlobalToast'
import { useToastAutoDismiss } from '@/common/composables/useToastAutoDismiss'

const nativeSetTimeout = setTimeout
const nativeClearTimeout = clearTimeout
const mounted = mock((callback: () => void) => callback)
const unmounted = mock((callback: () => void) => callback)
const schedule = mock((_callback: () => void, duration: number) => duration)
const cancel = mock()
const lifecycle = { scope: effectScope() }
beforeEach(() => {
	lifecycle.scope = effectScope()
	mounted.mockClear()
	unmounted.mockClear()
	schedule.mockClear()
	cancel.mockClear()
	Object.assign(globalThis, {
		onMounted: mounted,
		onUnmounted: unmounted,
		setTimeout: schedule,
		clearTimeout: cancel,
	})
})
afterEach(() => {
	lifecycle.scope.stop()
	Object.assign(globalThis, {
		setTimeout: nativeSetTimeout,
		clearTimeout: nativeClearTimeout,
	})
})
it('starts existing and new toast timers only after mount', async () => {
	const toast = useGlobalToast()
	toast.show('Before mount', 'success', 1000)
	lifecycle.scope.run(() => useToastAutoDismiss(toast.toasts, toast.dismiss))
	expect(schedule).not.toHaveBeenCalled()
	mounted.mock.calls[0]?.[0]()
	expect(schedule).toHaveBeenCalledWith(expect.any(Function), 1000)
	toast.show('Later', 'error', 2000)
	await nextTick()
	expect(schedule).toHaveBeenCalledTimes(2)
	schedule.mock.calls[0]?.[0]()
	await nextTick()
	expect(toast.toasts.value.map((item) => item.message)).toEqual(['Later'])
	expect(cancel).toHaveBeenCalledWith(1000)
})
it('cancels dismissed notifications and clears pending timers on unmount', async () => {
	const toast = useGlobalToast()
	lifecycle.scope.run(() => useToastAutoDismiss(toast.toasts, toast.dismiss))
	mounted.mock.calls[0]?.[0]()
	toast.show('Manual', 'error', 1000)
	toast.show('Unmount', 'error', 2000)
	await nextTick()
	toast.dismiss(0)
	await nextTick()
	expect(cancel).toHaveBeenCalledWith(1000)
	unmounted.mock.calls[0]?.[0]()
	expect(cancel).toHaveBeenCalledWith(2000)
})
