// FRONTEND ONLY: Laravel isn't connected yet (the session comes from getPracticeSession in live/live.api.js; the
// recording streams to your local Brain). Solo Practice · the recording room (/practice/:sessionId/record), opened by
// "Start recording" on the microphone test. One page for all three delivery methods:
// - Visual outlines: your slides, as they'll look when you present · Memorized script: each section's key points ·
//   Practice question: one question at a time, with a hint on request.
// - A 3-2-1 countdown, then it records. Previous/Next (or ← →) move through the slides, sections or questions;
//   each move is marked in the recording so scoring knows which words belong where.
// - Up to 3 pauses of up to 3 minutes each (it continues by itself), always with a 3-2-1 countdown back in.
// - Finish asks first; after the last slide, section or question it offers to finish.
// - Leaving the page while recording asks first; what's recorded so far is kept.
// - Once it's saved, "Recording saved" opens (/practice/:sessionId/saved) to preview it and send it for evaluation.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, PanelRightClose, PanelRightOpen, ShieldCheck } from 'lucide-react';
import { useBlocker, useLocation, useNavigate, useParams } from 'react-router-dom';
import Alert from '../../../components/ui/Alert';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import { cn } from '../../../lib/utils';
import LoadState from '../../settings/components/LoadState';
import useLoad from '../../settings/useLoad';
import { getPracticeSession } from '../live/live.api';
import useLiveRecording from '../live/useLiveRecording';
import { DELIVERY_LABELS } from '../practiceText';
import MemorizedPanel from '../record/MemorizedPanel';
import PartsList from '../record/PartsList';
import QuestionPanel from '../record/QuestionPanel';
import {
    CountdownCard,
    FinalStep,
    FinishConfirm,
    NoPausesLeft,
    PauseModal,
    ResumeConfirm,
} from '../record/RoomDialogs';
import RoomStatus from '../record/RoomStatus';
import {
    addSectionTime,
    COUNTDOWN_SECONDS,
    formatShort,
    MAX_PAUSES,
    PAUSE_LIMIT_MS,
    panelHeading,
    partsOf,
    progressLabel,
    slideRange,
    stepsOf,
    upNext,
} from '../record/roomSteps';
import TranscriptPanel from '../record/TranscriptPanel';
import VisualPanel from '../record/VisualPanel';
import { rememberMockRecording } from '../report/report.api';
import { clearDraft } from '../setup/setupDraft';

const DEVICE_KEY = 'khameo.micDeviceId';
const ACTIVE = ['starting', 'recording', 'paused', 'reconnecting', 'saving'];

export default function PracticeRecord() {
    const { sessionId } = useParams();
    const load = useCallback(() => getPracticeSession(sessionId), [sessionId]);
    const { data: session, loading, error, reload } = useLoad(load);

    // mobile:…min-h-11: on phones and tablets every button and link is at least 44px tall.
    return (
        <section className="flex min-h-[calc(100dvh-4rem)] flex-col mobile:min-h-[calc(100dvh-var(--top-bar)-3rem-var(--tab-bar))] mobile:[&_:is(a,button)]:min-h-11">
            <LoadState loading={loading} error={error} onRetry={reload}>
                {session && <Room session={session} />}
            </LoadState>
        </section>
    );
}

/** The microphone picked on the test page (or after a reload, the one saved then). */
function pickedDevice(state) {
    if (typeof state?.deviceId === 'string') return state.deviceId;
    try {
        return localStorage.getItem(DEVICE_KEY) ?? '';
    } catch {
        return '';
    }
}

