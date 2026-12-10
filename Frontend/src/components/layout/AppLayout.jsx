// FRONTEND ONLY: layout shell for the signed-in app. No backend calls.

import { Outlet } from 'react-router-dom';
import MobileTabBar from './MobileTabBar';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

/**
 * 1024px and up: Sidebar on the left, the current page on the right, with your profile and notifications
 * floating at the top right. The sidebar is fixed at full height so it never gets cut off when the page scrolls.
 * Below 1024px: no sidebar. The TopBar is a strip across the top and the MobileTabBar is fixed to the bottom.
 * The page padding (--page-x) and the room left for the tab bar (--tab-bar) are set in src/styles/index.css.
 */
export default function AppLayout() {
    return (
        <div className="app-shell min-h-dvh bg-canvas lg:min-w-[1024px]">
            <Sidebar />

            <main className="px-(--page-x) pb-[calc(var(--tab-bar)+2rem)] lg:ml-[240px]">
                <TopBar />
                <Outlet />
            </main>

            <MobileTabBar />
        </div>
    );
}