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
		display: grid;
		grid-template-rows: var(--header-height) minmax(0, 1fr) auto;
		max-width: var(--container-max-width);
		height: 100dvh;
		margin: 0 auto;
	}

	.page {
		min-height: 0;
		overflow-y: auto;
	}
</style>
