import {
	AlertDialogContent,
	AlertDialogRoot,
	DialogContent,
	DialogRoot,
	DropdownMenuContent,
} from 'reka-ui'
import { expect, it, vi } from 'vitest'
import { h, nextTick, ref, toValue } from 'vue'

import BaseAlertDialog from '@/common/ui/BaseAlertDialog.vue'
import BaseDialog from '@/common/ui/BaseDialog.vue'
import BaseDropdown from '@/common/ui/BaseDropdown.vue'
import BaseSidePanel from '@/common/ui/BaseSidePanel.vue'

import { mountComposable } from '../helpers/composable'

const passthrough = { template: '<div><slot /></div>' }
const stubs = {
	ClientOnly: passthrough,
	DialogPortal: passthrough,
	AlertDialogPortal: passthrough,
	DropdownMenuPortal: passthrough,
	DialogContent: passthrough,
	AlertDialogContent: passthrough,
	DropdownMenuContent: { ...passthrough, props: ['align', 'sideOffset'] },
	Icon: true,
}

it.each([
	{ name: 'dialog', component: BaseDialog, content: DialogContent },
	{
		name: 'alert dialog',
		component: BaseAlertDialog,
		content: AlertDialogContent,
	},
])(
	'restores $name focus after closing and skips restoration after reopening or losing the target',
	async ({ component, content }) => {
		const opener = document.createElement('button')
		document.body.append(opener)
		opener.focus()
		const focus = vi.spyOn(opener, 'focus')
		const open = ref(true)
		try {
			const { wrapper } = mountComposable(() => null, {
				render: () =>
					h(component, {
						title: 'Confirmation',
						description: 'Check the changes.',
						modelValue: open.value,
					}),
				stubs,
			})
			const dialogContent = wrapper.getComponent(content)
			dialogContent.vm.$emit('openAutoFocus', new Event('openAutoFocus'))
			open.value = false
			await nextTick()
			const close = new Event('closeAutoFocus', { cancelable: true })
			dialogContent.vm.$emit('closeAutoFocus', close)
			await nextTick()
			expect(close.defaultPrevented).toBe(true)
			expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true })

			focus.mockClear()
			dialogContent.vm.$emit('closeAutoFocus', new Event('closeAutoFocus'))
			open.value = true
			await nextTick()
			await nextTick()
			expect(focus).not.toHaveBeenCalled()

			vi.spyOn(document, 'activeElement', 'get').mockReturnValue(null)
			dialogContent.vm.$emit('openAutoFocus', new Event('openAutoFocus'))
			open.value = false
			await nextTick()
			dialogContent.vm.$emit('closeAutoFocus', new Event('closeAutoFocus'))
			await nextTick()
			expect(focus).not.toHaveBeenCalled()
		} finally {
			opener.remove()
		}
	},
)

it.each([
	{
		name: 'dialog',
		component: BaseDialog,
		content: DialogContent,
		unavailable: 'detached',
	},
	{
		name: 'alert dialog',
		component: BaseAlertDialog,
		content: AlertDialogContent,
		unavailable: 'hidden',
	},
])(
	'moves focus to the document when the $name return target is $unavailable',
	async ({ component, content, unavailable }) => {
		const hiddenContainer = document.createElement('div')
		const opener = document.createElement('button')
		hiddenContainer.append(opener)
		document.body.append(hiddenContainer)
		opener.focus()
		const open = ref(true)
		try {
			const { wrapper } = mountComposable(() => null, {
				render: () =>
					h(component, {
						title: 'Confirmation',
						description: 'Check the changes.',
						modelValue: open.value,
					}),
				stubs,
			})
			const dialogContent = wrapper.getComponent(content)
			dialogContent.vm.$emit('openAutoFocus', new Event('openAutoFocus'))
			open.value = false
			await nextTick()
			if (unavailable === 'detached') opener.remove()
			else hiddenContainer.setAttribute('aria-hidden', 'true')
			dialogContent.vm.$emit('closeAutoFocus', new Event('closeAutoFocus'))
			await nextTick()

			expect(document.activeElement).toBe(document.body)
		} finally {
			hiddenContainer.remove()
		}
	},
)

