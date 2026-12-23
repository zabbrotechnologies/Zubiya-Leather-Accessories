export default function Loading() {
  return (
    <div className="min-h-[60vh] bg-white flex flex-col items-center justify-center gap-4">
      <div className="w-8 h-8 border-2 border-obsidian border-t-cognac rounded-full animate-spin" />
      <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-obsidian/55">
        Loading Fershu...
      </p>
    </div>
  );
}
