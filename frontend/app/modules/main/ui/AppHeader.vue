<script setup lang="ts">
	import LoadingSpinner from '@/common/ui/LoadingSpinner.vue'
	import { getUser } from '@/modules/auth/api/authApi'
	import AppLogo from '@/modules/main/ui/AppLogo.vue'
	import UserMenu from '@/modules/user/ui/UserMenu.vue'

	const { data: user, isLoading } = getUser()
</script>

<template>
	<header class="guest-header">
		<AppLogo />

		<div class="guest-header__controls-wrapper">
			<LoadingSpinner v-if="isLoading" />

			<UserMenu
				v-else
				:user="user!"
			/>
		</div>
	</header>
</template>

<style scoped>
	.guest-header {
		display: flex;
		position: sticky;
		z-index: 1;
		align-items: center;
		justify-content: space-between;
		height: var(--header-height);
		padding: var(--space-4) var(--space-4);
		border-bottom: 1px solid var(--border);
		inset: 0;
		backdrop-filter: blur(var(--blur));
	}

	.guest-header__controls-wrapper {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}
</style>
