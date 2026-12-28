import type * as React from "react";
import type { CxOptions, VariantProps } from "class-variance-authority";
import type { Collapsible as CollapsiblePrimitive } from "radix-ui";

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
