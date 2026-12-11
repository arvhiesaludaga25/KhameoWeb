// FRONTEND ONLY: no backend yet. Month view: whole weeks, Monday to Sunday; each session opens its report.

import { Link } from 'react-router-dom';
import { cn } from '../../../lib/utils';
import {
    addDays,
    addMonths,
    formatMonthYear,
    isSameDay,
    monthGridLength,
    monthGridStart,
    startOfMonth,
} from '../../home/dates';
import { getSessionsBetween } from '../library.api';
import { reportUrl, scoreColor, scoreOf } from '../sessions';
import useKeyedLoad from '../useKeyedLoad';
import { LoadError, LoadingBox } from './LoadProblem';
import RangeHeader from './RangeHeader';
import SourceIcon from './SourceIcon';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// Sessions that fit in a day box before "+N more".
const PER_DAY = 2;

/**
 * `anchor` is any day of the month to show; `sources` (from getLibrary) feed the legend.
 * Under 896px of room a session's title goes under its icon and score; under 640px only those two fit.
 */
export default function MonthView({ anchor, filters, sources, version, onMove, onToday }) {
    const month = startOfMonth(anchor);
    const { data, loading, error, reload } = useKeyedLoad(
        `${month.toISOString()}|${filters.source}|${filters.q}|${version}`,
        () => getSessionsBetween({ from: month, to: addMonths(month, 1), source: filters.source, q: filters.q }),
    );

    const sessions = data && !loading ? data.sessions : [];
    const first = monthGridStart(month);
    const days = Array.from({ length: monthGridLength(month) }, (_, index) => addDays(first, index));
    const count = `${sessions.length} ${sessions.length === 1 ? 'session' : 'sessions'}`;
    const note = data && !loading ? `${count} · tap a session to open its report` : 'Loading…';

    return (
        <div className="space-y-3">
            <RangeHeader title={formatMonthYear(month)} note={note} unit="month" onMove={onMove} onToday={onToday} />

            {error && !data ? (
                <LoadError onRetry={reload} />
            ) : !data ? (
                <LoadingBox />
            ) : (
                <div
                    className={cn(
                        'rounded-card border border-divider bg-white p-1.5 transition-opacity @min-[40rem]:p-3',
                        loading && 'opacity-60',
                    )}
                >
                    <div className="grid grid-cols-7 gap-1 text-[11px] text-muted @max-[40rem]:pt-1 @max-[40rem]:text-center @min-[40rem]:gap-2 @min-[40rem]:px-1">
                        {WEEKDAYS.map((name) => (
                            <span key={name}>{name}</span>
                        ))}
                    </div>
                    <ol className="mt-1.5 grid grid-cols-7 gap-1 @min-[40rem]:gap-2">
                        {days.map((day) => (
                            <DayBox
                                key={day.toISOString()}
                                day={day}
                                inMonth={day.getMonth() === month.getMonth()}
                                sessions={sessions.filter((session) => isSameDay(session.started_at, day))}
                            />
                        ))}
                    </ol>
                </div>
            )}

            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                {sources.map((source) => (
                    <li key={source.id} className="flex items-center gap-1.5">
                        <SourceIcon kind={source.kind} logoUrl={source.logo_url} className="size-4 rounded" />
                        {source.label}
                    </li>
                ))}
                <li>· the number is your latest score</li>
            </ul>
        </div>
    );
}

function DayBox({ day, inMonth, sessions }) {
    const isToday = inMonth && isSameDay(day, new Date());
    const extra = sessions.length - PER_DAY;

    return (
        <li
            className={cn(
                'min-h-12 rounded-xl border p-0.5 @min-[40rem]:min-h-28 @min-[40rem]:p-1.5 @min-[66rem]:h-24 @min-[66rem]:min-h-0',
                isToday && 'border-brand bg-brand-soft',
                !isToday && inMonth && 'border-divider bg-white',
                !inMonth && 'border-transparent bg-canvas',
            )}
        >
            <span
                className={cn(
                    'text-xs @max-[40rem]:block @max-[40rem]:text-center @min-[40rem]:px-1',
                    isToday && 'font-semibold text-brand',
                    !isToday && (inMonth ? 'text-ink' : 'text-muted/60'),
                )}
            >
                {day.getDate()}
            </span>
            {inMonth && (
                <span className="mt-1 block space-y-1">
                    {sessions.slice(0, PER_DAY).map((session) => (
                        <SessionChip key={session.id} session={session} />
                    ))}
                    {extra > 0 && (
                        <span className="block text-[10px] text-muted @max-[40rem]:text-center @min-[40rem]:px-1">
                            +{extra}
                            <span className="@max-[40rem]:hidden"> more</span>
                        </span>
                    )}
                </span>
            )}
        </li>
    );
}

/** Icon, title and score in one line (see MonthView for small screens). */
function SessionChip({ session }) {
    const score = scoreOf(session);

    return (
        <Link
            to={reportUrl(session)}
            className="flex items-center gap-1 rounded-md border border-divider bg-white px-1 py-0.5 text-[10px] hover:border-brand @max-4xl:flex-wrap @max-[40rem]:justify-center @max-[40rem]:px-0"
        >
            <SourceIcon kind={session.kind} logoUrl={session.group?.logo_url} className="size-3.5 rounded" />
            <span className="min-w-0 text-ink @max-4xl:order-last @max-4xl:line-clamp-2 @max-4xl:basis-full @max-4xl:leading-tight @max-4xl:wrap-break-word @max-[40rem]:sr-only @4xl:flex-1 @4xl:truncate">
                {session.title}
            </span>
            <span className={`font-semibold @min-[40rem]:@max-4xl:ml-auto ${scoreColor(score)}`}>{score}</span>
        </Link>
    );
}