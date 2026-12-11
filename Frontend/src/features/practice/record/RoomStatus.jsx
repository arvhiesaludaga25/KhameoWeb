// FRONTEND ONLY: no backend calls. The bar at the top of the recording room: time recorded against the estimate,
// where you are, time remaining (or how far over, in amber), and a live "Mic on" waveform.

import { Mic, MicOff } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { formatClock } from './roomSteps';

/** `live` is useLiveRecording()'s value; `estimateMs` the session's estimated time; `label` from progressLabel(). */
export default function RoomStatus({ live, estimateMs, label }) {
    const over = live.elapsedMs - estimateMs;
    const share = Math.min(1, live.elapsedMs / Math.max(1, estimateMs));
    const micOn = live.status === 'recording' || live.status === 'reconnecting';

    // With less room (a @container, see PracticeRecord): the time and the microphone, then the progress below them.
    return (
        <div className="flex h-[88px] items-center gap-8 rounded-[14px] border border-divider bg-white px-6 py-4 @max-[60rem]:h-auto @max-[60rem]:flex-wrap @max-[60rem]:gap-x-4 @max-[60rem]:gap-y-3 @max-md:px-4">
            {/* Sized by its text (Cal Sans is wider on some computers), so it never runs into the label. */}
            <div className="shrink-0">
                <p className="text-[13px] text-muted">Elapsed time</p>
                <p className="font-display text-[28px] leading-tight whitespace-nowrap text-ink tabular-nums @max-md:text-2xl">
                    {formatClock(live.elapsedMs)} / {formatClock(estimateMs)}
                </p>
            </div>

            <div className="min-w-0 flex-1 @max-[60rem]:order-last @max-[60rem]:basis-full">
                <div className="flex items-center justify-between gap-4">
                    <p className="truncate text-sm font-semibold text-ink @max-[60rem]:wrap-break-word @max-[60rem]:whitespace-normal">
                        {label}
                    </p>
                    <p className={cn('shrink-0 text-[13px]', over > 0 ? 'font-semibold text-[#B84A0F]' : 'text-muted')}>
                        {over > 0
                            ? `${formatClock(over)} over`
                            : `${formatClock(estimateMs - live.elapsedMs)} remaining`}
                    </p>
                </div>
                <div
                    role="progressbar"
                    aria-label="Time used of the estimate"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(share * 100)}
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-divider"
                >
                    <div
                        className={cn('h-full rounded-full transition-[width]', over > 0 ? 'bg-accent' : 'bg-brand')}
                        style={{ width: `${share * 100}%` }}
                    />
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 @max-[60rem]:min-w-0 @max-[60rem]:flex-1 @max-[60rem]:justify-end">
                {micOn ? (
                    <Mic aria-hidden="true" className="size-4 shrink-0 text-brand" />
                ) : (
                    <MicOff aria-hidden="true" className="size-4 shrink-0 text-muted" />
                )}
                <span className={cn('text-[13px] whitespace-nowrap', micOn ? 'text-brand' : 'text-muted')}>
                    {micOn ? 'Mic on' : 'Mic off'}
                </span>
                <Waveform levels={live.levels} on={micOn} />
            </div>
        </div>
    );
}

/**
 * The last levels as thin bars, newest on the left; the oldest fade out on the right like the design.
 * On a narrow screen only as many as fit show.
 */
function Waveform({ levels, on }) {
    return (
        <span className="flex h-7 items-center gap-[3px] @max-[60rem]:overflow-hidden" aria-hidden="true">
            {[...levels].reverse().map((level, index) => (
                <span
                    key={index}
                    className={cn(
                        'w-[2px] shrink-0 rounded-full transition-[height] duration-75',
                        on ? 'bg-brand' : 'bg-divider',
                    )}
                    style={{
                        height: `${Math.max(12, Math.min(100, (on ? level : 0) * 160))}%`,
                        opacity: index > levels.length - 4 ? 0.35 : 1,
                    }}
                />
            ))}
        </span>
    );
}
