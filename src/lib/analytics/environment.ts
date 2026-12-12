// Where analytics must stay off: the server render (static generation at build time) and
// automated browsers, except our own E2E runs, which opt in explicitly.

interface AnalyticsWindow {
    __ANALYTICS_E2E__?: boolean;
}

/** True while Next.js renders HTML on the server: nothing consent-dependent may end up in it. */
export function isServerRender(): boolean {
    return typeof window === 'undefined';
}

/** Bots and test drivers are not readers; the E2E suites set `__ANALYTICS_E2E__` to be tracked anyway. */
export function isAutomatedBrowser(): boolean {
    return navigator.webdriver === true && (window as unknown as AnalyticsWindow).__ANALYTICS_E2E__ !== true;
}
