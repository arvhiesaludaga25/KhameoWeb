// The app's main pages, in one place for the Sidebar (desktop) and the MobileTabBar (phones and tablets).
// Pages with a `tabLabel` get their own tab in the MobileTabBar; the others go under More.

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
