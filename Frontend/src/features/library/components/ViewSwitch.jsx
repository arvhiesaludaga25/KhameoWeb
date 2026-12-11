// FRONTEND ONLY: no backend yet. The Cards / List / Week / Month switch at the top of the Library.

import { CalendarDays, CalendarRange, LayoutGrid, List } from 'lucide-react';
import { cn } from '../../../lib/utils';

const OPTIONS = [
    { id: 'cards', label: 'Cards', icon: LayoutGrid },
    { id: 'list', label: 'List', icon: List },
    { id: 'week', label: 'Week', icon: CalendarRange },
    { id: 'month', label: 'Month', icon: CalendarDays },
];

/** <ViewSwitch value={view} onChange={(view) => update({ view })} />. Fills its row in a small window or on a phone. */
export default function ViewSwitch({ value, onChange }) {
    return (
        <div
            role="tablist"
            aria-label="Library view"
            className="flex gap-1 rounded-xl bg-divider/70 p-1 @max-xl:w-full @max-xl:*:flex-1 @xl:mr-auto @4xl:mr-0"
        >
            {OPTIONS.map((option) => {
                const Icon = option.icon;
                const selected = value === option.id;
                return (
                    <button
                        key={option.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => onChange(option.id)}
                        className={cn(
                            'flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors @max-md:px-1',
                            selected ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink',
                        )}
                    >
                        <Icon aria-hidden="true" className="size-3.5" />
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}