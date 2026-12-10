// The signed-in user and the notifications bell, at the top right of every app page: floating from 1024px up,
// in a strip with the logo below that.
// FRONTEND ONLY: the notification count is still a placeholder until notifications have a backend.

import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../../hooks/useAuth';

// FRONTEND ONLY: placeholder unread notification count.
const UNREAD_NOTIFICATIONS = 3;

/**
 * Stays pinned to the top while the page scrolls. From 1024px up the strip itself is see-through and lets
 * clicks through, so only the pill catches them. Below that it's a solid bar, --top-bar tall.
 */
export default function TopBar() {
    const { user } = useAuth();
    const name = user.display_name ?? user.name;
    const subtitle = user.host_status === 'verified' ? 'Verified Host' : `@${user.username}`;

    return (
        <div className="sticky top-0 z-20 flex justify-end max-lg:-mx-(--page-x) max-lg:mb-4 max-lg:h-(--top-bar) max-lg:items-center max-lg:border-b max-lg:border-divider max-lg:bg-canvas max-lg:px-(--page-x) lg:pointer-events-none lg:pt-4 lg:pb-2">
            <Link to="/home" className="mr-auto lg:hidden">
                <Logo />
            </Link>

            <div className="flex items-center gap-2 lg:pointer-events-auto lg:rounded-full lg:border lg:border-divider lg:bg-white lg:py-1.5 lg:pr-1.5 lg:pl-1.5 lg:shadow-[0_6px_20px_rgba(22,44,44,0.10)]">
                <Link
                    to="/profile"
                    aria-label={`Your profile, ${name}`}
                    className="flex min-w-0 items-center gap-2.5 rounded-full py-0.5 pr-3 pl-0.5 hover:bg-canvas max-lg:py-1 max-sm:px-1"
                >
                    <Avatar name={name} src={user.avatar_url} />
                    <span className="min-w-0 max-sm:hidden">
                        <span className="block max-w-[180px] truncate text-sm font-semibold text-ink">{name}</span>
                        <span className="block max-w-[180px] truncate text-xs text-brand">{subtitle}</span>
                    </span>
                </Link>

                <Link
                    to="/notifications"
                    aria-label={`Notifications, ${UNREAD_NOTIFICATIONS} unread`}
                    className="relative grid size-10 shrink-0 place-items-center rounded-full bg-canvas text-ink hover:bg-divider max-lg:size-11 max-lg:bg-white"
                >
                    <Bell aria-hidden="true" className="size-[18px]" />
                    {UNREAD_NOTIFICATIONS > 0 && (
                        <span className="absolute -top-1 -right-1 grid min-w-[18px] place-items-center rounded-full border-2 border-white bg-danger-line px-1 text-[10px] font-bold text-white">
                            {UNREAD_NOTIFICATIONS}
                        </span>
                    )}
                </Link>
            </div>
        </div>
    );
}

/** Profile photo, or the user's initials when there is none. */
function Avatar({ name, src }) {
    if (src) {
        return <img src={src} alt="" className="size-9 shrink-0 rounded-full object-cover" />;
    }

    const initials = (name ?? '')
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand">
            {initials}
        </span>
    );
}
