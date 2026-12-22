export default function SectionPill({ label, className = '' }) {
  return (
    <div
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141416]/90 border border-[#232328] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ${className}`}
    >
      <span className="relative flex h-1.5 w-1.5 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF4D00] opacity-75" />
        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#FF4D00]" />
      </span>
      <span className="font-mono text-[10px] tracking-[0.22em] text-[#A2A2AC] uppercase whitespace-nowrap">
        {label}
      </span>
    </div>
  );
}
