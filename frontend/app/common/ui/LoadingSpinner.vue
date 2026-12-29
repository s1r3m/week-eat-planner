<template>
	<Icon
		class="spinner"
		name="lucide:loader-circle"
	/>
</template>

<style scoped>
	.spinner {
		animation: spin 1s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
</style>
