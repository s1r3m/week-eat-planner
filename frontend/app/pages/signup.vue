<script setup lang="ts">
	import AuthCard from '@/modules/auth/ui/AuthCard.vue'
	import AuthSignupForm from '@/modules/auth/ui/AuthSignupForm.vue'
	import { getRedirectTarget } from '@/modules/auth/utils/session'

	definePageMeta({
		auth: 'guest',
		layout: 'promo',
	})

	const route = useRoute()
	const onSuccess = async () => {
		await navigateTo(getRedirectTarget(route.query.redirect))
	}
</script>

<template>
	<div class="page-container">
		<AuthCard
			header="Join us"
			description="Register your account"
		>
			<AuthSignupForm @sucess="onSuccess" />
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
