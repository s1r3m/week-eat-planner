<script setup lang="ts">
	import type { WeekPreview } from '@/modules/weeks/types'

	import { DAYS } from '@/modules/weeks/constants'
	import WeekMenu from '@/modules/weeks/ui/WeekMenu.vue'

	const props = defineProps<{
		week: WeekPreview
	}>()

	defineEmits<{
		delete: []
		edit: []
	}>()

	const slots = computed(() => props.week.meal_slots ?? [])
	const slotCount = computed(() => slots.value.length)
	const filled = computed(
		() => slots.value.filter((s) => s.recipe_id !== null).length,
	)
	const notesCount = computed(
		() => slots.value.filter((s) => s.recipe_id).length, // TODO: use notes after implemented
	)
</script>

<template>
	<NuxtLink :to="{ name: 'weeks-id', params: { id: week.id } }">
		<div class="week-card">
			<div class="week-card__header">
				<h3 class="week-card__header-title">{{ week.name }}</h3>

				<WeekMenu
					@edit="$emit('edit')"
					@delete="$emit('delete')"
				/>
			</div>

			<div class="week-card__preview">
				<div
					v-for="day in DAYS"
					:key="day"
					class="week-card__preview-header"
				>
					{{ day[0] }}
				</div>

				<div
					v-for="slot in slots"
					:key="slot.id"
					class="week-card__preview-slot"
					:class="{ 'week-card__preview-slot--filled': slot.recipe_id }"
				></div>
			</div>

			<div class="week-card__state">
				<div class="week-card__state-progress">
					<div
						class="week-card__state-progress-value"
						:style="{
							width: `${slotCount > 0 ? (filled / slotCount) * 100 : 0}%`,
						}"
					></div>
				</div>

				<div class="week-card__state-description">
					<p class="week-card__state-counter">
						<span>{{ filled }}</span>
						/
						<span>{{ slotCount }}</span>
						planned
					</p>

					<p class="week-card__state-notes">
						<span>{{ notesCount }}</span>
						notes
					</p>
				</div>
			</div>
		</div>
	</NuxtLink>
</template>

<style scoped>
	.week-card {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding: var(--space-4);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background-color: var(--bg-elevated);
	}

	.week-card__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		color: var(--text-muted);
	}

	.week-card__header-title {
		color: var(--text);
		font-size: var(--text-20);
		font-weight: 700;
		line-height: 1.2;
		text-transform: capitalize;
	}

	.week-card__preview {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: var(--space-2);
	}

	.week-card__preview-header {
		width: 100%;
		height: 1rem;
		text-align: center;
	}

	.week-card__preview-slot {
		width: 100%;
		height: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-md);
		background-color: var(--bg);
	}

	.week-card__preview-slot--filled {
		background-color: var(--brand-primary);
	}

	.week-card__state {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.week-card__state-progress {
		width: 100%;
		height: var(--space-2);
		border-radius: var(--radius-full);
		background-color: var(--bg);
	}

	.week-card__state-progress-value {
		height: 100%;
		border-radius: inherit;
		background-color: var(--brand-primary);
	}

	.week-card__state-description {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.week-card__state-counter {
		color: var(--text);
		font-size: var(--text-14);
		font-weight: 700;
		line-height: 1.2;
	}

	.week-card__state-notes {
		color: var(--text-muted);
	}
</style>
