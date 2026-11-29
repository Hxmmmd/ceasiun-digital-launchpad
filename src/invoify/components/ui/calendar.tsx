"use client";

import * as React from "react";
import { buttonVariants } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { cn } from "@/invoify/lib/utils";
import { DayPicker } from "react-day-picker";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
    className,
    classNames,
    showOutsideDays = true,
    ...props
}: CalendarProps) {
    return (
        <DayPicker
            showOutsideDays={showOutsideDays}
            className={cn(
                "min-w-[min(18rem,calc(100vw-2rem))] rounded-xl border border-border/80 bg-popover/95 p-4 text-popover-foreground shadow-[0_18px_48px_-18px_rgba(0,0,0,0.72),0_0_0_1px_rgba(255,255,255,0.035)] backdrop-blur-xl",
                className,
            )}
            classNames={{
                months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                month: "space-y-4",
                caption: "flex justify-center pt-1 relative items-center",
                caption_label: "text-sm font-semibold tracking-tight",
                caption_dropdowns: "flex justify-center gap-1",
                nav: "space-x-1 flex items-center",
                nav_button: cn(
                    buttonVariants({ variant: "outline" }),
                    "h-9 w-9 rounded-lg border-border/70 bg-background/60 p-0 text-muted-foreground opacity-90 transition-colors hover:bg-accent hover:text-accent-foreground",
                ),
                nav_button_previous: "absolute start-1",
                nav_button_next: "absolute end-1",
                table: "w-full border-collapse space-y-1",
                head_row: "flex",
                head_cell:
                    "w-9 rounded-md py-1.5 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-muted-foreground/80",
                row: "flex w-full mt-2",
                cell: "relative p-0 text-center text-sm focus-within:z-20",
                day: cn(
                    buttonVariants({ variant: "ghost" }),
                    "h-9 w-9 rounded-lg border border-transparent p-0 font-medium transition-colors hover:border-border hover:bg-accent/75 hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-selected:opacity-100",
                ),
                day_selected:
                    "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                day_today: "ring-1 ring-inset ring-primary/65",
                day_outside: "text-muted-foreground/35",
                day_disabled: "text-muted-foreground opacity-50",
                day_range_middle:
                    "aria-selected:bg-accent aria-selected:text-accent-foreground",
                day_hidden: "invisible",
                ...classNames,
            }}
            components={{
                Dropdown: ({ options = [], value, onChange, ...props }) => {
                    return (
                        <Select
                            value={value?.toString()}
                            onValueChange={(value) =>
                                onChange?.({
                                    target: { value },
                                } as React.ChangeEvent<HTMLSelectElement>)
                            }
                        >
                            <SelectTrigger className="pe-1.5 focus:ring-0">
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
                            <SelectContent position="popper">
                                <ScrollArea className="h-80">
                                    {options.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={String(option.value)}
                                            disabled={option.disabled}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </ScrollArea>
                            </SelectContent>
                        </Select>
                    );
                },
                Chevron: ({ orientation, className, ...props }) =>
                    orientation === "left" ? (
                        <span className={cn("text-base", className)}>‹</span>
                    ) : orientation === "right" ? (
                        <span className={cn("text-base", className)}>›</span>
                    ) : (
                        <span className={className} {...props} />
                    ),
            }}
            {...props}
        />
    );
}
Calendar.displayName = "Calendar";

export { Calendar };
