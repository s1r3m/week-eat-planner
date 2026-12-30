<script setup lang="ts">
	import {
		AvatarFallback,
		AvatarImage,
		AvatarRoot,
		DropdownMenuItem,
		DropdownMenuSeparator,
	} from 'reka-ui'

	import type { UserData } from '@/modules/auth/types'

	import { useGlobalToast } from '@/common/composables/useGlobalToast'
	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseDropdown from '@/common/ui/BaseDropdown.vue'
	import { logoutMutation } from '@/modules/auth/api/authApi'
	import ModeSwitch from '@/modules/main/ui/ModeSwitch.vue'

	defineProps<{
		user?: UserData
	}>()

	const { mutateAsync: logout, isLoading } = logoutMutation()
	const { show } = useGlobalToast()

	const onLogout = async () => {
		try {
			await logout()
		} catch {
			show('Error during logout')
		} finally {
			await navigateTo({ name: 'index' })
		}
	}
</script>

<template>
	<BaseDropdown>
		<template #trigger>
			<BaseButton
				variant="icon"
				:style="{ padding: 0 }"
			>
				<AvatarRoot class="user-menu__avatar">
					<AvatarImage
						v-if="user && user.avatar_url"
						:src="user.avatar_url"
						alt="user menu"
					/>

					<AvatarFallback
						class="user-menu__avatar-fallback"
						:delay-ms="300"
					>
						{{ user?.username[0]?.toUpperCase() ?? '' }}
					</AvatarFallback>
				</AvatarRoot>
			</BaseButton>
		</template>

		<div class="user-menu__info">
			<p class="user-menu__name">{{ user?.username }}</p>

			<p class="user-menu__email">{{ user?.email }}</p>
		</div>

		<DropdownMenuSeparator class="dropdown__separator" />

		<div class="user-menu__theme">
			<p>Theme</p>

			<ModeSwitch />
		</div>

		<DropdownMenuSeparator class="dropdown__separator" />

		<DropdownMenuItem
			class="dropdown__item"
			@click="onLogout"
		>
			<Icon name="lucide:log-out" />
			{{ isLoading ? 'Logging out...' : 'Log out' }}
		</DropdownMenuItem>
	</BaseDropdown>
</template>

<style scoped>
	.user-menu__avatar {
		width: 2.5rem;
		height: 2.5rem;
		overflow: hidden;
		border-radius: var(--radius-full);
	}

	.user-menu__avatar-image {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.user-menu__avatar-fallback {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.5rem;
		height: 2.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		background-color: var(--brand-primary);
		color: var(--text-highlighted-2);
		font-size: var(--text-16);
	}

	.user-menu__theme {
		display: inline-flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-2);
		color: var(--text-muted);
		font-size: var(--text-14);
	}

	.user-menu__theme > * {
		width: 100%;
	}

	.user-menu__info {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-2);
	}

	.user-menu__name {
		font-weight: 700;
		line-height: 1.2;
	}

	.user-menu__email {
		color: var(--text-muted);
		font-size: var(--text-14);
		line-height: 1.16;
	}
</style>