function Room({ session }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [deviceId] = useState(() => pickedDevice(location.state));
    const live = useLiveRecording(session.id);
    const { start, resume, mark } = live; // the same functions for the whole recording
    const steps = useMemo(() => stepsOf(session), [session]);
    const parts = useMemo(() => partsOf(session), [session]);
    const estimateMs = session.estimated_minutes * 60_000;

    // 'starting' (3-2-1) · 'live' · 'paused' · 'confirmResume' · 'resuming' (3-2-1) · 'finish' · 'final' · 'ending'
    const [phase, setPhase] = useState('starting');
    const [count, setCount] = useState(COUNTDOWN_SECONDS);
    const [index, setIndex] = useState(0);
    const [times, setTimes] = useState({}); // ms spent per section (or question), before the current visit
    const [enteredAt, setEnteredAt] = useState(0); // live.elapsedMs when the current section was entered
    const [pausesUsed, setPausesUsed] = useState(0);
    const [pausedAt, setPausedAt] = useState(0);
    const [now, setNow] = useState(0);
    const [noPauses, setNoPauses] = useState(false);
    const [collapsed, setCollapsed] = useState(false);

    const step = steps[index];
    const pausedMs = Math.max(0, now - pausedAt);
    const sectionMs = (times[step.section] ?? 0) + Math.max(0, live.elapsedMs - enteredAt);
    const shownTimes = { ...times, [step.section]: sectionMs };
    const recording = ACTIVE.includes(live.status) && phase !== 'ending';

    // ---- Countdowns: 3-2-1, then start (first time) or continue (after a pause) ----
    useEffect(() => {
        if (phase !== 'starting' && phase !== 'resuming') return undefined;
        const timer = setTimeout(() => {
            if (count > 1) {
                setCount(count - 1);
                return;
            }
            if (phase === 'starting') {
                start(deviceId);
                mark(steps[0].section, steps[0].item, steps[0].label);
                clearDraft(); // the setup is now a session; its draft isn't needed any more
            } else {
                resume();
            }
            setPhase('live');
        }, 1000);
        return () => clearTimeout(timer);
    }, [phase, count, start, resume, mark, deviceId, steps]);

    // ---- The pause timer, and continuing by itself after 3 minutes ----
    useEffect(() => {
        if (phase !== 'paused' && phase !== 'confirmResume') return undefined;
        const timer = setInterval(() => {
            const at = Date.now();
            setNow(at);
            if (at - pausedAt >= PAUSE_LIMIT_MS) {
                setCount(COUNTDOWN_SECONDS);
                setPhase('resuming');
            }
        }, 250);
        return () => clearInterval(timer);
    }, [phase, pausedAt]);

    // ---- Saved: on to "Recording saved" ----
    useEffect(() => {
        if (live.status !== 'saved') return;
        // FRONTEND ONLY: the mock learns the real length and first 30 seconds; Laravel knows these itself.
        rememberMockRecording(session.id, { lengthMs: live.elapsedMs, preview: live.preview });
        navigate(`/practice/${session.id}/saved`, { replace: true });
    }, [live.status, live.elapsedMs, live.preview, session.id, navigate]);

    // ---- Leaving: the browser asks on reload/close; links inside the app ask with our own dialog ----
    useEffect(() => {
        if (!recording) return undefined;
        const warn = (event) => event.preventDefault();
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [recording]);
    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) => recording && currentLocation.pathname !== nextLocation.pathname,
    );

    // ---- Moving through the slides, sections or questions ----
    const go = useCallback(
        (next) => {
            if (next === index || next < 0 || next >= steps.length || phase !== 'live') return;
            const target = steps[next];
            if (target.section !== steps[index].section) {
                setTimes((current) => addSectionTime(current, steps[index].section, live.elapsedMs - enteredAt));
                setEnteredAt(live.elapsedMs);
            }
            setIndex(next);
            mark(target.section, target.item, target.label);
        },
        [index, steps, phase, live.elapsedMs, mark, enteredAt],
    );

    function next() {
        if (index === steps.length - 1) setPhase('final');
        else go(index + 1);
    }

    useEffect(() => {
        function onKey(event) {
            if (phase !== 'live' || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
            if (event.key === 'ArrowRight') go(index + 1);
            if (event.key === 'ArrowLeft') go(index - 1);
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [phase, go, index]);

    // ---- Pause, resume, finish ----
    function pause() {
        if (pausesUsed >= MAX_PAUSES) {
            setNoPauses(true);
            setTimeout(() => setNoPauses(false), 4000);
            return;
        }
        live.pause();
        const at = Date.now();
        setPausedAt(at);
        setNow(at);
        setPausesUsed(pausesUsed + 1);
        setPhase('paused');
    }

    function resumeNow() {
        setCount(COUNTDOWN_SECONDS);
        setPhase('resuming');
    }

    function finish() {
        setPhase('ending');
        live.stop();
    }

    // The part you're on when you jump from the cards under the room: its first step.
    const goToPart = (partIndex) => go(steps.findIndex((item) => item.section === partIndex));

    const heading = panelHeading(session, step);
    const lastSection = session.mode === 'question' ? null : session.sections.at(-1);
    const final = {
        visual: ['You’ve reached the final slide!', 'Review final section'],
        memorized: ['You’ve reached the final section!', 'Review final section'],
        question: ['You’ve reached the final question!', 'Review final question'],
    }[session.mode];

    return (
        <>
            <title>{`${session.title} · Recording · Khameo`}</title>
            {/* The layout follows the room the page has (@container), not the window: the sidebar can be full or
                minimized. The pop-ups stay outside it. */}
            <div className="@container flex flex-col">
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 wrap-break-word">
                        <h1 className="text-2xl leading-tight text-ink @md:text-[28px]">{session.title}</h1>
                        <p className="mt-1 text-[13px] text-muted">Solo Practice · {DELIVERY_LABELS[session.mode]}</p>
                    </div>
                    <RecordingPill status={live.status} phase={phase} />
                </div>

                <ol className="mt-4 flex flex-wrap gap-2 text-[13px] font-semibold @max-md:gap-1.5 @max-md:text-[11px] @max-md:*:px-2.5">
                    <li className="flex items-center gap-1.5 rounded-[13.5px] bg-brand-soft px-4 py-2 text-brand">
                        <Check aria-hidden="true" className="size-3.5" />
                        Setup complete
                    </li>
                    <li className="flex items-center gap-1.5 rounded-[13.5px] bg-brand-soft px-4 py-2 text-brand">
                        <Check aria-hidden="true" className="size-3.5" />
                        Microphone test
                    </li>
                    <li aria-current="step" className="rounded-[13.5px] bg-brand px-4 py-2 text-white">
                        3 Practice
                    </li>
                </ol>

                {live.status === 'failed' && (
                    <Alert
                        variant="error"
                        title={live.elapsedMs ? 'The recording stopped' : 'The recording couldn’t start'}
                        className="mt-4"
                        actions={
                            <Button variant="secondary" size="sm" onClick={() => navigate('/practice')}>
                                Back to Solo Practice
                            </Button>
                        }
                    >
                        {live.error}
                    </Alert>
                )}

                <div className="mt-5">
                    <RoomStatus live={live} estimateMs={estimateMs} label={progressLabel(session, step)} />
                </div>

                {/* The transcript sits beside the panel when there's room, else below it. */}
                <div
                    className={cn(
                        'mt-4 grid grid-cols-1 items-stretch gap-4',
                        !collapsed &&
                            '@min-[56rem]:grid-cols-[minmax(0,1fr)_360px] @min-[66rem]:grid-cols-[minmax(0,1fr)_480px]',
                    )}
                >
                    <section
                        aria-label={heading.title}
                        className="flex min-w-0 flex-col rounded-card border border-divider bg-white p-5 @max-md:p-4"
                    >
                        <header className="flex items-start justify-between gap-4 @max-xl:flex-col @max-xl:gap-3">
                            <div className="min-w-0">
                                <h2 className="text-lg tracking-[-0.01em] text-ink">{heading.title}</h2>
                                <p className="mt-1 truncate text-[13px] text-muted @max-[66rem]:wrap-break-word @max-[66rem]:whitespace-normal">
                                    {heading.subtitle}
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-4 @max-xl:w-full @max-xl:justify-between">
                                <span className="rounded-full bg-brand-soft px-3 py-1.5 text-[13px] font-semibold text-brand">
                                    {session.mode === 'question'
                                        ? `Speak at your own pace · ${formatShort(sectionMs)}`
                                        : `Section time ${formatShort(sectionMs)}`}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setCollapsed(!collapsed)}
                                    aria-label={collapsed ? 'Show the live transcript' : 'Hide the live transcript'}
                                    aria-pressed={collapsed}
                                    className="grid size-8 place-items-center rounded-lg text-ink hover:bg-canvas mobile:size-11"
                                >
                                    {collapsed ? (
                                        <PanelRightOpen aria-hidden="true" className="size-5" />
                                    ) : (
                                        <PanelRightClose aria-hidden="true" className="size-5" />
                                    )}
                                </button>
                            </div>
                        </header>

                        <div className="mt-4 flex min-h-0 flex-1 flex-col">
                            {session.mode === 'visual' && (
                                <VisualPanel session={session} steps={steps} index={index} onGo={go} wide={collapsed} />
                            )}
                            {session.mode === 'memorized' && (
                                <MemorizedPanel session={session} steps={steps} index={index} />
                            )}
                            {session.mode === 'question' && <QuestionPanel session={session} index={index} />}
                        </div>

                        {/* With little room, what's next goes on a line above the two buttons. */}
                        <footer className="mt-5 flex items-center justify-between gap-4 @max-xl:flex-wrap @max-xl:gap-3 @max-xl:[&>button]:flex-1">
                            <Button
                                variant="neutral"
                                disabled={index === 0 || phase !== 'live'}
                                onClick={() => go(index - 1)}
                            >
                                Previous
                            </Button>
                            <p className="truncate text-[13px] text-muted @max-[66rem]:text-center @max-[66rem]:wrap-break-word @max-[66rem]:whitespace-normal @max-xl:order-first @max-xl:basis-full">
                                {upNext(session, steps, index)}
                            </p>
                            <Button disabled={phase !== 'live'} onClick={next}>
                                Next
                            </Button>
                        </footer>
                    </section>

                    {!collapsed && <TranscriptPanel live={live} />}
                </div>

                <div className="mt-6">
                    <PartsList
                        title={session.mode === 'question' ? 'Questions' : 'Your sections'}
                        parts={parts}
                        current={step.section}
                        times={shownTimes}
                        onGo={goToPart}
                    />
                </div>

                {/* With less room the page is longer, so this stays in reach at the bottom of the screen. */}
                <div className="mt-4 flex items-center gap-4 rounded-[14px] border border-divider bg-white px-6 py-4 @max-xl:flex-wrap @max-xl:gap-3 @max-md:px-4 @max-md:py-3 [@media(min-height:40rem)]:@max-[66rem]:sticky [@media(min-height:40rem)]:@max-[66rem]:bottom-[calc(var(--tab-bar)+0.5rem)] [@media(min-height:40rem)]:@max-[66rem]:z-10 [@media(min-height:40rem)]:@max-[66rem]:shadow-lg">
                    <ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-ink" />
                    <div className="min-w-0 flex-1 @max-xl:basis-[calc(100%-2rem)]">
                        <p className="text-sm font-semibold text-ink">
                            {live.status === 'saving' ? 'Saving your recording…' : 'Your rehearsal is being recorded'}
                        </p>
                        <p className="mt-1 text-[13px] text-muted @max-md:mt-0 @max-md:text-xs">
                            Finish when you’re ready to review your recording and feedback.
                        </p>
                    </div>
                    <Button
                        variant="secondary"
                        className="w-[104px] border-brand font-bold @max-xl:flex-1"
                        disabled={phase !== 'live'}
                        aria-label={`Pause (${MAX_PAUSES - pausesUsed} left)`}
                        onClick={pause}
                    >
                        Pause ({MAX_PAUSES - pausesUsed})
                    </Button>
                    <Button
                        className="w-[120px] @max-xl:flex-1"
                        disabled={phase !== 'live'}
                        loading={phase === 'ending' && live.status === 'saving'}
                        loadingText="Saving…"
                        onClick={() => setPhase('finish')}
                    >
                        Finish
                    </Button>
                </div>
            </div>

            <CountdownCard
                open={phase === 'starting' || phase === 'resuming'}
                label={phase === 'starting' ? 'Starting session' : 'Resuming session'}
                count={count}
            />
            <PauseModal
                open={phase === 'paused'}
                used={pausesUsed}
                pausedMs={pausedMs}
                onResume={() => setPhase('confirmResume')}
                onFinish={() => setPhase('finish')}
            />
            <ResumeConfirm
                open={phase === 'confirmResume'}
                pausedMs={pausedMs}
                onKeepPaused={() => setPhase('paused')}
                onResume={resumeNow}
            />
            <FinishConfirm
                open={phase === 'finish'}
                elapsedMs={live.elapsedMs}
                estimateMs={estimateMs}
                // Back to where they were: paused stays paused.
                onContinue={() => setPhase(live.status === 'paused' ? 'paused' : 'live')}
                onFinish={finish}
            />
            <FinalStep
                open={phase === 'final'}
                title={final[0]}
                detail={
                    lastSection
                        ? `${session.title} · ${lastSection.title}${session.mode === 'visual' ? ` (${slideRange(lastSection)})` : ''}`
                        : `${session.title} · Question ${session.questions.length}`
                }
                reviewLabel={final[1]}
                onComplete={finish}
                onReview={() => setPhase('live')}
            />
            <NoPausesLeft shown={noPauses} />
            <ConfirmDialog
                open={blocker.state === 'blocked'}
                title="Leave your practice?"
                confirmLabel="Leave"
                cancelLabel="Stay"
                onConfirm={() => {
                    live.stop();
                    blocker.proceed();
                }}
                onCancel={() => blocker.reset()}
            >
                Your recording stops here. What you’ve recorded so far is kept.
            </ConfirmDialog>
        </>
    );
}

/** Top right: Recording (red dot), Paused, Reconnecting, Saving… */
function RecordingPill({ status, phase }) {
    const [tone, text] =
        status === 'recording' && ['live', 'finish', 'final'].includes(phase)
            ? ['bg-[#FBE9E7] text-[#C34636]', 'Recording']
            : status === 'paused' || phase === 'paused' || phase === 'confirmResume'
              ? ['bg-accent-soft text-[#B84A0F]', 'Paused']
              : status === 'reconnecting'
                ? ['bg-accent-soft text-[#B84A0F]', 'Reconnecting…']
                : status === 'saving'
                  ? ['bg-canvas text-muted', 'Saving…']
                  : status === 'saved'
                    ? ['bg-success-soft text-success', 'Saved']
                    : status === 'failed'
                      ? ['bg-[#FBE4E2] text-danger', 'Stopped']
                      : ['bg-canvas text-muted', 'Getting ready'];
    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold',
                tone,
            )}
        >
            {text === 'Recording' && (
                <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-[#C34636]" />
            )}
            {text}
        </span>
    );
}