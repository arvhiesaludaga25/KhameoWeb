import { useCallback, useSyncExternalStore } from 'react';

/**
 * The `desktop:` variant in src/styles/index.css, for JavaScript. Keep the two the same.
 * Not for choosing classes: use `mobile:` and `desktop:` for that.
 */
export const DESKTOP_QUERY = '(not (pointer: coarse)) and (width >= 30rem), (width >= 64rem)';

/** True while the screen matches a CSS media query, e.g. useMediaQuery('(width >= 64rem)'). */
export default function useMediaQuery(query) {
    const subscribe = useCallback(
        (onChange) => {
            const list = window.matchMedia(query);
            list.addEventListener('change', onChange);
            return () => list.removeEventListener('change', onChange);
        },
        [query],
    );

    return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
