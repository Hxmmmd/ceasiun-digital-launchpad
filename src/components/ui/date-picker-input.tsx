"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/utils/utils";

type DatePickerInputProps = Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onChange" | "value"
> & {
    value?: string;
    defaultValue?: string;
    onChange?: React.ChangeEventHandler<HTMLInputElement>;
    min?: string | number;
    max?: string | number;
    required?: boolean;
    placeholder?: string;
};

function parseDate(value?: string) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
        ? date
        : undefined;
}

function formatDate(date?: Date) {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

const DatePickerInput = React.forwardRef<
    HTMLButtonElement,
    DatePickerInputProps
>(function DatePickerInput(
    {
        value,
        defaultValue,
        onChange,
        className,
        disabled,
        min,
        max,
        name,
        id,
        placeholder,
        required,
        ...props
    },
    ref,
) {
    const [uncontrolledDate, setUncontrolledDate] = React.useState(() =>
        parseDate(defaultValue),
    );
    const [open, setOpen] = React.useState(false);
    const selected = value === undefined ? uncontrolledDate : parseDate(value);
    const minDate = parseDate(typeof min === "string" ? min : undefined);
    const maxDate = parseDate(typeof max === "string" ? max : undefined);
    const displayValue = selected?.toLocaleDateString();
    const ariaLabel =
        (props["aria-label"] ?? props["aria-labelledby"])
            ? undefined
            : selected
              ? `Selected date ${displayValue}`
              : "Choose date";

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    ref={ref}
                    id={id}
                    type="button"
                    disabled={disabled}
                    aria-label={ariaLabel}
                    aria-haspopup="dialog"
                    aria-required={required || undefined}
                    className={cn(
                        "flex w-full items-center justify-between gap-3 text-left",
                        className,
                    )}
                    {...props}
                >
                    <span
                        className={cn(
                            "min-w-0 truncate",
                            !displayValue && "text-muted-foreground",
                        )}
                    >
                        {displayValue || placeholder || "Select date"}
                    </span>
                    <CalendarDays
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 opacity-60"
                    />
                </button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                sideOffset={6}
                className="z-[120] w-auto max-w-[calc(100vw-1rem)] overflow-x-auto border-0 bg-transparent p-0 shadow-none"
            >
                <Calendar
                    mode="single"
                    selected={selected}
                    defaultMonth={selected ?? minDate}
                    onSelect={(date) => {
                        if (value === undefined) setUncontrolledDate(date);
                        onChange?.({
                            target: { value: formatDate(date) },
                        } as React.ChangeEvent<HTMLInputElement>);
                        setOpen(false);
                    }}
                    disabled={(date) =>
                        Boolean(
                            (minDate && date < minDate) ||
                            (maxDate && date > maxDate),
                        )
                    }
                    initialFocus
                />
            </PopoverContent>
            {name && (
                <input type="hidden" name={name} value={formatDate(selected)} />
            )}
        </Popover>
    );
});

DatePickerInput.displayName = "DatePickerInput";

export { DatePickerInput };
