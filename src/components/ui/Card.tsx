import * as React from "react";
import { cn } from "@/lib/cn";

type CardProps = React.HTMLAttributes<HTMLDivElement>;

type CardSectionProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardProps) {
  return <div className={cn("glass-card", className)} {...props} />;
}

export function CardSection({ className, ...props }: CardSectionProps) {
  return <div className={cn("p-4", className)} {...props} />;
}
