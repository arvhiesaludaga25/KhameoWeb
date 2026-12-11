// The app's left navigation on desktop (phones and tablets have MobileTabBar.jsx instead).
// Your groups come from getMyGroups() (docs/api-groups.md).
// Your profile and notifications are in the TopBar, floating at the top right of the page.

import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Logo from './Logo';
import { NAV_ITEMS } from './navItems';
import { getMyGroups } from '../../features/groups/groups.api';
import useLoad from '../../features/settings/useLoad';
import { cn } from '../../lib/utils';

// Most groups listed under "Groups" in the sidebar.
const MAX_SIDEBAR_GROUPS = 3;

/**
 * Left navigation for the signed-in app.
 * The joined groups (max 3) only show under "Groups" while the user is on
 * a Groups page. On every other page that list is hidden.
 * The button next to the logo minimizes it to icons only and back. Props come from useSidebar().
 */
export default function Sidebar({ expanded, overlay, toggle, close }) {
    const { pathname } = useLocation();
    const inGroups = pathname === '/groups' || pathname.startsWith('/groups/');

    return (
        <>
            {overlay && <div aria-hidden="true" onClick={close} className="fixed inset-0 z-30 bg-ink/40 mobile:hidden" />}

            <aside
                // Following any link closes it when it's on top of the page.
                onClick={(event) => event.target.closest('a') && close()}
                className={cn(
                    'fixed inset-y-0 left-0 z-30 flex flex-col overflow-hidden bg-sidebar text-white transition-[width] duration-200 motion-reduce:transition-none mobile:hidden',
                    expanded ? 'w-[240px]' : 'w-[72px]',
                )}
            >
                <div
                    className={cn(
                        'flex shrink-0',
                        expanded ? 'items-center justify-between pt-6 pr-3 pb-7 pl-5' : 'flex-col items-center gap-2 pt-6 pb-4',
                    )}
                >
                    <Link to="/home">
                        <Logo light markOnly={!expanded} />
                    </Link>
                    <ToggleButton expanded={expanded} onClick={toggle} />
                </div>

                <nav
                    aria-label="Main"
                    className={cn('flex-1 overflow-y-auto px-3 pb-6', !expanded && '[scrollbar-width:none]')}
                >
                    <ul className="flex flex-col gap-1">
                        {NAV_ITEMS.map((item) => (
                            <li key={item.to}>
                                <SidebarLink item={item} open={inGroups} expanded={expanded} />
                                {item.hasGroupList && inGroups && expanded && <GroupList />}
                            </li>
                        ))}
                    </ul>
                </nav>
            </aside>
        </>
    );
}

/** Minimizes the sidebar to icons only, or shows it in full. */
function ToggleButton({ expanded, onClick }) {
    const Icon = expanded ? PanelLeftClose : PanelLeftOpen;
    const label = expanded ? 'Minimize sidebar' : 'Maximize sidebar';

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            aria-expanded={expanded}
            title={label}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-white/75 transition-colors hover:bg-white/5 hover:text-white"
        >
            <Icon aria-hidden="true" strokeWidth={1.75} className="size-5" />
        </button>
    );
}

/**
 * One main link. Active: teal background with a curved orange edge on the left (a border, so it follows the corners).
 * Minimized, it shows its icon only, with the page's name as a tooltip.
 */
function SidebarLink({ item, open, expanded }) {
    const Icon = item.icon;

    return (
        <NavLink
            to={item.to}
            title={expanded ? undefined : item.label}
            className={({ isActive }) =>
                cn(
                    'flex h-12 items-center gap-3 rounded-[14px] border-l-4 px-3 text-[15px] transition-colors',
                    isActive
                        ? 'border-accent bg-sidebar-active font-medium text-white'
                        : 'border-transparent text-white/75 hover:bg-white/5 hover:text-white',
                )
            }
        >
            {({ isActive }) => (
                <>
                    <Icon
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className={cn('size-5 shrink-0', isActive && 'text-sidebar-icon')}
                    />
                    <span className={expanded ? 'truncate' : 'sr-only'}>{item.label}</span>

                    {item.hasGroupList && expanded && (
                        <ChevronDown
                            aria-hidden="true"
                            className={cn('ml-auto size-4 shrink-0 transition-transform', !open && '-rotate-90')}
                        />
                    )}
                </>
            )}
        </NavLink>
    );
}

/** The user's groups, most recently joined first, shown under "Groups" (max 3). */
function GroupList() {
    const { data } = useLoad(getMyGroups);
    const all = data ?? [];
    const groups = all.slice(0, MAX_SIDEBAR_GROUPS);
    const hasMore = all.length > MAX_SIDEBAR_GROUPS;

    return (
        <ul aria-label="Your groups" className="my-1 flex flex-col gap-0.5">
            {groups.map((group) => (
                <li key={group.id}>
                    <NavLink
                        to={`/groups/${group.id}`}
                        title={group.name}
                        className={({ isActive }) =>
                            cn(
                                'block truncate rounded-lg py-1.5 pr-3 pl-12 text-[13px] transition-colors',
                                isActive ? 'font-semibold text-white' : 'text-white/65 hover:text-white',
                            )
                        }
                    >
                        {group.name}
                    </NavLink>
                </li>
            ))}

            {hasMore && (
                <li>
                    <Link to="/groups" className="block py-1.5 pl-12 text-xs text-white/60 hover:text-white">
                        See all groups
                    </Link>
                </li>
            )}
        </ul>
    );
}
