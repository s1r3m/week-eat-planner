<script setup lang="ts">
	defineProps<{
		hint?: string
		name: string
	}>()
</script>

<template>
	<div class="page-title">
		<div class="page-title__header">
			<h2 class="page-title__name">{{ name }}</h2>

			<p
				v-if="hint"
				class="page-title__hint"
			>
				{{ hint }}
			</p>
		</div>

		<div class="page-title__controls">
			<slot name="controls"></slot>
		</div>
	</div>
</template>

<style scoped>
	.page-title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 3rem;
	}

	.page-title__header {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.page-title__name {
		font-size: var(--text-24);
		font-weight: 700;
		line-height: 1.2;
		text-transform: capitalize;
	}

	.page-title__hint {
		color: var(--text-muted);
		font-size: var(--text-14);
		line-height: 1.133;
	}

	.page-title__controls {
		display: flex;
		align-self: flex-end;
		gap: var(--space-2);
	}

	@media (--mobile) {
		.page-title__hint {
			display: none;
		}
	}
</style>
