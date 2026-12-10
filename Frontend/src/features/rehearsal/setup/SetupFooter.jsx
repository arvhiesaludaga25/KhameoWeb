// FRONTEND ONLY: no backend yet. The bar stuck to the bottom of every setup step: Back, Cancel,
// a hint about what comes next (or why you can't go on yet), and the main button. Below 1024px it sits on top
// of the tab bar, with the hint on its own line above the buttons.

import { Link } from 'react-router-dom';

/**
 * <SetupFooter back="/rehearsal/new/setup" hint="Next: Select delivery type">
 *     <Button …>Continue</Button>
 * </SetupFooter>
 * `back` is left out on the first step. Cancel goes to `cancelTo` (Live Rehearsal unless Solo Practice
 * passes its own); the draft stays saved.
 */
export default function SetupFooter({ back, backLabel = 'Back', cancelTo = '/rehearsal', hint, children }) {
    return (
        <footer className="sticky bottom-(--tab-bar) -mx-(--page-x) -mb-8 mt-8 flex items-center gap-4 border-t border-divider bg-canvas px-(--page-x) py-4 max-lg:flex-wrap max-lg:gap-y-1 max-lg:py-2">
            {back && (
                <Link
                    to={back}
                    className="inline-flex h-9 items-center rounded-xl max-lg:h-11 border border-line bg-white px-3.5 text-sm font-semibold text-brand hover:bg-canvas"
                >
                    {backLabel}
                </Link>
            )}
            <Link to={cancelTo} className="text-sm font-semibold text-brand hover:underline max-lg:py-3">
                Cancel
            </Link>
            <span className="ml-auto text-xs text-muted max-lg:order-first max-lg:ml-0 max-lg:basis-full max-lg:empty:hidden">
                {hint}
            </span>
            <div className="contents max-lg:ml-auto max-lg:flex max-lg:*:h-11">{children}</div>
        </footer>
    );
}