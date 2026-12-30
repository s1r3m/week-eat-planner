<script setup lang="ts">
	import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'

	const colorMode = useColorMode()
</script>

<template>
	<ToggleGroupRoot
		v-model="colorMode.preference"
		class="theme-toggle"
		type="single"
		aria-label="Theme picker"
	>
		<ToggleGroupItem
			class="theme-toggle__item"
			value="light"
			:aria-pressed="colorMode.preference === 'light'"
		>
			<Icon name="lucide:sun" />
			Light
		</ToggleGroupItem>

		<ToggleGroupItem
			class="theme-toggle__item"
			value="dark"
			:aria-pressed="colorMode.preference === 'dark'"
		>
			<Icon name="lucide:moon" />
			Dark
		</ToggleGroupItem>

		<ToggleGroupItem
			class="theme-toggle__item"
			value="system"
			:aria-pressed="colorMode.preference === 'system'"
		>
			<Icon name="lucide:monitor" />
			System
		</ToggleGroupItem>
	</ToggleGroupRoot>
</template>

<style scoped>
	.theme-toggle {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-1);
		padding: var(--space-1);
		border-radius: var(--radius-lg);
		background: var(--bg);

		& > * {
			width: 100%;
		}
	}

	.theme-toggle__item {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--space-1);
		padding: var(--space-2);
		border: 0;
		border-radius: var(--radius-md);
		background: inherit;
		font-size: var(--text-12);

		&:hover {
			background-color: var(--bg-navigation-hover);
		}

		&[aria-pressed='true'] {
			background-color: var(--bg-navigation-active);
		}
	}
</style>
