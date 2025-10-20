import { Button } from "./button";
import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

// Hero Button - for landing page CTA
export const HeroButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, children, ...props }, ref) => (
    <Button
      ref={ref}
      className={cn(
        "bg-gradient-hero text-primary-foreground hover:opacity-90 shadow-medium",
        "transition-smooth px-8 py-6 text-lg font-semibold",
        className
      )}
      {...props}
    >
      {children}
    </Button>
  )
);
HeroButton.displayName = "HeroButton";

// Earth Button - for secondary actions
export const EarthButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, children, ...props }, ref) => (
    <Button
      ref={ref}
      className={cn(
        "bg-gradient-earth text-secondary-foreground hover:opacity-90 shadow-soft",
        "transition-smooth",
        className
      )}
      {...props}
    >
      {children}
    </Button>
  )
);
EarthButton.displayName = "EarthButton";

// Accent Button - for positive actions
export const AccentButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, children, ...props }, ref) => (
    <Button
      ref={ref}
      className={cn(
        "bg-accent text-accent-foreground hover:bg-accent/90 shadow-soft",
        "transition-smooth",
        className
      )}
      {...props}
    >
      {children}
    </Button>
  )
);
AccentButton.displayName = "AccentButton";
