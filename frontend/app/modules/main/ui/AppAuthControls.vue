<script setup lang="ts">
	import BaseButton from '@/common/ui/BaseButton.vue'
	import { useAuthControls } from '@/modules/main/composables/useAuthControls'

	const { showLogin, showSignup } = useAuthControls()
</script>

<template>
	<div class="header-controls">
		<BaseButton
			v-if="showLogin"
			variant="secondary"
			@click="navigateTo({ name: 'login' })"
		>
			Login
		</BaseButton>

		<BaseButton
			v-if="showSignup"
			@click="navigateTo({ name: 'signup' })"
		>
			Register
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
