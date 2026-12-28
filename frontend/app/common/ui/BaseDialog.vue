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
		if (!open.value) returnTarget.value?.focus({ preventScroll: true })
	}
</script>

<template>
	<ClientOnly>
		<DialogRoot v-model:open="open">
			<DialogPortal>
				<DialogOverlay class="base-dialog__overlay" />

				<DialogContent
					class="base-dialog__content"
					:aria-describedby="description ? description : undefined"
					@open-auto-focus="rememberFocus"
					@close-auto-focus.prevent="restoreFocus"
				>
					<DialogTitle class="base-dialog__title">{{ title }}</DialogTitle>

					<DialogDescription
						v-if="description"
						class="base-dialog__description"
					>
						{{ description }}
					</DialogDescription>

					<slot></slot>
				</DialogContent>
			</DialogPortal>
		</DialogRoot>
	</ClientOnly>
</template>
