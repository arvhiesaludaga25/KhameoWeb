// Week view of "My activities and events": seven columns, Monday to Sunday.

import { Link } from 'react-router-dom';
import { cn } from '../../../lib/utils';
import Pill from '../../groups/components/Pill';
import { addDays, formatTime, formatWeekday, isSameDay } from '../dates';
import { statusOf } from '../eventStatus';

/**
 * `weekStart` is the Monday; `events` are the events of that week.
 * Seven columns need 960px of room. With less, the days take two rows (Mon–Thu, Fri–Sun), or go one under another.
 */
export default function WeekView({ weekStart, events }) {
    const today = new Date();
    const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

    return (
        <ol className="grid grid-cols-1 gap-2 @min-[40rem]:grid-cols-4 @min-[60rem]:grid-cols-7">
            {days.map((day) => {
                const isToday = isSameDay(day, today);
                const dayEvents = events.filter((event) => isSameDay(event.starts_at, day));
                return (
                    <li
                        key={day.toISOString()}
                        className={cn(
                            'rounded-xl p-2 @min-[40rem]:min-h-[180px]',
                            isToday ? 'bg-brand-soft' : 'bg-canvas',
                            dayEvents.length === 0 && '@max-[40rem]:flex @max-[40rem]:items-center @max-[40rem]:justify-between',
                        )}
                    >
                        <p className="flex items-center gap-1.5 px-1 text-xs text-muted">
                            {formatWeekday(day)}
                            <span className="font-semibold text-ink">{day.getDate()}</span>
                            {isToday && <Pill tone="success">Today</Pill>}
                        </p>
                        {dayEvents.length === 0 ? (
                            <p className="px-1 text-[11px] text-muted @min-[40rem]:mt-2">Nothing scheduled</p>
                        ) : (
                            <ul className="mt-2 space-y-2">
                                {dayEvents.map((event) => (
                                    <li key={event.id}>
                                        <EventCard event={event} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                );
            })}
        </ol>
    );
}

/** One event in a day column: time, title, where, and its status (or score for past sessions). */
function EventCard({ event }) {
    const status = statusOf(event);

    return (
        <Link
            to={event.url}
            className={cn('block rounded-lg border-l-2 bg-white p-2 shadow-sm hover:shadow', status.edge)}
        >
            <span className="block text-[11px] text-muted">{formatTime(event.starts_at)}</span>
            <span className="block text-xs leading-snug font-semibold text-ink">{event.title}</span>
            <span className="block text-[11px] wrap-break-word text-muted @min-[60rem]:truncate">{event.where}</span>
            <span className="mt-1 block">
                {event.score != null ? (
                    <Pill>Score {event.score}</Pill>
                ) : (
                    <Pill tone={status.tone}>{status.label}</Pill>
                )}
            </span>
        </Link>
    );
}