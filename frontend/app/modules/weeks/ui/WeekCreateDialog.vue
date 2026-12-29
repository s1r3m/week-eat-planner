<script setup lang="ts">
	import { DialogClose } from 'reka-ui'

	import type { WeekCreatePayload } from '@/modules/weeks/types'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseDialog from '@/common/ui/BaseDialog.vue'
	import BaseInput from '@/common/ui/BaseInput.vue'
	import LoadingSpinner from '@/common/ui/LoadingSpinner.vue'
	import { createWeekMutation } from '@/modules/weeks/api/weeksApi'
	import { useWeekCreateDialog } from '@/modules/weeks/composables/useWeekCreateDialog'

	const { close, isOpen } = useWeekCreateDialog()
	const { mutate: create, isLoading } = createWeekMutation()

	const form = ref<WeekCreatePayload>({ name: '' })
	const formId = useId()

	const onSubmit = () => {
		create({ name: form.value.name.trim() })
		close()
		form.value = { name: '' }
	}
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
			@submit.prevent="onSubmit"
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
					:disabled="!form.name.trim() || isLoading"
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
