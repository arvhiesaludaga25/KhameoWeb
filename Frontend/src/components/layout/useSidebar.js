// Whether the Sidebar shows in full or as icons only. No backend calls.

import { useCallback, useEffect, useState } from 'react';
import useMediaQuery from '../../hooks/useMediaQuery';

// "Minimize sidebar" is remembered in this browser.
const MINIMIZED_KEY = 'khameo.sidebarMinimized';

function readMinimized() {
    try {
        return localStorage.getItem(MINIMIZED_KEY) === '1';
    } catch {
        return false;
    }
}

function writeMinimized(minimized) {
    try {
        if (minimized) localStorage.setItem(MINIMIZED_KEY, '1');
        else localStorage.removeItem(MINIMIZED_KEY);
    } catch {
        // Storage blocked: the choice lasts until a reload.
    }
}

/**
 * { expanded, overlay, toggle, close }
 * - From 1024px up there's room for both: the sidebar shows in full and the page sits beside it, until it's minimized.
 * - In a smaller window it shows icons only. Maximizing opens it on top of the page (`overlay`) until `close()`,
 *   Esc, or the window gets bigger. That isn't remembered.
 */
export default function useSidebar() {
    const roomy = useMediaQuery('(width >= 64rem)');
    const [minimized, setMinimized] = useState(readMinimized);
    const [opened, setOpened] = useState(false);

    // Resizing past 1024px starts a small window with icons only again.
    const [wasRoomy, setWasRoomy] = useState(roomy);
    if (roomy !== wasRoomy) {
        setWasRoomy(roomy);
        setOpened(false);
    }

    const overlay = !roomy && opened;
    const expanded = roomy ? !minimized : opened;

    const close = useCallback(() => setOpened(false), []);

    function toggle() {
        if (roomy) {
            setMinimized(!minimized);
            writeMinimized(!minimized);
        } else {
            setOpened(!opened);
        }
    }

    useEffect(() => {
        if (!overlay) return undefined;
        const closeOnEscape = (event) => event.key === 'Escape' && close();
        document.addEventListener('keydown', closeOnEscape);
        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [overlay, close]);

    return { expanded, overlay, toggle, close };
}
