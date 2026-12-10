// The app's main pages, in one place for the Sidebar (1024px and up) and the MobileTabBar (below that).
// Pages with a `tabLabel` get their own tab on small screens; the others go under More.

import { AudioLines, ChartNoAxesColumn, House, LibraryBig, Mic, Settings, Users } from 'lucide-react';

export const NAV_ITEMS = [
    { to: '/home', label: 'Home', tabLabel: 'Home', icon: House },
    { to: '/practice', label: 'Solo Practice', tabLabel: 'Practice', icon: Mic },
    { to: '/library', label: 'Library', icon: LibraryBig },
    { to: '/groups', label: 'Groups', tabLabel: 'Groups', icon: Users, hasGroupList: true },
    { to: '/rehearsal', label: 'Real Time Rehearsal', tabLabel: 'Rehearsal', icon: AudioLines },
    { to: '/analytics', label: 'Analytics', icon: ChartNoAxesColumn },
    { to: '/settings', label: 'Settings', icon: Settings },
];
