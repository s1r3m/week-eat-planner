<script setup lang="ts">
	import BaseAlert from '@/common/ui/BaseAlert.vue'
	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseInput from '@/common/ui/BaseInput.vue'
	import { useSignupForm } from '@/modules/auth/composables/useSignupForm'

	const emit = defineEmits<{
		sucess: []
	}>()

	const { clearError, errors, form, isLoading, register, serverError } =
		useSignupForm()
	const formId = useId()

	const onSubmit = async () => {
		const result = await register()
		if (!result) return

		emit('sucess')
	}
</script>

<template>
	<div class="auth-form">
		<form
			:id="formId"
			class="auth-form__form"
			header="Register"
			description="Create your account"
			@submit.prevent="onSubmit"
		>
			<BaseAlert
				v-if="serverError"
				:message="serverError"
				variant="error"
				@close="serverError = null"
			/>

			<BaseInput
				v-model="form.username"
				label="Username"
				placeholder="Enter username"
				autocomplete="username"
				:error="errors.username"
				@update:model-value="clearError('username')"
			/>

			<BaseInput
				v-model="form.email"
				label="Email"
				autocomplete="email"
				mode="email"
				placeholder="Enter email"
				:error="errors.email"
				@update:model-value="clearError('email')"
			/>

			<BaseInput
				v-model="form.password"
				label="Password"
				type="password"
				placeholder="Enter password"
				autocomplete="new-password"
				:error="errors.password"
				@update:model-value="clearError('password')"
			/>

			<BaseButton
				type="submit"
				:disabled="isLoading"
			>
				{{ isLoading ? 'Creating a profile...' : 'Register' }}
			</BaseButton>
		</form>

		<div class="auth-form__link-wrapper">
			<span>Already have an account?</span>

			<NuxtLink
				:to="{ name: 'login' }"
				class="auth-form__link"
			>
				Log in!
			</NuxtLink>
		</div>
	</div>
</template>

<style scoped>
	.auth-form {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.auth-form__form {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.auth-form__link-wrapper {
		display: flex;
		justify-content: center;
		color: var(--text-muted);
		font-size: var(--text-14);
		gap: var(--space-1);
	}

	.auth-form__link {
		color: var(--brand-primary);
	}
</style>
