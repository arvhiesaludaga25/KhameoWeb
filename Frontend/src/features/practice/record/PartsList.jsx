// FRONTEND ONLY: no backend calls. "Your sections" (or "Questions") under the room: one card each, the one you're on
// highlighted, with the time you've spent on it once you've been there. Click a card to jump to it.

import { cn } from '../../../lib/utils';
import { formatShort } from './roomSteps';

/** One row of cards, or a grid with less room (see PracticeRecord's @container). `parts` from partsOf(); `current` the index you're on; `times` ms spent per index; `onGo(partIndex)`. */
export default function PartsList({ parts, current, times, onGo, title }) {
    return (
        <nav aria-label={title}>
            <h2 className="font-sans text-sm font-semibold text-ink">{title}</h2>
            <ol className="mt-3 flex gap-3 overflow-x-auto pb-1 @max-[66rem]:grid @max-[66rem]:grid-cols-1 @max-[66rem]:overflow-visible @max-[66rem]:pb-0 @md:@max-[66rem]:grid-cols-2 @3xl:@max-[66rem]:grid-cols-3">
                {parts.map((part, index) => {
                    const here = index === current;
                    const spent = times[index];
                    return (
                        <li key={index} className="min-w-[200px] flex-1 @max-[66rem]:min-w-0">
                            <button
                                type="button"
                                onClick={() => onGo(index)}
                                aria-current={here ? 'step' : undefined}
                                className={cn(
                                    'flex h-full w-full items-center gap-3 rounded-[10px] border px-4 py-4 text-left @max-md:py-3',
                                    here
                                        ? 'border-brand bg-brand-soft'
                                        : 'border-divider bg-white hover:border-brand/40',
                                )}
                            >
                                <span className="text-sm font-semibold text-brand">{index + 1}</span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate font-display text-sm text-ink @max-[66rem]:wrap-break-word @max-[66rem]:whitespace-normal">
                                        {part.title}
                                    </span>
                                    <span className="mt-1.5 block truncate text-[13px] text-muted @max-[66rem]:whitespace-normal @max-md:mt-0.5">
                                        {part.detail}
                                        {spent ? ` · ${formatShort(spent)}` : ''}
                                    </span>
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}