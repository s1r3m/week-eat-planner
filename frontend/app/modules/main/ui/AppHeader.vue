<script setup lang="ts">
	import LoadingSpinner from '@/common/ui/LoadingSpinner.vue'
	import { getUser } from '@/modules/auth/api/authApi'
	import AppAuthControls from '@/modules/main/ui/AppAuthControls.vue'
	import AppLogo from '@/modules/main/ui/AppLogo.vue'
	import AppNavigation from '@/modules/main/ui/AppNavigation.vue'
	import UserMenu from '@/modules/user/ui/UserMenu.vue'

	const { data: user, isLoading } = getUser()
</script>

<template>
	<header class="app-header">
		<div class="app-header__left">
			<AppLogo />

			<AppNavigation class="nav--desktop" />
		</div>

		<div class="app-header__controls-wrapper">
			<LoadingSpinner v-if="isLoading" />

			<UserMenu
				v-else-if="user"
				:user="user"
			/>

			<AppAuthControls v-else />
		</div>
	</header>
</template>

<style scoped>
	.app-header {
		display: flex;
		position: sticky;
		z-index: 1;
		top: 0;
		align-items: center;
		justify-content: space-between;
		height: var(--header-height);
		padding: var(--space-4) var(--space-4);
		border-bottom: 1px solid var(--border);
		backdrop-filter: blur(var(--blur));
	}

	.app-header__left {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	.app-header__controls-wrapper {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}
</style>
