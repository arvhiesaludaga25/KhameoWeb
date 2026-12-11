// FRONTEND ONLY: no backend yet (Retry and Delete call practice.api.js through LatestSessions).
// One row of "Latest sessions": still processing, failed (retry or delete), or scored (report, compare, delete).

import { cn } from '../../../lib/utils';
import Pill from '../../groups/components/Pill';
import { formatShortDay, formatTime } from '../../home/dates';
import { formatLength } from '../practiceText';
import PillButton from './PillButton';

// The buttons: on the right of the row, or on a line of their own under the text (under 640px of room).
const ACTIONS = 'flex shrink-0 gap-2 @max-[40rem]:basis-full @max-md:*:flex-1 @md:@max-[40rem]:pl-24';

/** `busy` is true while this row's retry or delete is running. */
export default function SessionRow({ session, busy, onRetry, onDelete }) {
    const when = `${formatShortDay(session.recorded_at)}, ${formatTime(session.recorded_at)} · ${formatLength(session.length_seconds)} min`;

    if (session.status === 'processing') {
        const { step, total, label, percent, minutes_left: minutesLeft } = session.processing;
        return (
            <Row lead={<Pill tone="info">Processing</Pill>} leadOnTop>
                <div className="min-w-0 flex-1 wrap-break-word">
                    <p className="text-sm font-semibold text-ink">{session.title}</p>
                    <p className="text-xs text-muted">{when}</p>
                    <div className="mt-1.5 flex justify-between gap-3 text-xs text-ink">
                        <span>{label}</span>
                        <span className="shrink-0 text-muted">
                            Step {step} of {total}
                        </span>
                    </div>
                    <div
                        role="progressbar"
                        aria-label={`${session.title}: ${label}`}
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#ECE9DF]"
                    >
                        <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
                    </div>
                    <p className="mt-1.5 text-xs text-muted">
                        About {minutesLeft} minute{minutesLeft === 1 ? '' : 's'} left. You can leave this page; we will
                        notify you.
                    </p>
                </div>
            </Row>
        );
    }

    if (session.status === 'failed') {
        return (
            <Row lead={<Pill tone="danger">Failed</Pill>} leadOnTop>
                <div className="min-w-0 flex-1 wrap-break-word">
                    <p className="text-sm font-semibold text-ink">{session.title}</p>
                    <p className="text-xs text-muted">{when}</p>
                    <p className="text-xs text-danger">
                        We could not finish scoring this attempt. Your recording is saved and nothing was lost.
                    </p>
                </div>
                <div className={ACTIONS}>
                    <PillButton tone="primary" disabled={busy} onClick={onRetry}>
                        Retry evaluation
                    </PillButton>
                    <DeleteButton title={session.title} disabled={busy} onClick={onDelete} />
                </div>
            </Row>
        );
    }

    return (
        <Row
            lead={<span className="text-[32px] leading-none font-semibold text-ink tabular-nums">{session.score}</span>}
        >
            <div className="min-w-0 flex-1 wrap-break-word">
                <p className="text-sm font-semibold text-ink">{session.title}</p>
                <p className="text-xs text-muted">
                    {formatShortDay(session.recorded_at)} · {session.feedback}
                </p>
            </div>
            <div className={ACTIONS}>
                {/* FRONTEND ONLY: reports and comparing aren't built yet; these open placeholder pages. */}
                <PillButton to={`/practice/${session.id}/report`}>View report</PillButton>
                {session.compare_with && (
                    <PillButton
                        to={`/practice/compare?a=${session.compare_with}&b=${session.id}`}
                        aria-label={`Compare ${session.title} with your previous attempt`}
                    >
                        Compare
                    </PillButton>
                )}
                <DeleteButton title={session.title} disabled={busy} onClick={onDelete} />
            </div>
        </Row>
    );
}

/** `lead` is the status or score on the left. `leadOnTop` puts it above the text on phones. */
function Row({ lead, leadOnTop = false, children }) {
    return (
        <li className="flex items-center gap-x-4 gap-y-3 border-t border-divider py-4 first:border-t-0 @max-[40rem]:flex-wrap">
            <div
                className={cn(
                    'flex w-20 shrink-0 justify-center @max-md:justify-start',
                    leadOnTop ? '@max-md:-mb-1 @max-md:basis-full' : '@max-md:w-12',
                )}
            >
                {lead}
            </div>
            {children}
        </li>
    );
}

function DeleteButton({ title, disabled, onClick }) {
    return (
        <PillButton tone="danger" disabled={disabled} aria-label={`Delete ${title}`} onClick={onClick}>
            Delete
        </PillButton>
    );
}