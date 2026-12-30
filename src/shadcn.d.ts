import type * as React from "react";
import type { CxOptions, VariantProps } from "class-variance-authority";
import type {
  Collapsible as CollapsiblePrimitive,
  Slider as SliderPrimitive,
} from "radix-ui";

export type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "muted";
export type BadgeSize = "default" | "compact";

export declare const badgeVariants: (props?: {
  variant?: BadgeVariant | null;
  size?: BadgeSize | null;
  class?: CxOptions[number];
  className?: CxOptions[number];
}) => string;

export declare function Badge(
  props: React.ComponentProps<"span"> &
    VariantProps<typeof badgeVariants> & {
      asChild?: boolean;
    },
): React.JSX.Element;

export declare const buttonVariants: (props?: {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | null;
  size?: "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg" | null;
  class?: CxOptions[number];
  className?: CxOptions[number];
}) => string;

export declare function Button(
  props: React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
      asChild?: boolean;
    },
): React.JSX.Element;

export declare function Card(props: React.ComponentProps<"div">): React.JSX.Element;
export declare function CardHeader(props: React.ComponentProps<"div">): React.JSX.Element;
export declare function CardTitle(props: React.ComponentProps<"div">): React.JSX.Element;
export declare function CardDescription(props: React.ComponentProps<"div">): React.JSX.Element;
export declare function CardAction(props: React.ComponentProps<"div">): React.JSX.Element;
export declare function CardContent(props: React.ComponentProps<"div">): React.JSX.Element;
export declare function CardFooter(props: React.ComponentProps<"div">): React.JSX.Element;

export declare function Collapsible(
  props: React.ComponentProps<typeof CollapsiblePrimitive.Root>,
): React.JSX.Element;
export declare function CollapsibleTrigger(
  props: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>,
): React.JSX.Element;
export declare function CollapsibleContent(
  props: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>,
): React.JSX.Element;

export declare function Input(props: React.ComponentProps<"input">): React.JSX.Element;

export type SliderThumbProps = React.ComponentProps<
  typeof SliderPrimitive.Thumb
> & {
  [dataAttr: `data-${string}`]: string | undefined;
};

export interface SliderProps
  extends React.ComponentProps<typeof SliderPrimitive.Root> {
  trackClassName?: string;
  rangeClassName?: string;
  thumbClassName?: string;
  thumbProps?: readonly SliderThumbProps[];
}

export declare function Slider(props: SliderProps): React.JSX.Element;

export declare function Textarea(props: React.ComponentProps<"textarea">): React.JSX.Element;
