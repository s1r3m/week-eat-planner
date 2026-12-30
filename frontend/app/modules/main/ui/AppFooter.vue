<script setup lang="ts">
	import AppNavigation from '@/modules/main/ui/AppNavigation.vue'
</script>

<template>
	<footer class="app-footer">
		<AppNavigation class="nav--mobile" />
	</footer>
</template>

<style scoped>
	.app-footer {
		display: none;
	}

	@media (--mobile) {
		.app-footer {
			display: flex;
			position: fixed;
			z-index: 1;
			bottom: 0;
			left: 50%;
			justify-content: center;
			width: min(100%, var(--container-max-width));
			padding-bottom: env(safe-area-inset-bottom);
			transform: translateX(-50%);
			border-top: 1px solid var(--border);
			backdrop-filter: blur(var(--blur));
		}
	}
</style>
