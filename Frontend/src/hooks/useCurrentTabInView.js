import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * For a row of tabs that scrolls sideways on small screens: keeps the current page's tab in sight.
 * Put the ref on the scrolling row. The row needs `relative`, and the current tab aria-current="page"
 * (NavLink sets it) or data-current.
 */
export default function useCurrentTabInView() {
    const ref = useRef(null);
    const { pathname } = useLocation();

    useEffect(() => {
        const row = ref.current;
        const tab = row?.querySelector('[aria-current="page"], [data-current]');
        if (tab) row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    }, [pathname]);

    return ref;
}
