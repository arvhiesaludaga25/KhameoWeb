// FRONTEND ONLY: no backend yet. The four coloured numbers under the Library title.

import { formatShortDay } from '../../home/dates';
import { formatSpeaking } from '../format';

/**
 * `stats` comes from getLibrary().
 * Four in a row, two by two in a small window, and on phones one under another with the number on the right.
 */
export default function LibraryStats({ stats }) {
    const { solo, live, group } = stats.by_kind;
    const tiles = [
        {
            label: 'Sessions',
            value: stats.sessions,
            note: `${solo} solo · ${live} live · ${group} group`,
            className: 'bg-brand-soft',
        },
        {
            label: 'Average score',
            value: stats.average_score,
            note: 'Latest attempt of each session',
            className: 'bg-[#E6ECFA]',
        },
        {
            label: 'Best score',
            value: stats.best ? stats.best.score : '—',
            note: stats.best ? `${stats.best.title} · ${formatShortDay(stats.best.started_at)}` : 'No sessions yet',
            className: 'bg-accent-soft',
        },
        {
            label: 'Time speaking',
            value: formatSpeaking(stats.speaking_seconds),
            note: 'Your parts only in live rehearsals',
            className: 'bg-[#EFE9F7]',
        },
    ];

    return (
        <dl className="grid grid-cols-1 gap-3 @md:grid-cols-2 @min-[40rem]:grid-cols-4">
            {tiles.map((tile) => (
                <div
                    key={tile.label}
                    className={`rounded-card p-4 @max-md:grid @max-md:grid-cols-[1fr_auto] @max-md:items-center @max-md:gap-x-4 ${tile.className}`}
                >
                    <dt className="text-xs text-muted">{tile.label}</dt>
                    <dd className="mt-1 font-display text-[28px] leading-tight text-ink @max-md:col-start-2 @max-md:row-span-2 @max-md:row-start-1 @max-md:mt-0">
                        {tile.value}
                    </dd>
                    <dd className="mt-1 text-xs wrap-break-word text-muted @min-[66rem]:truncate">{tile.note}</dd>
                </div>
            ))}
        </dl>
    );
}