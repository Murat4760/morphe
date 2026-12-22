import "./stamp.css";

export interface InkBatchStampProps {
  label: string;
  detail: string;
  className?: string;
}

export default function InkBatchStamp({ label, detail, className }: InkBatchStampProps) {
  return (
    <p className={`ink-batch-seal stamp-ink${className ? ` ${className}` : ""}`} role="status">
      <span className="ink-batch-seal-word">{label}</span>
      <span className="ink-batch-seal-detail">{detail}</span>
    </p>
  );
}
