"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  inputSize?: "sm" | "md";
};

export function Input({ className, inputSize = "md", ...props }: InputProps) {
  return (
    <input
      className={cn(
        "glass-input w-full rounded-lg px-3 text-ink",
        inputSize === "sm" ? "h-10 text-sm" : "h-11 text-sm",
        className
      )}
      {...props}
    />
  );
}
