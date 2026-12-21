import "server-only";
import { isSupabaseMode } from "../env";
import { memoryRepository } from "./memory";
import { createSupabaseRepository } from "./supabase";
import type { Repository } from "./types";

/** 今の動かし方に合わせたデータの出入り口 */
export function getRepository(): Repository {
  return isSupabaseMode ? createSupabaseRepository() : memoryRepository();
}
