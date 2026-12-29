<script setup lang="ts">
	import { AlertDialogCancel } from 'reka-ui'

	import BaseAlertDialog from '@/common/ui/BaseAlertDialog.vue'
	import BaseButton from '@/common/ui/BaseButton.vue'
	import { useWeekDeleteConfirmation } from '@/modules/weeks/composables/useWeekDeleteConfirmation'

	const { confirm, isLoading, isOpen, week } = useWeekDeleteConfirmation()
</script>

<template>
	<BaseAlertDialog
		v-model="isOpen"
		title="Delete week"
		:description="`Are you sure you want to delete ${week?.name}?`"
	>
		<AlertDialogCancel as-child>
			<BaseButton variant="secondary">No</BaseButton>
		</AlertDialogCancel>

		<BaseButton
			variant="danger"
			:disabled="isLoading"
			@click="confirm"
		>
			{{ isLoading ? 'Deleting...' : 'Yes' }}
		</BaseButton>
	</BaseAlertDialog>
</template>
