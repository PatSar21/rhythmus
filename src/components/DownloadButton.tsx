import { IconDownload } from "./icons";

/** Kompakter Aktionsknopf im Design-System-Stil (Koralle, wie `.edit`). */
export function DownloadButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="edit" onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <IconDownload className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
