import { IconCalendar } from "rhythmus-app";

export function Default() {
  return (
    <div className="rounded-xl bg-surface p-4">
      <IconCalendar className="h-6 w-6 text-ink" />
    </div>
  );
}

export function ActiveNavState() {
  return (
    <div className="rounded-xl bg-bg p-4">
      <IconCalendar className="h-5 w-5 text-accent" />
    </div>
  );
}

export function InactiveNavState() {
  return (
    <div className="rounded-xl bg-bg p-4">
      <IconCalendar className="h-5 w-5 text-ink-soft" />
    </div>
  );
}
