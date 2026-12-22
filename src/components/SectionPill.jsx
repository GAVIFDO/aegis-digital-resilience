export default function SectionPill({ label, className = '' }) {
  return (
    <div
      className={`aegis-glass-pill inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full ${className}`}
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
