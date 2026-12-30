<script setup lang="ts">
	import AuthCard from '@/modules/auth/ui/AuthCard.vue'
	import AuthLoginForm from '@/modules/auth/ui/AuthLoginForm.vue'

	definePageMeta({
		auth: 'guest',
		layout: 'promo',
	})
</script>

<template>
	<div class="page-container">
		<AuthCard
			header="Welcome back"
			description="Login to your account"
		>
			<AuthLoginForm />
		</AuthCard>
	</div>
</template>

<style scoped>
	.page-container {
		display: flex;
		justify-content: center;
		margin-top: var(--space-4);
	}
</style>
