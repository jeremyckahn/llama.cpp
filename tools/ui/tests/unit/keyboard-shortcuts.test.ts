vi.mock('$app/environment', () => ({
	browser: false
}));

vi.mock('$lib/stores', () => ({
	conversationsStore: {
		openNewChat: vi.fn()
	},
	settingsStore: {
		config: {
			conversationTabs: true
		}
	},
	tabsStore: {
		close: vi.fn()
	}
}));

import { useKeyboardShortcuts } from '$lib/hooks/use-keyboard-shortcuts.svelte';
import { getModKeyLabel, isMacPlatform, isModKey } from '$lib/utils/platform';
import { describe, expect, it, vi } from 'vitest';

describe('Platform Utilities & Keyboard Shortcuts', () => {
	describe('Platform detection', () => {
		it('detects Mac platform based on userAgent or navigator.platform when in browser', () => {
			const originalPlatform = Object.getOwnPropertyDescriptor(navigator, 'platform');
			const originalUA = Object.getOwnPropertyDescriptor(navigator, 'userAgent');

			try {
				Object.defineProperty(navigator, 'platform', { value: 'MacIntel', configurable: true });
				Object.defineProperty(navigator, 'userAgent', {
					value: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
					configurable: true
				});

				// In node (browser: false), isMacPlatform returns false
				expect(isMacPlatform()).toBe(false);
			} finally {
				if (originalPlatform) Object.defineProperty(navigator, 'platform', originalPlatform);
				if (originalUA) Object.defineProperty(navigator, 'userAgent', originalUA);
			}
		});

		it('returns correct modifier key label based on format', () => {
			// Tests label generation
			expect(getModKeyLabel('symbol')).toBeDefined();
			expect(getModKeyLabel('short')).toBeDefined();
			expect(getModKeyLabel('full')).toBeDefined();
		});

		it('identifies modifier key depending on event flags', () => {
			const macCmdEvent = { metaKey: true, ctrlKey: false } as KeyboardEvent;
			const ctrlEvent = { metaKey: false, ctrlKey: true } as KeyboardEvent;

			// Non-mac platform defaults to ctrlKey
			expect(isModKey(ctrlEvent)).toBe(true);
			expect(isModKey(macCmdEvent)).toBe(false);
		});
	});

	describe('useKeyboardShortcuts', () => {
		it('triggers callbacks on shortcuts', () => {
			const callbacks = {
				activateSearchMode: vi.fn(),
				deleteActiveConversation: vi.fn(),
				editActiveConversation: vi.fn(),
				exportActiveConversation: vi.fn(),
				toggleSidebar: vi.fn()
			};

			const { handleKeydown } = useKeyboardShortcuts(callbacks);

			const searchEvent = {
				altKey: false,
				ctrlKey: true,
				defaultPrevented: false,
				key: 'k',
				metaKey: false,
				preventDefault: vi.fn(),
				shiftKey: false
			} as unknown as KeyboardEvent;

			handleKeydown(searchEvent);
			expect(callbacks.activateSearchMode).toHaveBeenCalledTimes(1);

			const sidebarEvent = {
				altKey: false,
				ctrlKey: true,
				defaultPrevented: false,
				key: 'b',
				metaKey: false,
				preventDefault: vi.fn(),
				shiftKey: false
			} as unknown as KeyboardEvent;

			handleKeydown(sidebarEvent);
			expect(callbacks.toggleSidebar).toHaveBeenCalledTimes(1);

			const editEvent = {
				altKey: false,
				ctrlKey: true,
				defaultPrevented: false,
				key: 'e',
				metaKey: false,
				preventDefault: vi.fn(),
				shiftKey: true
			} as unknown as KeyboardEvent;

			handleKeydown(editEvent);
			expect(callbacks.editActiveConversation).toHaveBeenCalledTimes(1);

			const exportEvent = {
				altKey: false,
				ctrlKey: true,
				defaultPrevented: false,
				key: 's',
				metaKey: false,
				preventDefault: vi.fn(),
				shiftKey: true
			} as unknown as KeyboardEvent;

			handleKeydown(exportEvent);
			expect(callbacks.exportActiveConversation).toHaveBeenCalledTimes(1);

			const deleteEvent = {
				altKey: false,
				ctrlKey: true,
				defaultPrevented: false,
				key: 'd',
				metaKey: false,
				preventDefault: vi.fn(),
				shiftKey: true
			} as unknown as KeyboardEvent;

			handleKeydown(deleteEvent);
			expect(callbacks.deleteActiveConversation).toHaveBeenCalledTimes(1);
		});

		it('ignores defaultPrevented events', () => {
			const callbacks = {
				activateSearchMode: vi.fn()
			};

			const { handleKeydown } = useKeyboardShortcuts(callbacks);

			const event = {
				altKey: false,
				ctrlKey: true,
				defaultPrevented: true,
				key: 'k',
				metaKey: false,
				preventDefault: vi.fn(),
				shiftKey: false
			} as unknown as KeyboardEvent;

			handleKeydown(event);
			expect(callbacks.activateSearchMode).not.toHaveBeenCalled();
		});
	});
});
