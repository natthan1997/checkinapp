"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

type Align = "left" | "right";

type DropdownContextValue = {
  close: () => void;
};

const DropdownContext = createContext<DropdownContextValue | null>(null);

function useDropdownContext() {
  const ctx = useContext(DropdownContext);
  if (!ctx) throw new Error("DropdownItem must be used within DropdownMenu");
  return ctx;
}

type DropdownMenuProps = {
  label: string;
  align?: Align;
  rootClassName?: string;
  triggerClassName?: string;
  children: React.ReactNode;
};

export function DropdownMenu({
  label,
  align = "left",
  rootClassName,
  triggerClassName,
  children,
}: DropdownMenuProps) {
  const id = useId();
  const buttonId = useMemo(() => `${id}-button`, [id]);
  const menuId = useMemo(() => `${id}-menu`, [id]);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);

  const ctx = useMemo<DropdownContextValue>(
    () => ({
      close: () => setOpen(false),
    }),
    []
  );

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (!rootRef.current) return;
      if (rootRef.current.contains(target)) return;
      setOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    // Focus first focusable element (if any) for better keyboard UX.
    const first = menuRef.current?.querySelector<HTMLElement>(
      "button,[href],input,select,textarea,[tabindex]:not([tabindex='-1'])"
    );
    first?.focus();
  }, [open]);

  return (
    <div ref={rootRef} className={rootClassName ?? "relative flex-1"}>
      <button
        id={buttonId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className={
          triggerClassName ??
          "h-10 w-full rounded-lg glass-input px-3 text-sm font-medium text-ink"
        }
      >
        {label}
      </button>

      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        aria-labelledby={buttonId}
        className={[
          "absolute z-20 mt-2 min-w-[12rem] overflow-hidden rounded-lg bg-surface border border-border/60",
          align === "right" ? "right-0" : "left-0",
          open
            ? "opacity-100"
            : "pointer-events-none opacity-0",
          "transition-opacity duration-100",
        ].join(" ")}
      >
        <DropdownContext.Provider value={ctx}>
          <div className="p-1">{children}</div>
        </DropdownContext.Provider>
      </div>
    </div>
  );
}

type DropdownItemProps = {
  children: React.ReactNode;
  onSelect?: () => void;
};

export function DropdownItem({ children, onSelect }: DropdownItemProps) {
  const { close } = useDropdownContext();

  return (
    <button
      type="button"
      role="menuitem"
      onClick={() => {
        onSelect?.();
        close();
      }}
      className="flex w-full items-center rounded-md px-3 py-2 text-left text-sm text-ink hover:bg-surface-muted focus:bg-surface-muted focus:outline-none"
    >
      {children}
    </button>
  );
}
