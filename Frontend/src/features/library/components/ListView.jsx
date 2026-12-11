// FRONTEND ONLY: no backend yet. List view: a table of sessions, one page at a time, grouped by month.

import { Ellipsis, FileText, Lock, Play, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import { cn } from '../../../lib/utils';
import Pill from '../../groups/components/Pill';
import { formatChange, formatMonthYear, formatShortDay } from '../../home/dates';
import { formatLength, formatTries } from '../format';
import { getSessions } from '../library.api';
import { changeOf, kindOf, reportUrl, scoreColor, scoreOf, sourceLabel } from '../sessions';
import useKeyedLoad from '../useKeyedLoad';
import { LoadError, LoadingBox, NoSessions } from './LoadProblem';
import Pagination from './Pagination';
import { IconLink, RetryButton } from './SessionActions';
import SessionMenu from './SessionMenu';
import SourceIcon from './SourceIcon';

// What the little icons in the Actions column mean.
const LEGEND = [
    { icon: FileText, label: 'Open report' },
    { icon: Play, label: 'Listen' },
    { icon: RotateCcw, label: 'Try again / rehearse' },
    { icon: Lock, label: 'No attempts left' },
    { icon: Ellipsis, label: 'Transcript, compare, archive' },
];

/**
 * `filters`, `page`, `perPage` and `onChange` come from useLibraryParams.
 * A table from 800px of room (@min-[50rem]). With less, each row becomes a card: two side by side, or one on phones.
 */
export default function ListView({ filters, page, perPage, version, onChange, onArchive }) {
    const { data, loading, error, reload } = useKeyedLoad(
        `${JSON.stringify(filters)}|${page}|${perPage}|${version}`,
        () => getSessions({ ...filters, page, perPage }),
    );

    if (!data) return error ? <LoadError onRetry={reload} /> : <LoadingBox />;
    if (data.total === 0) return <NoSessions />;
    // A page past the end (after archiving, or an old link): offer the first page.
    if (data.sessions.length === 0) {
        return (
            <div className="rounded-card border border-divider bg-white py-12 text-center">
                <p className="text-sm font-semibold text-ink">This page is empty.</p>
                <Button variant="secondary" size="sm" className="mt-4" onClick={() => onChange({ page: 1 })}>
                    Back to page 1
                </Button>
            </div>
        );
    }

    return (
        <div className={cn('transition-opacity', loading && 'opacity-60')} aria-busy={loading}>
            {/* Clipped sideways only, so the "…" menu of the last rows isn't cut off. */}
            <div className="@min-[50rem]:overflow-x-clip @min-[50rem]:rounded-card @min-[50rem]:border @min-[50rem]:border-divider @min-[50rem]:bg-white">
                <table className="block w-full text-left text-sm @min-[50rem]:table">
                    <thead className="hidden text-[11px] text-muted *:*:bg-canvas @min-[50rem]:table-header-group">
                        <tr>
                            <th className="w-14 rounded-tl-[17px] py-2.5">
                                <span className="sr-only">Source</span>
                            </th>
                            <th className="py-2.5 font-normal">Session</th>
                            <th className="w-20 py-2.5 font-normal">Date</th>
                            <th className="w-16 py-2.5 font-normal">Length</th>
                            <th className="w-36 py-2.5 font-normal">Attempts</th>
                            <th className="w-24 py-2.5 font-normal">Score</th>
                            <th className="w-40 rounded-tr-[17px] py-2.5 pr-4 text-right font-normal">Actions</th>
                        </tr>
                    </thead>
                    {byMonth(data.sessions).map(([month, sessions]) => (
                        <tbody
                            key={month}
                            className="grid grid-cols-1 gap-3 not-first:mt-4 @xl:grid-cols-2 @min-[50rem]:table-row-group"
                        >
                            <tr className="col-span-full block @min-[50rem]:table-row">
                                <th
                                    colSpan={7}
                                    className="px-1 text-[11px] font-normal text-muted @min-[50rem]:px-4 @min-[50rem]:pt-3 @min-[50rem]:pb-2"
                                >
                                    {month}
                                </th>
                            </tr>
                            {sessions.map((session) => (
                                <SessionRow key={session.id} session={session} onArchive={onArchive} />
                            ))}
                        </tbody>
                    ))}
                </table>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 px-1 text-[11px] text-muted @min-[50rem]:mt-0 @min-[50rem]:border-t @min-[50rem]:border-divider @min-[50rem]:px-4 @min-[50rem]:py-3">
                    {LEGEND.map(({ icon: Icon, label }) => (
                        <li key={label} className="flex items-center gap-1">
                            <Icon aria-hidden="true" className="size-3" />
                            {label}
                        </li>
                    ))}
                </ul>
            </div>

            <Pagination
                page={data.page}
                perPage={data.per_page}
                total={data.total}
                onPage={(next) => onChange({ page: next })}
                onPerPage={(size) => onChange({ per_page: size })}
            />
        </div>
    );
}

// Date, Length and Attempts: a line of their own on a card, a cell in the table.
const DETAIL = 'col-span-full flex items-center self-start gap-3 @min-[50rem]:table-cell @min-[50rem]:py-3';

/** The column's name in front of its value on a card, where the table's header is hidden. */
function CardLabel({ children }) {
    return <span className="w-16 shrink-0 text-xs text-muted @min-[50rem]:hidden">{children}</span>;
}

function SessionRow({ session, onArchive }) {
    const score = scoreOf(session);
    const change = changeOf(session);

    return (
        <tr className="grid grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[auto_auto_auto_1fr_auto] gap-x-3 gap-y-2 rounded-card border border-divider bg-white p-4 @min-[50rem]:table-row @min-[50rem]:border-x-0 @min-[50rem]:border-b-0 @min-[50rem]:bg-transparent">
            <td className="@min-[50rem]:py-3 @min-[50rem]:pl-4">
                <SourceIcon kind={session.kind} logoUrl={session.group?.logo_url} />
            </td>
            <td className="wrap-break-word @min-[50rem]:py-3 @min-[50rem]:pr-3">
                <Link
                    to={reportUrl(session)}
                    className="font-semibold text-ink hover:underline mobile:relative mobile:-my-3 mobile:block mobile:py-3"
                >
                    {session.title}
                </Link>
                <p className="text-[11px] text-muted @min-[66rem]:truncate">
                    <span className={`font-semibold ${kindOf(session).text}`}>{sourceLabel(session)}</span> ·{' '}
                    {session.detail}
                </p>
            </td>
            <td className={cn(DETAIL, 'text-xs text-ink')}>
                <CardLabel>Date</CardLabel>
                {formatShortDay(session.started_at)}
            </td>
            <td className={cn(DETAIL, 'text-xs text-ink')}>
                <CardLabel>Length</CardLabel>
                {formatLength(session.duration_seconds)}
            </td>
            <td className={DETAIL}>
                <CardLabel>Attempts</CardLabel>
                <AttemptDots attempts={session.attempts} />
            </td>
            <td className="col-start-3 row-start-1 text-right @min-[50rem]:py-3 @min-[50rem]:text-left">
                <span className={`font-display text-lg ${scoreColor(score)}`}>{score}</span>
                {change != null && (
                    <Pill tone="success" className="ml-1.5">
                        {formatChange(change)}
                    </Pill>
                )}
            </td>
            <td className="col-span-full mt-1 border-t border-divider pt-3 @min-[50rem]:border-t-0 @min-[50rem]:pr-4 @min-[50rem]:pb-3">
                <div className="flex items-center gap-1.5 *:last:ml-auto @min-[50rem]:justify-end @min-[50rem]:*:last:ml-0">
                    <IconLink session={session} action="report" />
                    <IconLink session={session} action="listen" />
                    <RetryButton session={session} compact />
                    <SessionMenu session={session} onArchive={onArchive} />
                </div>
            </td>
        </tr>
    );
}

/** One round badge per attempt's score; the latest is dark. Then "2 tries". */
function AttemptDots({ attempts }) {
    return (
        <span className="flex items-center gap-1 @max-[66rem]:flex-wrap">
            {attempts.map((score, index) => {
                const latest = index === attempts.length - 1;
                return (
                    <span
                        key={index}
                        className={cn(
                            'grid size-6 place-items-center rounded-full text-[10px] font-semibold',
                            latest ? 'bg-brand-dark text-white' : 'bg-divider text-muted',
                        )}
                    >
                        {score}
                    </span>
                );
            })}
            <span className="ml-1 text-[11px] text-muted">{formatTries(attempts.length)}</span>
        </span>
    );
}

/** [["October 2026", [sessions…]], …] in the order the sessions came. */
function byMonth(sessions) {
    const groups = new Map();
    sessions.forEach((session) => {
        const month = formatMonthYear(session.started_at);
        groups.set(month, [...(groups.get(month) ?? []), session]);
    });
    return [...groups.entries()];
}