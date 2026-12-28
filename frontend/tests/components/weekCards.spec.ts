/* eslint-disable camelcase -- API schemas use snake_case fields. */
import { DropdownMenuItem } from 'reka-ui'
import { assert, expect, it } from 'vitest'
import { h } from 'vue'

import type { WeekPreview } from '@/modules/weeks/types'

import WeekCard from '@/modules/weeks/ui/WeekCard.vue'
import WeekGrid from '@/modules/weeks/ui/WeekGrid.vue'
import WeekMenu from '@/modules/weeks/ui/WeekMenu.vue'

import { mountComposable } from '../helpers/composable'
import { week } from '../helpers/fixtures'
import { uiStubs } from '../helpers/ui'

it.each([
	{ name: 'missing', slots: undefined },
	{ name: 'null', slots: null },
	{ name: 'empty', slots: [] },
])('renders zero occupancy for $name meal slots', ({ slots }) => {
	const preview: WeekPreview = {
		...week(),
		// @ts-expect-error -- Exercise malformed API responses with missing or null slots.
		meal_slots: slots,
	}
	const { wrapper } = mountComposable(() => null, {
		render: () => h(WeekCard, { week: preview }),
		stubs: { ...uiStubs, WeekMenu: true },
	})
	expect(wrapper.get('h3').text()).toBe('Week one')
	expect(wrapper.findAll('.week-card__preview-slot')).toHaveLength(0)
	expect(wrapper.get('.week-card__state-counter').text()).toMatch(
		/0\s*\/\s*0\s*planned/,
	)
	expect(wrapper.get('.week-card__state-notes').text()).toBe('0 notes')
	expect(
		wrapper.get('.week-card__state-progress-value').attributes('style'),
	).toBe('width: 0%;')
})

it('renders slot occupancy and forwards card actions through the grid', async () => {
	const preview = {
		...week(),
		meal_slots: [
			{
				id: 'breakfast',
				day_of_week: 'MONDAY',
				meal_type: 'BREAKFAST',
				recipe_id: 'recipe-1',
			},
			{
				id: 'lunch',
				day_of_week: 'MONDAY',
				meal_type: 'LUNCH',
				recipe_id: null,
			},
		],
	} satisfies WeekPreview
	const { wrapper } = mountComposable(() => null, {
		render: () => h(WeekGrid, { weeks: [preview] }),
		stubs: {
			...uiStubs,
			BaseDropdown: { template: '<div><slot name="trigger" /><slot /></div>' },
			DropdownMenuItem: {
				props: { disabled: Boolean },
				emits: ['click'],
				template:
					'<button type="button" :disabled="disabled" @click="$emit(\'click\', $event)"><slot /></button>',
			},
			DropdownMenuSeparator: true,
		},
	})
	expect(wrapper.get('h3').text()).toBe('Week one')
	expect(wrapper.findAll('.week-card__preview-slot')).toHaveLength(2)
	expect(wrapper.findAll('.week-card__preview-slot--filled')).toHaveLength(1)
	expect(wrapper.get('.week-card__state-counter').text()).toMatch(
		/1\s*\/\s*2\s*planned/,
	)
	expect(
		wrapper.get('.week-card__state-progress-value').attributes('style'),
	).toBe('width: 50%;')
	expect(wrapper.get('.week-card__state-notes').text()).toBe('1 notes')
	const items = wrapper.findAllComponents(DropdownMenuItem)
	const [edit, duplicate, remove] = items
	assert.isDefined(edit)
	assert.isDefined(duplicate)
	assert.isDefined(remove)
	expect(items.map((item) => item.props('disabled'))).toEqual([
		true,
		true,
		false,
	])
	// These actions remain disabled in the UI, but their event wiring is retained.
	edit.vm.$emit('click', new MouseEvent('click'))
	duplicate.vm.$emit('click', new MouseEvent('click'))
	await remove.trigger('click')
	expect(wrapper.getComponent(WeekMenu).emitted('edit')).toEqual([[]])
	expect(wrapper.getComponent(WeekMenu).emitted('delete')).toEqual([[]])
	expect(wrapper.getComponent(WeekGrid).emitted('edit')).toEqual([['week-1']])
	expect(wrapper.getComponent(WeekGrid).emitted('delete')).toEqual([
		[{ id: 'week-1', name: 'Week one' }],
	])
})
