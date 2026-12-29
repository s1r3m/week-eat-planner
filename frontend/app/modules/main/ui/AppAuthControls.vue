<script setup lang="ts">
	import BaseButton from '@/common/ui/BaseButton.vue'
	import { useAuthControls } from '@/modules/main/composables/useAuthControls'

	const emits = defineEmits<{
		navigate: []
	}>()

	const { isLoading, showLogin, showSignup, showLogout, navigate, onLogout } =
		useAuthControls(() => emits('navigate'))
</script>

<template>
	<div class="header-controls">
		<BaseButton
			v-if="showLogin"
			variant="secondary"
			@click="navigate('login')"
		>
			Login
		</BaseButton>

		<BaseButton
			v-if="showSignup"
			@click="navigate('signup')"
		>
			Register
		</BaseButton>

		<BaseButton
			v-if="showLogout"
			variant="danger"
			:disabled="isLoading"
			@click="onLogout"
		>
			{{ isLoading ? 'Logging out...' : 'Logout' }}
		</BaseButton>
	</div>
</template>

<style scoped>
	.header-controls {
		display: flex;
		align-items: center;
		padding: var(--space-4);
		gap: var(--space-4);
	}

	.header-controls > * {
		width: 100%;
	}
</style>
