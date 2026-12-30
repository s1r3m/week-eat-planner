<template>
	<footer class="guest-footer">
		<p>© 2026 Week Eat Planner</p>

		<p class="text-secondary">
			Design by
			<span class="text-primary">s1r3m</span>
		</p>
	</footer>
</template>

<style scoped>
	.guest-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-4);
		border-top: 1px solid var(--border);
		color: var(--text-muted);
		font-size: var(--text-12);
	}

	@media (--mobile) {
		.guest-footer {
			flex-direction: column;
			justify-content: center;
			gap: var(--space-4);
		}
	}
</style>
