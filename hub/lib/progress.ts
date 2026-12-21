// 進捗ボードの段階（種類ごと）。段階を増やすときはここだけ直す。
import type { ProgressKind } from "./types";

export const PROGRESS_KINDS: ProgressKind[] = ["売買", "賃貸", "管理", "その他"];

export const STAGES: Record<ProgressKind, string[]> = {
  売買: ["反響・相談", "査定・提案", "媒介契約", "販売・案内中", "申込・条件調整", "契約", "決済・引渡し"],
  賃貸: ["申込", "審査", "契約手続き", "入居"],
  管理: ["受付", "対応中", "オーナー確認", "完了待ち"],
  その他: ["受付", "対応中", "確認待ち"],
};

export function stagesOf(kind: ProgressKind): string[] {
  return STAGES[kind] ?? STAGES["その他"];
}

export function isValidStage(kind: ProgressKind, stage: string): boolean {
  return stagesOf(kind).includes(stage);
}

/** 期限の状態（今日と比べる） */
export function dueState(dueDate: string, today: string): "" | "期限切れ" | "今日まで" | "7日以内" {
  if (!dueDate) return "";
  if (dueDate < today) return "期限切れ";
  if (dueDate === today) return "今日まで";
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 7);
  const limit = d.toISOString().slice(0, 10);
  return dueDate <= limit ? "7日以内" : "";
}
