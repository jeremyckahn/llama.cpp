import { browser } from '$app/environment';

/**
 * Returns true if the user's OS is macOS or iOS (Apple platform).
 */
export function isMacPlatform(): boolean {
	if (!browser) return false;

	const platform =
		(navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ||
		navigator.platform ||
		navigator.userAgent ||
		'';

	return /Mac|iPod|iPhone|iPad/i.test(platform);
}

/**
 * Checks if the event triggered the platform's primary modifier key.
 * On macOS / iOS: Command (metaKey).
 * On Windows / Linux: Control (ctrlKey).
 */
export function isModKey(event: KeyboardEvent): boolean {
	return isMacPlatform() ? event.metaKey : event.ctrlKey;
}

/**
 * Gets the display text for the primary modifier key based on the platform.
 * On macOS / iOS: '⌘' or 'cmd'.
 * On Windows / Linux: 'Ctrl' or 'ctrl'.
 */
export function getModKeyLabel(format: 'symbol' | 'short' | 'full' = 'symbol'): string {
	const isMac = isMacPlatform();

	if (format === 'symbol') {
		return isMac ? '⌘' : 'Ctrl';
	}

	if (format === 'short') {
		return isMac ? 'cmd' : 'ctrl';
	}

	return isMac ? 'Command' : 'Ctrl';
}
