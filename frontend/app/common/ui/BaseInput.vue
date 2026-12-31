<script setup lang="ts">
	import BaseButton from '@/common/ui/BaseButton.vue'

	type InputMode = 'email' | 'numeric' | 'text'
	type InputType = 'number' | 'password' | 'text'

	const props = withDefaults(
		defineProps<{
			autocomplete?: string
			error?: string
			id?: string
			label: string
			mode?: InputMode
			placeholder?: string
			type?: InputType
		}>(),
		{ autocomplete: 'off', mode: 'text', placeholder: '', type: 'text' },
	)

	const model = defineModel<number | string>({ default: '' })
	const id = props.id ?? useId()
	const errorId = `${id}-error`
	const revealed = ref<boolean>(false)
	const inputType = computed(() =>
		props.type === 'password' && revealed.value ? 'text' : props.type,
	)
</script>

<template>
	<div class="base-input">
		<label
			class="base-input__label"
			:for="id"
		>
			{{ label }}
		</label>

		<div class="base-input__wrapper">
			<slot name="icon-left"></slot>

			<input
				:id="id"
				v-model="model"
				class="base-input__input"
				:autocomplete="autocomplete"
				:inputmode="mode"
				:placeholder="placeholder"
				:type="inputType"
				:aria-invalid="!!error"
				:aria-describedby="error ? errorId : undefined"
			/>

			<slot name="icon-right">
				<BaseButton
					v-if="type == 'password'"
					class="base-input__password-icon"
					variant="icon"
					aria-label="Toggle password visibility"
					:aria-pressed="revealed"
					@click="revealed = !revealed"
				>
					<Icon
						:name="revealed ? 'lucide:eye' : 'lucide:eye-closed'"
						:size="24"
					/>
				</BaseButton>
			</slot>
		</div>

		<small
			v-if="error"
			:id="errorId"
			class="base-input__error"
		>
			{{ error }}
		</small>
	</div>
</template>

<style scoped>
	.base-input {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.base-input__label {
		font-size: var(--text-14);
		line-height: 1.16;
	}

	.base-input__wrapper {
		display: flex;
		align-items: center;
		height: 48px;
		padding: var(--space-2);
		transition: border-color var(--duration-fast);
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background-color: var(--bg-elevated);

		&:focus-within {
			border-color: var(--brand-primary);
			outline: none;
		}
	}

	.base-input__input {
		flex: 1;
		border: none;
		outline: none;
		background: transparent;
	}

	.base-input__password-icon {
		color: var(--text-muted);
	}

	.base-input--disabled {
		@mixin control-disabled;
	}

	.base-input__error {
		color: var(--danger);
	}

	.base-input__wrapper:has(+ .base-input__error) {
		border-color: var(--danger);
	}
</style>
