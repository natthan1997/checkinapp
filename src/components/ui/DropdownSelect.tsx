"use client";

import { useEffect, useMemo, useState } from "react";
import { DropdownItem, DropdownMenu } from "@/components/ui/DropdownMenu";

type Option = {
  value: string;
  label: string;
};

type DropdownSelectProps = {
  label: string;
  name?: string;
  value?: string;
  defaultValue: string;
  options: Option[];
  onChange?: (value: string) => void;
};

export function DropdownSelect({
  label,
  name,
  value,
  defaultValue,
  options,
  onChange,
}: DropdownSelectProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);

  useEffect(() => {
    if (typeof value === "string") setInternalValue(value);
  }, [value]);

  const currentLabel = useMemo(() => {
    return options.find((o) => o.value === internalValue)?.label ?? internalValue;
  }, [options, internalValue]);

  return (
    <div className="space-y-2">
      <div className="text-xs font-medium text-muted">{label}</div>
      {name ? <input type="hidden" name={name} value={internalValue} /> : null}
      <DropdownMenu
        label={`${currentLabel} ▾`}
        triggerClassName="h-11 w-full rounded-lg glass-input px-3 text-left text-sm font-medium text-ink"
      >
        {options.map((o) => (
          <DropdownItem
            key={o.value}
            onSelect={() => {
              setInternalValue(o.value);
              onChange?.(o.value);
            }}
          >
            {o.label}
          </DropdownItem>
        ))}
      </DropdownMenu>
    </div>
  );
}
