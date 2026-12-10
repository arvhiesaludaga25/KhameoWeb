// FRONTEND ONLY: the bottom navigation below 1024px, where the Sidebar is hidden. No backend calls.

import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Ellipsis, X } from 'lucide-react';
import { NAV_ITEMS } from './navItems';
import { cn } from '../../lib/utils';

const TABS = NAV_ITEMS.filter((item) => item.tabLabel);
const MORE_ITEMS = NAV_ITEMS.filter((item) => !item.tabLabel);

/** One tab. Active: brand colour with an orange edge on top (the Sidebar's active link has it on the left). */
function tabClass(active) {
    return cn(
        'flex size-full flex-col items-center justify-center gap-1 border-t-[3px] text-[11px] transition-colors',
        active ? 'border-accent font-semibold text-brand' : 'border-transparent text-muted hover:text-ink',
    );
}

/**
 * Home, Practice, Groups, Rehearsal and More, fixed to the bottom of the screen. Its height is --tab-bar
 * (src/styles/index.css); AppLayout leaves that much room under every page.
 */
export default function MobileTabBar() {
    const { pathname } = useLocation();
    const [moreOpen, setMoreOpen] = useState(false);
    const onMorePage = MORE_ITEMS.some((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

    return (
        <>
            <nav
                aria-label="Main"
                className="fixed inset-x-0 bottom-0 z-30 h-(--tab-bar) border-t border-divider bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
            >
                <ul className="mx-auto grid h-full max-w-[640px] grid-cols-5">
                    {TABS.map((item) => (
                        <li key={item.to}>
                            <NavLink to={item.to} className={({ isActive }) => tabClass(isActive)}>
                                <item.icon aria-hidden="true" strokeWidth={1.75} className="size-5" />
                                {item.tabLabel}
                            </NavLink>
                        </li>
                    ))}
                    <li>
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            aria-expanded={moreOpen}
                            onClick={() => setMoreOpen(true)}
                            className={tabClass(onMorePage)}
                        >
                            <Ellipsis aria-hidden="true" strokeWidth={1.75} className="size-5" />
                            More
                        </button>
                    </li>
                </ul>
            </nav>

            <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
        </>
    );
}

/** The pages without a tab of their own. Slides over the bottom of the screen; native <dialog>, like Modal. */
function MoreSheet({ open, onClose }) {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (open && !dialog.open) dialog.showModal();
        else if (!open && dialog.open) dialog.close();
    }, [open]);

    // Turning a tablet sideways can bring the Sidebar back. A hidden open <dialog> would still block the page.
    useEffect(() => {
        if (!open) return undefined;
        const wide = window.matchMedia('(min-width: 64rem)');
        const closeWhenWide = () => wide.matches && onClose();
        wide.addEventListener('change', closeWhenWide);
        return () => wide.removeEventListener('change', closeWhenWide);
    }, [open, onClose]);

    return (
        <dialog
            ref={ref}
            aria-label="More"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            // A click on the <dialog> itself (not its content) is a click on the backdrop.
            onClick={(event) => event.target === event.currentTarget && onClose()}
            className="mt-auto w-full max-w-full rounded-t-card bg-white pb-[env(safe-area-inset-bottom)] text-ink shadow-xl backdrop:bg-ink/40 lg:hidden"
        >
            <div className="mx-auto max-w-[640px] p-3">
                <div className="flex items-center justify-between pl-3">
                    <h2 className="text-lg">More</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="grid size-11 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink"
                    >
                        <X aria-hidden="true" className="size-5" />
                    </button>
                </div>

                <ul className="mt-1 flex flex-col gap-1">
                    {MORE_ITEMS.map((item) => (
                        <li key={item.to}>
                            <NavLink
                                to={item.to}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    cn(
                                        'flex h-12 items-center gap-3 rounded-[14px] px-3 text-[15px] transition-colors',
                                        isActive
                                            ? 'bg-brand-soft font-semibold text-brand'
                                            : 'text-ink hover:bg-canvas',
                                    )
                                }
                            >
                                <item.icon aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0" />
                                {item.label}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </div>
        </dialog>
    );
}
