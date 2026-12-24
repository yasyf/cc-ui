import type * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";

export interface ChoiceGroupOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export type ChoiceGroupLabel =
  | { label: string; labelledBy?: string }
  | { label?: string; labelledBy: string };

export type ChoiceGroupProps = ChoiceGroupLabel & {
  condition: string;
  options: readonly ChoiceGroupOption[];
  value: string | null;
  onValueChange?: (value: string) => void;
  className?: string;
  buttonClassName?: string;
  id?: string;
};

export function ChoiceGroup({
  condition,
  options,
  value,
  label,
  labelledBy,
  onValueChange,
  className,
  buttonClassName,
  id,
}: ChoiceGroupProps): React.ReactElement {
  const seenValues = new Set<string>();
  for (const option of options) {
    if (seenValues.has(option.value)) {
      throw new TypeError(
        `ChoiceGroup "${condition}" has duplicate option value ${JSON.stringify(option.value)}`,
      );
    }
    seenValues.add(option.value);
  }

  const ariaLabelledBy = labelledBy?.trim() || undefined;
  const ariaLabel = ariaLabelledBy ? undefined : label?.trim() || undefined;

  return (
    <div
      id={id}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      data-piece="choice-group"
      data-slot="choice-group"
      data-choice-group={condition}
      className={cn(
        "flex min-w-0 max-w-full flex-wrap items-stretch gap-2",
        className,
      )}
    >
      {options.map((option) => {
        const isPressed = value !== null && option.value === value;
        return (
          <Button
            key={option.value}
            type="button"
            variant="outline"
            aria-pressed={isPressed}
            data-cond={condition}
            data-val={option.value}
            disabled={option.disabled}
            onClick={
              onValueChange ? () => onValueChange(option.value) : undefined
            }
            className={cn(
              "h-auto! min-h-11 min-w-0 max-w-full shrink! cursor-pointer px-3! py-2! text-left text-foreground whitespace-normal! [overflow-wrap:anywhere] motion-reduce:transition-none motion-reduce:duration-0 aria-pressed:border-primary! aria-pressed:bg-primary! aria-pressed:text-primary-foreground! aria-pressed:hover:bg-primary/90! aria-pressed:hover:text-primary-foreground!",
              buttonClassName,
            )}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
