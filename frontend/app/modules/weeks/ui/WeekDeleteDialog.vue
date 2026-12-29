<script setup lang="ts">
	import { DialogClose } from 'reka-ui'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseDialog from '@/common/ui/BaseDialog.vue'
	import { useWeekDeleteConfirmation } from '@/modules/weeks/composables/useWeekDeleteConfirmation'
	import LoadingSpinner from '~/common/ui/LoadingSpinner.vue'

	const { confirm, isLoading, isOpen, week } = useWeekDeleteConfirmation()
</script>

<template>
	<BaseDialog
		v-model="isOpen"
		:title="`Delete &quot;${week?.name}&quot;?`"
		description="Its grocery list is deleted too, and this can’t be undone. Your recipes stay in the library."
	>
		<template #controls>
			<div class="controls">
				<DialogClose as-child>
					<BaseButton variant="secondary">Cancel</BaseButton>
				</DialogClose>

				<BaseButton
					variant="danger"
					:disabled="isLoading"
					@click="confirm"
				>
					<LoadingSpinner v-if="isLoading" />

					{{ isLoading ? 'Deleting...' : 'Delete week' }}
				</BaseButton>
			</div>
		</template>
	</BaseDialog>
</template>

<style scoped>
	.controls {
		display: flex;
		justify-content: flex-end;
		gap: var(--space-2);
	}

	@media (--mobile) {
		.controls > * {
			width: 100%;
		}
	}
</style>
