export const inputClass =
  "h-[42px] w-full border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none [color-scheme:dark]";

export default function Field({ label, className = "", children }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}