export function Toast({
  message,
  tone = "error",
  onClose,
}: {
  message: string;
  tone?: "error" | "success";
  onClose: () => void;
}) {
  const toneClasses =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-emerald-200 bg-emerald-50 text-emerald-800";

  return (
    <div className="fixed bottom-4 right-4 z-[60] max-w-sm">
      <div
        className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${toneClasses}`}
      >
        <p>{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 text-current opacity-70 hover:opacity-100"
        >
          Close
        </button>
      </div>
    </div>
  );
}