it.each([
	{ name: 'dialog', component: BaseDialog, content: DialogContent },
	{
		name: 'alert dialog',
		component: BaseAlertDialog,
		content: AlertDialogContent,
	},
])(
	'preserves an existing body tabindex when restoring focus for the $name',
	async ({ component, content }) => {
		const previousTabIndex = document.body.getAttribute('tabindex')
		document.body.setAttribute('tabindex', '0')
		vi.spyOn(document, 'activeElement', 'get').mockReturnValue(null)
		const bodyFocus = vi.spyOn(document.body, 'focus')
		const open = ref(true)
		try {
			const { wrapper } = mountComposable(() => null, {
				render: () =>
					h(component, {
						title: 'Confirmation',
						description: 'Check the changes.',
						modelValue: open.value,
					}),
				stubs,
			})
			const dialogContent = wrapper.getComponent(content)
			dialogContent.vm.$emit('openAutoFocus', new Event('openAutoFocus'))
			open.value = false
			await nextTick()
			dialogContent.vm.$emit(
				'closeAutoFocus',
				new Event('closeAutoFocus', { cancelable: true }),
			)
			await nextTick()

			expect(bodyFocus).toHaveBeenCalledExactlyOnceWith({
				preventScroll: true,
			})
			expect(document.body.getAttribute('tabindex')).toBe('0')
		} finally {
			if (previousTabIndex === null) document.body.toggleAttribute('tabindex')
			else document.body.setAttribute('tabindex', previousTabIndex)
		}
	},
)

it.each([undefined, 'Helpful description'])(
	'renders dialog content and an optional description: %s',
	async (description) => {
		const open = ref(true)
		const { wrapper } = mountComposable(() => null, {
			render: () =>
				h(
					BaseDialog,
					{
						title: 'Edit week',
						description,
						modelValue: open.value,
						'onUpdate:modelValue': (value) => {
							open.value = value
						},
					},
					() => 'Draft fields',
				),
			stubs,
		})
		expect(wrapper.get('.base-dialog__title').text()).toBe('Edit week')
		expect(wrapper.text()).toContain('Draft fields')
		expect(wrapper.find('.base-dialog__description').exists()).toBe(
			!!description,
		)
		expect(
			wrapper.get('.base-dialog__content').attributes('aria-describedby'),
		).toBeUndefined()
		wrapper.getComponent(DialogRoot).vm.$emit('update:open', false)
		await nextTick()
		expect(toValue(open)).toBe(false)
		expect(
			wrapper.getComponent(BaseDialog).emitted('update:modelValue'),
		).toEqual([[false]])
	},
)

it.each([false, true])(
	'keeps an alert dialog title accessible when hidden=%s',
	async (titleHidden) => {
		const open = ref(true)
		const { wrapper } = mountComposable(() => null, {
			render: () =>
				h(
					BaseAlertDialog,
					{
						title: 'Delete week',
						description: 'This removes the selected week.',
						titleHidden,
						modelValue: open.value,
						'onUpdate:modelValue': (value) => {
							open.value = value
						},
					},
					() => h('button', 'Confirm'),
				),
			stubs,
		})
		expect(wrapper.text()).toContain('Delete week')
		expect(wrapper.get('.alert-dialog__description').text()).toBe(
			'This removes the selected week.',
		)
		expect(wrapper.get('button').text()).toBe('Confirm')
		wrapper.getComponent(AlertDialogRoot).vm.$emit('update:open', false)
		await nextTick()
		expect(toValue(open)).toBe(false)
	},
)

it('renders a side panel with title, content, footer, and a close control', async () => {
	const open = ref(true)
	const { wrapper } = mountComposable(() => null, {
		render: () =>
			h(
				BaseSidePanel,
				{
					modelValue: open.value,
					'onUpdate:modelValue': (value) => {
						open.value = value
					},
				},
				{
					title: () => 'Navigation',
					default: () => 'Links',
					footer: () => 'User menu',
				},
			),
		stubs,
	})
	expect(wrapper.text()).toContain('Navigation')
	expect(wrapper.get('.side-panel__content').text()).toContain('Links')
	expect(wrapper.get('.side-panel__content').text()).toContain('User menu')
	await wrapper.get('button[aria-label="close"]').trigger('click')
	await nextTick()
	expect(toValue(open)).toBe(false)
})

it.each([undefined, 'start'] as const)(
	'passes dropdown placement and custom classes to its menu: %s',
	(align) => {
		const { wrapper } = mountComposable(() => null, {
			render: () =>
				h(
					BaseDropdown,
					{ align, contentClass: 'custom-menu' },
					{
						trigger: () => h('button', 'Open menu'),
						default: () => 'Choices',
					},
				),
			stubs,
		})
		expect(wrapper.get('button').text()).toBe('Open menu')
		expect(wrapper.getComponent(DropdownMenuContent).props('align')).toBe(
			align ?? 'end',
		)
		expect(wrapper.getComponent(DropdownMenuContent).props('sideOffset')).toBe(
			8,
		)
		expect(wrapper.get('.dropdown').classes()).toContain('custom-menu')
		expect(wrapper.text()).toContain('Choices')
	},
)
