<script setup lang="ts">
	import {
		AlertDialogContent,
		AlertDialogDescription,
		AlertDialogOverlay,
		AlertDialogPortal,
		AlertDialogRoot,
		AlertDialogTitle,
		VisuallyHidden,
	} from 'reka-ui'
	import { nextTick, ref } from 'vue'

	defineProps<{
		description: string
		title: string
		titleHidden?: boolean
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
		<AlertDialogRoot v-model:open="open">
			<AlertDialogPortal>
				<AlertDialogOverlay class="alert-dialog__overlay" />

				<AlertDialogContent
					class="alert-dialog__content"
					@open-auto-focus="rememberFocus"
					@close-auto-focus.prevent="restoreFocus"
				>
					<VisuallyHidden v-if="titleHidden">
						<AlertDialogTitle>
							{{ title }}
						</AlertDialogTitle>
					</VisuallyHidden>

					<AlertDialogTitle
						v-else
						class="alert-dialog__title"
					>
						{{ title }}
					</AlertDialogTitle>

					<AlertDialogDescription class="alert-dialog__description">
						{{ description }}
					</AlertDialogDescription>

					<div class="alert-dialog__controls">
						<slot></slot>
					</div>
				</AlertDialogContent>
			</AlertDialogPortal>
		</AlertDialogRoot>
	</ClientOnly>
</template>
