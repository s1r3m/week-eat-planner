<script setup lang="ts">
	import { DialogClose } from 'reka-ui'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseDialog from '@/common/ui/BaseDialog.vue'
	import BaseInput from '@/common/ui/BaseInput.vue'
	import LoadingSpinner from '@/common/ui/LoadingSpinner.vue'
	import { useWeekCreateForm } from '@/modules/weeks/composables/useWeekCreateForm'

	const { canSubmit, form, isLoading, isOpen, submit } = useWeekCreateForm()
	const formId = useId()
</script>

<template>
	<BaseDialog
		v-model="isOpen"
		title="New week"
		description="An empty Monday–Sunday plan, ready to fill."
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
			<div class="form__controls">
				<DialogClose as-child>
					<BaseButton variant="secondary">Cancel</BaseButton>
				</DialogClose>

				<BaseButton
					type="submit"
					:form="formId"
					:disabled="!canSubmit"
				>
					<LoadingSpinner v-if="isLoading" />

					{{ isLoading ? 'Creating...' : 'Create week' }}
				</BaseButton>
			</div>
		</template>
	</BaseDialog>
</template>

<style scoped>
	.form {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.form__controls {
		display: flex;
		justify-content: flex-end;
		gap: var(--space-2);
	}

	@media (--mobile) {
		.form__controls > * {
			width: 100%;
		}
	}
</style>
