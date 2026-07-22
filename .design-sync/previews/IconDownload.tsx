import { IconDownload } from "rhythmus-app";

export function Default() {
  return (
    <div className="rounded-xl bg-surface p-4">
      <IconDownload className="h-3.5 w-3.5 text-ink-soft" />
    </div>
  );
}

export function Large() {
  return (
    <div className="rounded-xl bg-surface p-4">
      <IconDownload className="h-6 w-6 text-ink" />
    </div>
  );
}
