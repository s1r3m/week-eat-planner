<script setup lang="ts">
	import {
		DialogContent,
		DialogDescription,
		DialogOverlay,
		DialogPortal,
		DialogRoot,
		DialogTitle,
	} from 'reka-ui'
	import { nextTick, ref } from 'vue'

	defineProps<{
		description?: string
		title: string
	}>()

	const open = defineModel<boolean>({ default: false })
	const returnTarget = ref<HTMLElement | null>(null)

	const rememberFocus = () => {
		returnTarget.value = document.activeElement as HTMLElement | null
	}

	const restoreFocus = async () => {
		await nextTick()
		if (open.value) return

		const target = returnTarget.value
		if (target?.isConnected && !target.closest('[aria-hidden="true"]')) {
			target.focus({ preventScroll: true })
			return
		}

		const bodyTabIndex = document.body.getAttribute('tabindex')
		if (bodyTabIndex === null) document.body.tabIndex = -1
		document.body.focus({ preventScroll: true })
		if (bodyTabIndex === null) document.body.removeAttribute('tabindex')
	}
</script>

<template>
	<ClientOnly>
		<DialogRoot v-model:open="open">
			<DialogPortal>
				<DialogOverlay class="base-dialog__overlay" />

				<DialogContent
					class="base-dialog__content"
					v-bind="description ? {} : { 'aria-describedby': undefined }"
					@open-auto-focus="rememberFocus"
					@close-auto-focus.prevent="restoreFocus"
				>
					<div class="base-dialog__header">
						<DialogTitle class="base-dialog__title">{{ title }}</DialogTitle>

						<DialogDescription
							v-if="description"
							class="base-dialog__description"
						>
							{{ description }}
						</DialogDescription>
					</div>

					<slot></slot>

					<slot name="controls"></slot>
				</DialogContent>
			</DialogPortal>
		</DialogRoot>
	</ClientOnly>
</template>
