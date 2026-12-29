<script setup lang="ts">
	import { DialogClose } from 'reka-ui'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseDialog from '@/common/ui/BaseDialog.vue'
	import BaseInput from '@/common/ui/BaseInput.vue'
	import LoadingSpinner from '@/common/ui/LoadingSpinner.vue'
	import { useWeekEditForm } from '@/modules/weeks/composables/useWeekEditForm'

	const { canSubmit, form, isLoading, isOpen, submit, week } = useWeekEditForm()
	const formId = useId()
</script>

<template>
	<BaseDialog
		v-model="isOpen"
		:title="`Rename &quot;${week?.name}&quot;?`"
	>
		<form
			:id="formId"
			class="form"
			@submit.prevent="submit"
		>
			<BaseInput
				v-model="form.name"
				label="Name"
				placeholder="e.g. Week 1"
			/>
		</form>

		<template #controls>
			<div class="controls">
				<DialogClose as-child>
					<BaseButton variant="secondary">Cancel</BaseButton>
				</DialogClose>

				<BaseButton
					type="submit"
					:form="formId"
					:disabled="!canSubmit"
				>
					<LoadingSpinner v-if="isLoading" />

					{{ isLoading ? 'Saving...' : 'Save week' }}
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
