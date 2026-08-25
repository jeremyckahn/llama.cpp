import { page } from '$app/state';
import { NEW_CHAT_TAB_ID } from '$lib/constants';
import { KeyboardKey } from '$lib/enums';
import { conversationsStore, settingsStore, tabsStore } from '$lib/stores';
import { isModKey } from '$lib/utils';

interface KeyboardShortcutsCallbacks {
	activateSearchMode?: () => void;
	editActiveConversation?: () => void;
	exportActiveConversation?: () => void;
	onSearchActivated?: () => void;
	deleteActiveConversation?: () => void;
	navigateToPrevConversation?: () => void;
	navigateToNextConversation?: () => void;
	navigateToPrevTab?: () => void;
	navigateToNextTab?: () => void;
	toggleSidebar?: () => void;
}

export function useKeyboardShortcuts(callbacks: KeyboardShortcutsCallbacks) {
	function handleKeydown(event: KeyboardEvent) {
		if (event.defaultPrevented) return;

		const mod = isModKey(event);
		const key = event.key.toLowerCase();

		if (mod && !event.shiftKey && !event.altKey && key === 'k') {
			event.preventDefault();
			callbacks.activateSearchMode?.();
			callbacks.onSearchActivated?.();
			return;
		}

		if (mod && !event.shiftKey && !event.altKey && key === 'b') {
			event.preventDefault();
			callbacks.toggleSidebar?.();
			return;
		}

		if (mod && event.shiftKey && !event.altKey && key === 'o') {
			event.preventDefault();
			void conversationsStore.openNewChat();
			return;
		}

		if (mod && event.shiftKey && !event.altKey && key === 'e') {
			event.preventDefault();
			callbacks.editActiveConversation?.();
			return;
		}

		if (mod && event.shiftKey && !event.altKey && key === 's') {
			event.preventDefault();
			callbacks.exportActiveConversation?.();
			return;
		}

		if (mod && event.shiftKey && !event.altKey && key === 'x') {
			// close-tab only makes sense with conversation tabs enabled
			if (!settingsStore.config.conversationTabs) return;

			event.preventDefault();

			const activeId =
				page.params.id ?? (page.route.id === '/(chat)' ? NEW_CHAT_TAB_ID : undefined);

			if (activeId) {
				void tabsStore.close(activeId, activeId);
			}
			return;
		}

		if (mod && event.shiftKey && !event.altKey && key === 'd') {
			event.preventDefault();
			callbacks.deleteActiveConversation?.();
			return;
		}

		if (mod && event.shiftKey && !event.altKey && (event.key === KeyboardKey.ARROW_UP || key === 'arrowup')) {
			event.preventDefault();
			callbacks.navigateToPrevConversation?.();
			return;
		}

		if (mod && event.shiftKey && !event.altKey && (event.key === KeyboardKey.ARROW_DOWN || key === 'arrowdown')) {
			event.preventDefault();
			callbacks.navigateToNextConversation?.();
			return;
		}

		if (mod && event.altKey && event.shiftKey && event.code === KeyboardKey.BRACKET_LEFT) {
			event.preventDefault();
			callbacks.navigateToPrevTab?.();
			return;
		}

		if (mod && event.altKey && event.shiftKey && event.code === KeyboardKey.BRACKET_RIGHT) {
			event.preventDefault();
			callbacks.navigateToNextTab?.();
			return;
		}
	}

	return { handleKeydown };
}
