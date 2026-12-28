<script setup lang="ts">
	import BaseButton from '@/common/ui/BaseButton.vue'
	import PageErrorState from '@/common/ui/PageErrorState.vue'
	import PageLoadingState from '@/common/ui/PageLoadingState.vue'
	import PageTitle from '@/common/ui/PageTitle.vue'
	import { useWeekCreateDialog } from '@/modules/weeks/composables/useWeekCreateDialog'
	import WeekCreateDialog from '@/modules/weeks/ui/WeekCreateDialog.vue'
	import WeekGrid from '@/modules/weeks/ui/WeekGrid.vue'
	import { getWeeks } from '~/modules/weeks/api/weeksApi'

	definePageMeta({
		auth: 'required',
	})

	const { data: weeks, error, refresh } = useQuery(getWeeks())
	const { open } = useWeekCreateDialog()

	const SLOT_COVER = [
		{
			id: 1,
			text: 'Recipe',
			type: 'recipe',
		},
		{
			id: 2,
			text: 'Note (e.g. Eat Out)',
			type: 'note',
		},
		{
			id: 3,
			text: 'Empty',
			type: 'empty',
		},
	]
</script>

<template>
	<div class="page-container">
		<PageTitle
			name="My Weeks"
			hint="Reusable Monday–Sunday plans. Open one to fill slots and get its grocery list."
		>
			<template #controls>
				<BaseButton
					aria-label="Create week"
					@click="open"
				>
					<Icon
						name="lucide:plus"
						:size="24"
					/>

					<span class="page-title__button-label">Create week</span>
				</BaseButton>
			</template>
		</PageTitle>

		<div class="legend">
			<div
				v-for="item in SLOT_COVER"
				:key="item.id"
				class="legend__item"
			>
				<div
					class="legend__item-color"
					:class="`legend__item--${item.type}`"
				></div>

				<p class="legend__item-text">{{ item.text }}</p>
			</div>
		</div>

		<PageErrorState
			v-if="error"
			name="weeks"
			:error="error"
			@retry="refresh"
		/>

		<PageLoadingState
			v-else-if="weeks === undefined"
			name="weeks"
		/>

		<WeekGrid
			v-else
			:weeks="weeks"
		/>

		<WeekCreateDialog />
	</div>
</template>

<style scoped>
	.page-container {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.legend {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.legend__item {
		display: flex;
		gap: var(--space-2);
		color: var(--text-muted);
		font-size: var(--text-12);
		line-height: 1.16;
	}

	.legend__item-color {
		width: 1rem;
		height: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
	}

	.legend__item--recipe {
		background-color: var(--brand-primary);
	}

	.legend__item--note {
		background-color: var(--warning);
	}

	.legend__item--empty {
		background-color: var(--bg-elevated);
	}

	@media (--mobile) {
		.page-title__button-label {
			display: none;
		}
	}
</style>
