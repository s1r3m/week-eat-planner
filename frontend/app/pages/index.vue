<script setup lang="ts">
	import PromoHero from '@/modules/main/ui/PromoHero.vue'

	definePageMeta({
		auth: 'public',
		layout: 'promo',
		redirectAuthenticated: true,
	})
</script>

<template>
	<PromoHero />
</template>
