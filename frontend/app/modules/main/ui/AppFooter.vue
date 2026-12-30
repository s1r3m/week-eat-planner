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
			justify-content: center;
			width: 100%;
			border-top: 1px solid var(--border);
		}
	}
</style>
