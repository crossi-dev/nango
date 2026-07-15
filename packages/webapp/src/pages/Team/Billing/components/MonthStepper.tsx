import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo } from 'react';

import { IconButton } from '@nangohq/design-system';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/Tooltip';
import { EARLIEST_USAGE_MONTH_MS } from '../usageBreakdown';
import { useSelectedMonth } from '../useSelectedMonth';

const EARLIEST_USAGE_MONTH_LABEL = new Date(EARLIEST_USAGE_MONTH_MS).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

const VARIANTS = {
    // Page header (paid usage view): chevrons, a wide centred label.
    header: {
        Prev: ChevronLeft,
        Next: ChevronRight,
        container: 'self-end flex items-center gap-2',
        label: 'text-text-strong text-body-medium-medium min-w-28 text-center',
        tooltipSpan: 'inline-flex'
    },
    // In-chart drill-in ("Pagination"): arrows, a compact secondary label.
    compact: {
        Prev: ArrowLeft,
        Next: ArrowRight,
        container: 'flex items-center',
        label: 'text-text-secondary text-body-small-regular min-w-28 text-center whitespace-nowrap',
        tooltipSpan: 'inline-flex rounded-[2px] focus-visible:outline-none focus-visible:shadow-focus-outline-default'
    }
} as const;

interface MonthStepperProps {
    variant: keyof typeof VARIANTS;
    /** Notified whenever the selected month changes (both variants are backed by the shared `?month` param). */
    onMonthChange?: (month: Date) => void;
}

/**
 * Month stepper backed by the shared `?month` param (`useSelectedMonth`): arrow/chevron buttons
 * flanking the month label, with the disabled "previous" button surfacing the earliest-month tooltip.
 * Two presets — `header` (paid page header) and `compact` (in-chart drill-in).
 */
export const MonthStepper: React.FC<MonthStepperProps> = ({ variant, onMonthChange }) => {
    const { selectedMonth, setSelectedMonth, canGoNext, canGoPrevious } = useSelectedMonth();
    const { Prev, Next, container, label, tooltipSpan } = VARIANTS[variant];

    useEffect(() => {
        onMonthChange?.(selectedMonth);
    }, [selectedMonth, onMonthChange]);

    const monthDisplay = useMemo(() => selectedMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }), [selectedMonth]);

    const step = (delta: number) => {
        const next = new Date(selectedMonth);
        next.setUTCMonth(selectedMonth.getUTCMonth() + delta);
        setSelectedMonth(next);
    };

    const previousButton = (
        <IconButton variant="ghost" size="2xs" onClick={() => step(-1)} disabled={!canGoPrevious} label="Previous month">
            <Prev />
        </IconButton>
    );

    return (
        <div className={container}>
            {canGoPrevious ? (
                previousButton
            ) : (
                <Tooltip>
                    {/* Span wrapper so the disabled button still surfaces the tooltip on hover/focus. */}
                    <TooltipTrigger asChild>
                        <span className={tooltipSpan} tabIndex={0}>
                            {previousButton}
                        </span>
                    </TooltipTrigger>
                    <TooltipContent>Usage tracking is only available from {EARLIEST_USAGE_MONTH_LABEL}.</TooltipContent>
                </Tooltip>
            )}
            <span className={label}>{monthDisplay}</span>
            <IconButton variant="ghost" size="2xs" onClick={() => step(1)} disabled={!canGoNext} label="Next month">
                <Next />
            </IconButton>
        </div>
    );
};
