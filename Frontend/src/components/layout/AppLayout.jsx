// FRONTEND ONLY: layout shell for the signed-in app. No backend calls.

import { Outlet } from 'react-router-dom';
import MobileTabBar from './MobileTabBar';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import useSidebar from './useSidebar';
import { cn } from '../../lib/utils';

/**
 * Desktop: Sidebar on the left (in full, or icons only), the current page on the right, with your profile and
 * notifications floating at the top right. The sidebar is fixed at full height so it never gets cut off when the
 * page scrolls.
 * Phones and tablets: no sidebar. The TopBar is a strip across the top and the MobileTabBar is fixed to the bottom.
 * The `desktop:` and `mobile:` variants, the page padding (--page-x) and the room left for the tab bar (--tab-bar)
 * are set in src/styles/index.css.
 */
export default function AppLayout() {
    const sidebar = useSidebar();
    const besideFullSidebar = sidebar.expanded && !sidebar.overlay;

    return (
        <div className="app-shell min-h-dvh bg-canvas">
            <Sidebar {...sidebar} />

            <main
                // The sidebar is on top of the page: keep the keyboard out of what's behind it.
                inert={sidebar.overlay}
                className={cn(
                    'px-(--page-x) pb-[calc(var(--tab-bar)+2rem)] transition-[margin] duration-200 motion-reduce:transition-none',
                    besideFullSidebar ? 'desktop:ml-[240px]' : 'desktop:ml-[72px]',
                )}
            >
                <TopBar />
                <Outlet />
            </main>

            <MobileTabBar />
        </div>
    );
}
