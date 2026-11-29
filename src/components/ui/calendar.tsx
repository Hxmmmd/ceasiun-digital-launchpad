"use client";

import * as React from "react";
import {
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
} from "lucide-react";
import { DayButton, DayPicker, getDefaultClassNames } from "react-day-picker";

import { cn } from "@/utils/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

function Calendar({
    className,
    classNames,
    showOutsideDays = true,
    captionLayout = "label",
    buttonVariant = "ghost",
    formatters,
    components,
    ...props
}: React.ComponentProps<typeof DayPicker> & {
    buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}) {
    const defaultClassNames = getDefaultClassNames();

    return (
        <DayPicker
            showOutsideDays={showOutsideDays}
            className={cn(
                "group/calendar min-w-[min(18rem,calc(100vw-2rem))] rounded-xl border border-border/80 bg-popover/95 p-4 text-popover-foreground shadow-[0_18px_48px_-18px_rgba(0,0,0,0.72),0_0_0_1px_rgba(255,255,255,0.035)] backdrop-blur-xl [--cell-size:2.25rem] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent",
                String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
                String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
                className,
            )}
            captionLayout={captionLayout}
            formatters={{
                formatMonthDropdown: (date) =>
                    date.toLocaleString("default", { month: "short" }),
                ...formatters,
            }}
            classNames={{
                root: cn("w-fit", defaultClassNames.root),
                months: cn(
                    "relative flex flex-col gap-4 md:flex-row",
                    defaultClassNames.months,
                ),
                month: cn(
                    "flex w-full flex-col gap-4",
                    defaultClassNames.month,
                ),
                nav: cn(
                    "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
                    defaultClassNames.nav,
                ),
                button_previous: cn(
                    buttonVariants({ variant: buttonVariant }),
                    "h-9 w-9 select-none rounded-lg border border-transparent p-0 text-muted-foreground transition-colors hover:border-border hover:bg-accent hover:text-accent-foreground aria-disabled:opacity-35",
                    defaultClassNames.button_previous,
                ),
                button_next: cn(
                    buttonVariants({ variant: buttonVariant }),
                    "h-9 w-9 select-none rounded-lg border border-transparent p-0 text-muted-foreground transition-colors hover:border-border hover:bg-accent hover:text-accent-foreground aria-disabled:opacity-35",
                    defaultClassNames.button_next,
                ),
                month_caption: cn(
                    "flex h-9 w-full items-center justify-center px-10 text-sm font-semibold tracking-tight",
                    defaultClassNames.month_caption,
                ),
                dropdowns: cn(
                    "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium",
                    defaultClassNames.dropdowns,
                ),
                dropdown_root: cn(
                    "relative rounded-lg border border-border/80 bg-background/70 shadow-sm has-focus:border-ring has-focus:ring-[3px] has-focus:ring-ring/30",
                    defaultClassNames.dropdown_root,
                ),
                dropdown: cn(
                    "bg-popover absolute inset-0 opacity-0",
                    defaultClassNames.dropdown,
                ),
                caption_label: cn(
                    "select-none font-medium",
                    captionLayout === "label"
                        ? "text-sm"
                        : "[&>svg]:text-muted-foreground flex h-8 items-center gap-1 rounded-md pl-2 pr-1 text-sm [&>svg]:size-3.5",
                    defaultClassNames.caption_label,
                ),
                table: "w-full border-collapse",
                weekdays: cn("flex", defaultClassNames.weekdays),
                weekday: cn(
                    "flex-1 select-none rounded-md py-1.5 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-muted-foreground/80",
                    defaultClassNames.weekday,
                ),
                week: cn("mt-2 flex w-full", defaultClassNames.week),
                week_number_header: cn(
                    "w-(--cell-size) select-none",
                    defaultClassNames.week_number_header,
                ),
                week_number: cn(
                    "text-muted-foreground select-none text-[0.8rem]",
                    defaultClassNames.week_number,
                ),
                day: cn(
                    "group/day relative aspect-square h-full w-full select-none p-0 text-center",
                    defaultClassNames.day,
                ),
                range_start: cn(
                    "bg-accent rounded-l-md",
                    defaultClassNames.range_start,
                ),
                range_middle: cn(
                    "rounded-none",
                    defaultClassNames.range_middle,
                ),
                range_end: cn(
                    "bg-accent rounded-r-md",
                    defaultClassNames.range_end,
                ),
                today: cn(
                    "rounded-lg text-foreground ring-1 ring-inset ring-primary/65 data-[selected=true]:ring-0",
                    defaultClassNames.today,
                ),
                outside: cn(
                    "text-muted-foreground/35 aria-selected:text-muted-foreground/50",
                    defaultClassNames.outside,
                ),
                disabled: cn(
                    "text-muted-foreground opacity-50",
                    defaultClassNames.disabled,
                ),
                hidden: cn("invisible", defaultClassNames.hidden),
                ...classNames,
            }}
            components={{
                Root: ({ className, rootRef, ...props }) => {
                    return (
                        <div
                            data-slot="calendar"
                            ref={rootRef}
                            className={cn(className)}
                            {...props}
                        />
                    );
                },
                Chevron: ({ className, orientation, ...props }) => {
                    if (orientation === "left") {
                        return (
                            <ChevronLeftIcon
                                className={cn("size-4", className)}
                                {...props}
                            />
                        );
                    }

                    if (orientation === "right") {
                        return (
                            <ChevronRightIcon
                                className={cn("size-4", className)}
                                {...props}
                            />
                        );
                    }

                    return (
                        <ChevronDownIcon
                            className={cn("size-4", className)}
                            {...props}
                        />
                    );
                },
                DayButton: CalendarDayButton,
                Dropdown: ({
                    options = [],
                    value,
                    onChange,
                    ...dropdownProps
                }) => {
                    const attributes =
                        dropdownProps as React.SelectHTMLAttributes<HTMLSelectElement>;
                    return (
                        <Select
                            value={value?.toString()}
                            onValueChange={(nextValue) =>
                                onChange?.({
                                    target: { value: nextValue },
                                } as React.ChangeEvent<HTMLSelectElement>)
                            }
                        >
                            <SelectTrigger
                                id={attributes.id}
                                aria-label={attributes["aria-label"]}
                                aria-labelledby={attributes["aria-labelledby"]}
                                disabled={attributes.disabled}
                                title={attributes.title}
                                style={attributes.style}
                                className="h-8 min-w-16 rounded-lg border-border/70 bg-background/70 px-2 text-xs shadow-none"
                            >
                                <SelectValue>
                                    {
                                        options.find(
                                            (option) =>
                                                String(option.value) ===
                                                String(value),
                                        )?.label
                                    }
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent
                                position="popper"
                                className="max-h-64"
                            >
                                {options.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={String(option.value)}
                                        disabled={option.disabled}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    );
                },
                WeekNumber: ({ children, ...props }) => {
                    return (
                        <td {...props}>
                            <div className="flex size-(--cell-size) items-center justify-center text-center">
                                {children}
                            </div>
                        </td>
                    );
                },
                ...components,
            }}
            {...props}
        />
    );
}

function CalendarDayButton({
    className,
    day,
    modifiers,
    ...props
}: React.ComponentProps<typeof DayButton>) {
    const defaultClassNames = getDefaultClassNames();

    const ref = React.useRef<HTMLButtonElement>(null);
    React.useEffect(() => {
        if (modifiers["focused"]) ref.current?.focus();
    }, [modifiers]);

    return (
        <Button
            ref={ref}
            variant="ghost"
            size="icon"
            data-day={day.date.toLocaleDateString()}
            data-selected-single={
                modifiers["selected"] &&
                !modifiers["range_start"] &&
                !modifiers["range_end"] &&
                !modifiers["range_middle"]
            }
            data-range-start={modifiers["range_start"]}
            data-range-end={modifiers["range_end"]}
            data-range-middle={modifiers["range_middle"]}
            className={cn(
                "flex aspect-square h-auto w-full min-w-(--cell-size) flex-col gap-1 rounded-lg border border-transparent font-medium leading-none text-foreground transition-colors duration-150 hover:border-border hover:bg-accent/75 hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 data-[selected-single=true]:border-primary data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground data-[range-start=true]:rounded-lg data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-end=true]:rounded-lg data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 [&>span]:text-[0.65rem] [&>span]:opacity-70",
                defaultClassNames.day,
                className,
            )}
            {...props}
        />
    );
}

export { Calendar, CalendarDayButton };
