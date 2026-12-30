import { MessageSquareText } from "lucide-react";

export default function EmptyState() {
  return (
    <div role="status" className="w-full border-y border-white/20 py-6 flex items-center gap-4 text-slate-200">
      <MessageSquareText aria-hidden className="shrink-0 text-[#ffc640]" />
      No community reviews have been published yet.
    </div>
  );
}
