// List view of "My activities and events": one row per upcoming item with its button.

import Button from '../../../components/ui/Button';
import Pill from '../../groups/components/Pill';
import { formatWhen } from '../dates';
import { statusOf } from '../eventStatus';

// Due and Where: a line of their own on a card, a cell in the table.
const DETAIL = 'col-span-2 flex gap-3 text-xs text-ink @3xl:table-cell @3xl:py-3 @3xl:pr-3 @4xl:pr-0';

/** The column's name in front of its value on a card, where the table's header is hidden. */
function CardLabel({ children }) {
    return <span className="w-12 shrink-0 text-muted @3xl:hidden">{children}</span>;
}

/**
 * `events` are upcoming events, soonest first.
 * A table from 768px of room (@3xl). With less, each row becomes a card: two side by side, or one on phones.
 */
export default function ActivityList({ events }) {
    if (events.length === 0) {
        return <p className="mt-3 border-t border-divider py-8 text-center text-sm text-muted">Nothing coming up.</p>;
    }

    return (
        <table className="mt-3 block w-full text-left text-sm @3xl:table">
            <thead className="hidden text-xs text-muted @3xl:table-header-group">
                <tr>
                    <th className="py-2 font-normal">Activity</th>
                    <th className="w-36 py-2 font-normal @4xl:w-44">Due</th>
                    <th className="w-44 py-2 font-normal @4xl:w-56">Where</th>
                    <th className="w-28 py-2 font-normal @4xl:w-32">Status</th>
                    <th className="w-24 py-2">
                        <span className="sr-only">Action</span>
                    </th>
                </tr>
            </thead>
            <tbody className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @3xl:table-row-group">
                {events.map((event) => {
                    const status = statusOf(event);
                    return (
                        <tr
                            key={event.id}
                            className="grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_auto_1fr_auto] gap-x-3 gap-y-1.5 rounded-xl border border-divider p-4 @3xl:table-row @3xl:border-x-0 @3xl:border-b-0"
                        >
                            <td className="wrap-break-word @3xl:py-3 @3xl:pr-3 @4xl:pr-0">
                                <p className="font-semibold text-ink">{event.title}</p>
                                <p className="text-xs text-muted">{event.detail}</p>
                            </td>
                            <td className={DETAIL}>
                                <CardLabel>Due</CardLabel>
                                {formatWhen(event.starts_at)}
                            </td>
                            <td className={DETAIL}>
                                <CardLabel>Where</CardLabel>
                                <span className="min-w-0 wrap-break-word">{event.where}</span>
                            </td>
                            <td className="col-start-2 row-start-1 @3xl:py-3">
                                <Pill tone={status.tone}>{status.label}</Pill>
                            </td>
                            <td className="col-span-2 mt-1.5 text-right @3xl:py-3">
                                <Button
                                    to={event.url}
                                    size="sm"
                                    variant={status.primary ? 'primary' : 'neutral'}
                                    className="w-full @3xl:w-auto"
                                >
                                    {status.action}
                                </Button>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}