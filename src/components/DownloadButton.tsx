import { IconDownload } from "./icons";

export function DownloadButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-md border border-ink/10 bg-surface px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:text-ink"
    >
      <IconDownload className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
