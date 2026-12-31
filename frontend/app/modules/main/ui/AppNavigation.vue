<script setup lang="ts">
	import { useAppNavigation } from '@/modules/main/composables/useAppNavigation'

	const { navLinks } = useAppNavigation()
</script>

<template>
	<nav aria-label="App main navigation">
		<NuxtLink
			v-for="link in navLinks"
			:key="link.to"
			:to="{ name: link.to }"
			class="nav__item"
			active-class="nav__item--active"
		>
			<Icon
				class="nav__icon"
				:name="link.icon"
			/>
			{{ link.title }}
		</NuxtLink>
	</nav>
</template>

<style scoped>
	.nav--desktop {
		display: flex;
		gap: var(--space-2);
		padding: var(--space-2);
	}

	.nav--mobile {
		display: none;
	}

	.nav__item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-lg);
		font-size: var(--text-14);

		&:hover {
			background-color: var(--bg-navigation-hover);
		}
	}

	.nav__item--active {
		background-color: var(--bg-navigation-active);
	}

	.nav__icon {
		display: none;
	}

	@media (--mobile) {
		.nav--desktop {
			display: none;
		}

		.nav--mobile {
			display: flex;
			justify-content: space-around;
			width: 100%;
		}

		.nav__icon {
			display: block;
		}
	}
</style>
