"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { cn } from "@/utils/utils";

const EMPTY_OPTION_VALUE = "__premium_select_empty_option__";

type Option = {
    key: string;
    value: string;
    label: React.ReactNode;
    textLabel: string;
    disabled: boolean;
};

type PremiumSelectProps = Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onChange" | "value"
> & {
    value?: string | number | readonly string[];
    defaultValue?: string | number | readonly string[];
    onChange?: React.ChangeEventHandler<HTMLSelectElement>;
    multiple?: boolean;
    required?: boolean;
};

function flattenOptions(children: React.ReactNode): React.ReactElement[] {
    return React.Children.toArray(children).flatMap((child) => {
        if (!React.isValidElement(child)) return [];
        if (child.type === React.Fragment)
            return flattenOptions(
                (child.props as { children?: React.ReactNode }).children,
            );
        if (child.type === "optgroup")
            return flattenOptions(
                (child.props as { children?: React.ReactNode }).children,
            );
        return child.type === "option" ? [child as React.ReactElement] : [];
    });
}

function getText(node: React.ReactNode): string {
    if (typeof node === "string" || typeof node === "number")
        return String(node);
    if (Array.isArray(node)) return node.map(getText).join("");
    if (React.isValidElement(node))
        return getText((node.props as { children?: React.ReactNode }).children);
    return "";
}

function makeChangeEvent(
    value: string,
    selectedValues: string[] = [],
): React.ChangeEvent<HTMLSelectElement> {
    const selectedOptions = selectedValues.map((optionValue) => ({
        value: optionValue,
    }));
    const target = { value, selectedOptions } as unknown as HTMLSelectElement;
    return {
        target,
        currentTarget: target,
    } as React.ChangeEvent<HTMLSelectElement>;
}

function isValueArray(
    value: PremiumSelectProps["value"],
): value is readonly string[] {
    return Array.isArray(value);
}

const PremiumSelect = React.forwardRef<HTMLButtonElement, PremiumSelectProps>(
    function PremiumSelect(
        {
            children,
            className,
            value,
            defaultValue,
            onChange,
            multiple,
            disabled,
            required,
            name,
            id,
            ...triggerProps
        },
        ref,
    ) {
        const [uncontrolledValues, setUncontrolledValues] = React.useState<
            string[]
        >(() => (Array.isArray(defaultValue) ? [...defaultValue] : []));
        const options = React.useMemo(
            () =>
                flattenOptions(children).map((option, index) => {
                    const props = option.props as {
                        value?: unknown;
                        children?: React.ReactNode;
                        disabled?: boolean;
                        label?: string;
                    };
                    const rawValue =
                        props.value === undefined
                            ? getText(props.children)
                            : String(props.value);
                    return {
                        key: option.key ?? `${rawValue}-${index}`,
                        value: rawValue === "" ? EMPTY_OPTION_VALUE : rawValue,
                        label: props.label ?? props.children,
                        textLabel: props.label ?? getText(props.children),
                        disabled: Boolean(props.disabled),
                    } satisfies Option;
                }),
            [children],
        );

        if (multiple) {
            const selectedValues = Array.isArray(value)
                ? [...value]
                : uncontrolledValues;
            const selectedLabels = options
                .filter((option) =>
                    selectedValues.includes(
                        option.value === EMPTY_OPTION_VALUE ? "" : option.value,
                    ),
                )
                .map((option) => option.textLabel);
            const toggle = (option: Option) => {
                if (option.disabled) return;
                const actualValue =
                    option.value === EMPTY_OPTION_VALUE ? "" : option.value;
                const nextValues = selectedValues.includes(actualValue)
                    ? selectedValues.filter((item) => item !== actualValue)
                    : [...selectedValues, actualValue];
                if (!Array.isArray(value)) setUncontrolledValues(nextValues);
                onChange?.(makeChangeEvent(nextValues[0] ?? "", nextValues));
            };

            return (
                <>
                    <Popover>
                        <PopoverTrigger asChild>
                            <button
                                ref={ref}
                                id={id}
                                type="button"
                                disabled={disabled}
                                aria-haspopup="listbox"
                                {...triggerProps}
                                className={cn(
                                    "flex w-full items-center justify-between gap-3 text-left",
                                    className,
                                )}
                            >
                                <span className="min-w-0 truncate">
                                    {selectedLabels.length
                                        ? selectedLabels.join(", ")
                                        : "Select options…"}
                                </span>
                                <ChevronDown
                                    aria-hidden="true"
                                    className="h-4 w-4 shrink-0 opacity-50"
                                />
                            </button>
                        </PopoverTrigger>
                        <PopoverContent
                            align="start"
                            className="max-h-[min(22rem,70vh)] w-[var(--radix-popover-trigger-width)] overflow-y-auto p-1.5"
                            role="listbox"
                            aria-multiselectable="true"
                        >
                            <div className="space-y-0.5">
                                {options.map((option) => {
                                    const actualValue =
                                        option.value === EMPTY_OPTION_VALUE
                                            ? ""
                                            : option.value;
                                    const checked =
                                        selectedValues.includes(actualValue);
                                    return (
                                        <button
                                            key={option.key}
                                            type="button"
                                            role="option"
                                            aria-selected={checked}
                                            disabled={option.disabled}
                                            onClick={() => toggle(option)}
                                            className="flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-accent/75 focus-visible:bg-accent/75 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    "grid size-4 shrink-0 place-items-center rounded border",
                                                    checked
                                                        ? "border-primary bg-primary text-primary-foreground"
                                                        : "border-muted-foreground/40",
                                                )}
                                            >
                                                {checked && (
                                                    <Check className="size-3" />
                                                )}
                                            </span>
                                            <span className="min-w-0 truncate">
                                                {option.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </PopoverContent>
                    </Popover>
                    {name &&
                        selectedValues.map((item, index) => (
                            <input
                                key={`${item}-${index}`}
                                type="hidden"
                                name={name}
                                value={item}
                            />
                        ))}
                </>
            );
        }

        const normalizeValue = (selected?: string | number) => {
            if (selected === undefined) return undefined;
            const selectedString = String(selected);
            return selectedString === "" &&
                options.some((option) => option.value === EMPTY_OPTION_VALUE)
                ? EMPTY_OPTION_VALUE
                : selectedString;
        };
        const normalizedValue = isValueArray(value)
            ? undefined
            : normalizeValue(value);
        const normalizedDefaultValue = isValueArray(defaultValue)
            ? undefined
            : normalizeValue(defaultValue);

        return (
            <Select
                value={normalizedValue}
                defaultValue={
                    normalizedDefaultValue ??
                    (value === undefined ? options[0]?.value : undefined)
                }
                disabled={disabled}
                required={required}
                name={name}
                onValueChange={(nextValue) =>
                    onChange?.(
                        makeChangeEvent(
                            nextValue === EMPTY_OPTION_VALUE ? "" : nextValue,
                        ),
                    )
                }
            >
                <SelectTrigger
                    ref={ref}
                    id={id}
                    className={cn(
                        "h-auto min-h-10 rounded-lg border border-border/70 bg-background/80 px-3 py-2 text-sm shadow-none",
                        className,
                    )}
                    {...triggerProps}
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem
                            key={option.key}
                            value={option.value}
                            disabled={option.disabled}
                        >
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        );
    },
);

PremiumSelect.displayName = "PremiumSelect";

export { PremiumSelect };
