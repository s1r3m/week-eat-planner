<script setup lang="ts">
	import AppFooter from '@/modules/main/ui/AppFooter.vue'
	import AppHeader from '@/modules/main/ui/AppHeader.vue'
</script>

<template>
	<div class="layout-container">
		<AppHeader />

		<main class="page">
			<slot></slot>
		</main>

		<AppFooter />
	</div>
</template>

<style scoped>
	.layout-container {
		max-width: var(--container-max-width);
		margin: 0 auto;
	}

	.page {
		@media (--mobile) {
			padding-bottom: calc(var(--header-height) + env(safe-area-inset-bottom));
		}
	}
</style>
