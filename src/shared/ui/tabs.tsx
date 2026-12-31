"use client";

import {
  Activity,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  use,
  useId,
  useMemo,
  useState,
} from "react";

interface TabsState {
  selected: string;
  select: (value: string) => void;
  /** Makes the ids of the tabs and panels unique in the page. */
  prefix: string;
}

const TabsContext = createContext<TabsState | undefined>(undefined);

function useTabs(): TabsState {
  const state = use(TabsContext);
  if (!state) throw new Error("Tab and TabPanel only work inside of Tabs.");
  return state;
}

/** Knows which tab is selected. Where the parts appear is up to whoever uses them. */
export function Tabs({ initial, children }: { initial: string; children: ReactNode }) {
  const [selected, select] = useState(initial);
  const prefix = useId();
  const state = useMemo(() => ({ selected, select, prefix }), [selected, prefix]);

  return <TabsContext value={state}>{children}</TabsContext>;
}

export function TabList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={moveFocus}
      className="flex gap-6 border-b border-line"
    >
      {children}
    </div>
  );
}

export function Tab({ value, children }: { value: string; children: ReactNode }) {
  const { selected, select, prefix } = useTabs();
  const isSelected = value === selected;

  return (
    <button
      type="button"
      role="tab"
      id={`${prefix}-tab-${value}`}
      aria-controls={`${prefix}-panel-${value}`}
      aria-selected={isSelected}
      // The key Tab stops once, at the selected tab. The arrow keys lead to the others.
      tabIndex={isSelected ? 0 : -1}
      onFocus={() => {
        select(value);
      }}
      onClick={() => {
        select(value);
      }}
      className="-mb-px cursor-pointer border-b-2 border-transparent py-3 text-muted aria-selected:border-accent aria-selected:text-ink"
    >
      {children}
    </button>
  );
}

export function TabPanel({ value, children }: { value: string; children: ReactNode }) {
  const { selected, prefix } = useTabs();

  return (
    // Hidden panels keep their state, such as a half-filled form, and their effects are paused.
    <Activity mode={value === selected ? "visible" : "hidden"}>
      <div
        role="tabpanel"
        id={`${prefix}-panel-${value}`}
        aria-labelledby={`${prefix}-tab-${value}`}
        className="py-6"
      >
        {children}
      </div>
    </Activity>
  );
}

const STEPS: Record<string, (index: number, count: number) => number> = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

function moveFocus(event: KeyboardEvent<HTMLElement>) {
  const step = STEPS[event.key];
  if (!step) return;

  const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")];
  const current = tabs.findIndex((tab) => tab === document.activeElement);
  // Otherwise, Home and End would also scroll the page.
  event.preventDefault();
  tabs[step(current, tabs.length)]?.focus();
}
