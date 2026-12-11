// Home (/home): greeting, what's next, your numbers, your groups, scores, calendar and every upcoming activity.
// Data comes from home.api.js: getHome() for the dashboard and getUpcomingEvents() for the schedule.

import Button from '../../../components/ui/Button';
import { useAuth } from '../../../hooks/useAuth';
import Panel from '../../groups/components/Panel';
import useLoad from '../../settings/useLoad';
import ActivitiesSection from '../components/ActivitiesSection';
import GroupShortcuts from '../components/GroupShortcuts';
import NextUpCard from '../components/NextUpCard';
import { HealthScore, PillarBars } from '../components/ScoreCards';
import StatTiles from '../components/StatTiles';
import UpcomingCalendar from '../components/UpcomingCalendar';
import { formatLongDate, greetingFor } from '../dates';
import { getHome, getUpcomingEvents } from '../home.api';

/**
 * The signed-in landing page. Each part shows as soon as its data arrives.
 * Its layout follows the room the page has (@container), not the window: the sidebar can be full or minimized.
 * From 896px (@4xl) the right column sits beside the rest; below that it's a row under it, and one column on phones.
 */
export default function HomePage() {
    const { user } = useAuth();
    const home = useLoad(getHome);
    const upcoming = useLoad(getUpcomingEvents);

    const now = new Date();
    const firstName = (user.display_name || user.name || '').split(' ')[0];
    const streak = home.data?.stats.streak_days;
    // If the schedule fails to load, show it empty instead of loading forever.
    const events = upcoming.data?.events ?? (upcoming.error ? [] : null);

    // mobile:…min-h-11: on phones and tablets every button and link is at least 44px tall.
    return (
        <section className="@container mx-auto max-w-[1200px] mobile:[&_:is(a,button)]:min-h-11">
            <title>Home · Khameo</title>

            <p className="text-xs text-muted">{formatLongDate(now)}</p>
            <h1 className="mt-1 text-[28px] leading-tight wrap-break-word text-ink @md:text-[32px]">
                {greetingFor(now)}
                {firstName && `, ${firstName}`}
            </h1>
            <p className="mt-1 text-sm text-muted">
                {streak ? `You’re on a ${streak}-day streak. Keep going!` : 'Ready when you are.'}
            </p>

            {home.error ? (
                <Panel className="mt-6 py-10 text-center">
                    <p className="text-sm font-semibold text-ink">Couldn’t load your dashboard.</p>
                    <Button variant="secondary" size="sm" className="mt-4" onClick={home.reload}>
                        Try again
                    </Button>
                </Panel>
            ) : (
                <div className="mt-6 grid grid-cols-1 items-start gap-4 @4xl:grid-cols-[1fr_300px]">
                    <div className="min-w-0 space-y-4">
                        {home.data ? (
                            <>
                                <NextUpCard nextUp={home.data.next_up} />
                                <StatTiles stats={home.data.stats} />
                                <GroupShortcuts groups={home.data.groups} />
                            </>
                        ) : (
                            <Placeholder height="h-[460px]" />
                        )}
                    </div>

                    {/* In between: scores on the left, the calendar on the right, equally tall. */}
                    <aside className="grid min-w-0 grid-cols-1 gap-4 @xl:grid-cols-2 @4xl:grid-cols-1">
                        {home.data ? (
                            <>
                                <HealthScore health={home.data.health} />
                                <PillarBars pillars={home.data.pillars} />
                            </>
                        ) : (
                            <Placeholder height="h-[260px]" />
                        )}
                        {events ? (
                            <UpcomingCalendar
                                events={events}
                                className="@xl:col-start-2 @xl:row-span-2 @xl:row-start-1 @4xl:col-auto @4xl:row-auto"
                            />
                        ) : (
                            <Placeholder height="h-[200px]" />
                        )}
                    </aside>
                </div>
            )}

            <div className="mt-4">
                {events ? <ActivitiesSection upcoming={events} /> : <Placeholder height="h-[320px]" />}
            </div>
        </section>
    );
}

/** Grey box shown while a part of the page loads. */
function Placeholder({ height }) {
    return <div role="status" aria-label="Loading" className={`${height} animate-pulse rounded-card bg-divider/60`} />;
}