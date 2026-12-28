import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "btn-primary relative overflow-hidden bg-primary text-primary-foreground shadow-sm hover:bg-[hsl(var(--hover-primary))] hover:shadow-[0_0_24px_hsl(var(--primary)/0.32)] before:pointer-events-none before:absolute before:inset-0 before:-translate-x-full before:bg-[linear-gradient(110deg,transparent_20%,hsl(var(--primary-foreground)/0.24)_50%,transparent_80%)] before:transition-transform before:duration-500 hover:before:translate-x-full motion-reduce:before:hidden",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-border bg-card/85 text-foreground shadow-sm backdrop-blur-sm hover:border-primary/60 hover:bg-primary/10 hover:text-foreground hover:shadow-[0_0_18px_hsl(var(--primary)/0.16)]",
        hero: "btn-outline-hero relative overflow-hidden border-primary/45 bg-card/75 text-foreground backdrop-blur-md hover:border-primary/80 hover:bg-primary/10 hover:text-foreground hover:shadow-[0_0_22px_hsl(var(--primary)/0.25)] before:pointer-events-none before:absolute before:inset-0 before:-translate-x-full before:bg-[linear-gradient(110deg,transparent_20%,hsl(var(--primary)/0.18)_50%,transparent_80%)] before:transition-transform before:duration-500 hover:before:translate-x-full motion-reduce:before:hidden",
        secondary:
          "btn-secondary bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/90",
        ghost: "text-foreground hover:bg-primary/10 hover:text-primary",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  "data-cursor"?: string;
  "data-sound"?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        data-cursor="button"
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
