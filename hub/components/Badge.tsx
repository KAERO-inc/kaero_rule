type Tone = "danger" | "warning" | "pending" | "success" | "neutral" | "primary" | "secondary";

/** 状態のバッジ：色と言葉を必ず一緒に出す（ルールブック 11-2） */
export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
