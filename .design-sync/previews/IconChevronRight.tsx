import { IconChevronRight } from "rhythmus-app";

export function Default() {
  return (
    <div className="rounded-xl bg-surface p-4">
      <IconChevronRight className="h-4 w-4 text-ink-soft" />
    </div>
  );
}

export function Large() {
  return (
    <div className="rounded-xl bg-surface p-4">
      <IconChevronRight className="h-6 w-6 text-ink" />
    </div>
  );
}
