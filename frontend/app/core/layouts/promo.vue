<script setup lang="ts">
	import PromoFooter from '@/modules/main/ui/PromoFooter.vue'
	import PromoHeader from '@/modules/main/ui/PromoHeader.vue'
</script>

<template>
	<div class="layout-container">
		<PromoHeader />

		<main>
			<slot></slot>
		</main>

		<PromoFooter />
	</div>
</template>

<style scoped>
	.layout-container {
		display: grid;
		grid-template-rows: min-content 1fr min-content;
		max-width: var(--container-max-width);
		height: 100dvh;
		margin: 0 auto;
	}
</style>
