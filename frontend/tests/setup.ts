import { afterEach, beforeEach, mock } from 'bun:test'
import {
	computed,
	effectScope,
	isReadonly,
	nextTick,
	reactive,
	readonly,
	ref,
	toValue,
	watch,
} from 'vue'

// Bun runs outside Nuxt, so provide the autoimports used by the TS modules.
Object.assign(globalThis, {
	computed,
	effectScope,
	isReadonly,
	nextTick,
	reactive,
	readonly,
	ref,
	toValue,
	watch,
	defineQuery: (setup: unknown) => setup,
	defineMutation: (setup: unknown) => setup,
	defineQueryOptions: (setup: unknown) => setup,
	defineNuxtPlugin: (setup: unknown) => setup,
	defineNuxtRouteMiddleware: (setup: unknown) => setup,
})

beforeEach(() => {
	const state = new Map<string, unknown>()
	Object.assign(globalThis, {
		useState: (key: string, initial: () => unknown) => {
			if (!state.has(key)) state.set(key, ref(initial()))
			return state.get(key)
		},
		useNuxtApp: mock(() => ({ $api: mock() })),
		useQuery: mock(),
		useMutation: mock(),
		useQueryCache: mock(() => ({})),
		navigateTo: mock(),
		useRoute: mock(),
	})
})

afterEach(() => mock.restore())
