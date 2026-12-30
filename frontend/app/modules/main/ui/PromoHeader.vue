<script setup lang="ts">
	import AppAuthControls from '@/modules/main/ui/AppAuthControls.vue'
	import AppLogo from '@/modules/main/ui/AppLogo.vue'
</script>

<template>
	<header class="promo-header">
		<AppLogo />

		<AppAuthControls />
	</header>
</template>

<style scoped>
	.promo-header {
		display: flex;
		position: sticky;
		z-index: 1;
		align-items: center;
		justify-content: space-between;
		height: var(--header-height);
		padding: var(--space-4) var(--space-1);
		border-bottom: 1px solid var(--border);
		inset: 0;
		backdrop-filter: blur(var(--blur));
	}
</style>
