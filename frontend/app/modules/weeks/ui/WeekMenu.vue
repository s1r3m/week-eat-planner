<script setup lang="ts">
	import { DropdownMenuItem, DropdownMenuSeparator } from 'reka-ui'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseDropdown from '@/common/ui/BaseDropdown.vue'

	defineEmits<{
		delete: []
		edit: []
	}>()
</script>

<template>
	<BaseDropdown class="menu">
		<template #trigger>
			<BaseButton variant="icon">
				<Icon name="lucide:ellipsis" />
			</BaseButton>
		</template>

		<DropdownMenuItem
			class="dropdown__item dropdown__item--disabled"
			disabled
			@click.prevent="$emit('edit')"
		>
			<Icon name="lucide:pen" />

			Edit
		</DropdownMenuItem>

		<DropdownMenuItem
			class="dropdown__item dropdown__item--disabled"
			disabled
			@click.prevent=""
		>
			<Icon name="lucide:copy" />

			Duplicate
		</DropdownMenuItem>

		<DropdownMenuSeparator class="dropdown__separator" />

		<DropdownMenuItem
			class="dropdown__item dropdown__item--danger"
			@click.prevent="$emit('delete')"
		>
			<Icon name="lucide:trash-2" />

			Delete...
		</DropdownMenuItem>
	</BaseDropdown>
</template>
