// つなぐ各システムの一覧。URLは環境変数（APP_URL_○○）があればそれを使う。
import type { AppKey } from "./types";

export interface AppInfo {
  key: AppKey;
  name: string;
  description: string;
  owner: string; // 担当
  repo: string;
  group: "売買" | "賃貸管理" | "共通";
  defaultUrl: string; // 分かっている公開URL（なければ空）
  envUrl: string; // URLの環境変数名
  envSecret: string; // チケットの秘密の環境変数名
  receiverPath: string; // チケットの受け口（各システムに足す）
}

export const APPS: AppInfo[] = [
  {
    key: "kokyaku",
    name: "顧客・案件管理",
    description: "顧客、案件の段階、物件、内見、売上、日報",
    owner: "長田さん",
    repo: "KAERO-inc/osada-kokyaku",
    group: "売買",
    defaultUrl: "https://osada-kokyaku.vercel.app",
    envUrl: "APP_URL_KOKYAKU",
    envSecret: "HUB_SSO_SECRET_KOKYAKU",
    receiverPath: "/api/hub-login",
  },
  {
    key: "baikei",
    name: "売買契約書の作成",
    description: "売買契約書・覚書・取引台帳・物件別表の出力",
    owner: "長田さん",
    repo: "KAERO-inc/osada_baikeisakusei",
    group: "売買",
    defaultUrl: "",
    envUrl: "APP_URL_BAIKEI",
    envSecret: "HUB_SSO_SECRET_BAIKEI",
    receiverPath: "/api/hub-login",
  },
  {
    key: "shuueki",
    name: "収益不動産の投資判断",
    description: "利回り・キャッシュフロー・IRR・感度分析",
    owner: "長田さん",
    repo: "KAERO-inc/osada-shuueki",
    group: "売買",
    defaultUrl: "",
    envUrl: "APP_URL_SHUUEKI",
    envSecret: "HUB_SSO_SECRET_SHUUEKI",
    receiverPath: "/api/hub-login",
  },
  {
    key: "tsuikyaku",
    name: "査定反響の追客",
    description: "今日やる追客、追客履歴、メールのひな形",
    owner: "手代木さん",
    repo: "KAERO-inc/teshirogi-tsuikiyaku",
    group: "売買",
    defaultUrl: "https://teshirogi-tsuikiyaku.vercel.app",
    envUrl: "APP_URL_TSUIKYAKU",
    envSecret: "HUB_SSO_SECRET_TSUIKYAKU",
    receiverPath: "/api/hub-login",
  },
  {
    key: "zumen",
    name: "販売図面の作成",
    description: "区画図・間取り図・A4の販売図面",
    owner: "手代木さん",
    repo: "KAERO-inc/teshirogi-zumennsakusei",
    group: "売買",
    defaultUrl: "https://teshirogi-zumennsakusei.vercel.app",
    envUrl: "APP_URL_ZUMEN",
    envSecret: "HUB_SSO_SECRET_ZUMEN",
    receiverPath: "/api/hub-login",
  },
  {
    key: "nyukyosha",
    name: "入居者名簿",
    description: "入居者・物件、更新／解約、賃貸借契約書・覚書",
    owner: "宮川さん",
    repo: "KAERO-inc/miyagawa-nyukyosha",
    group: "賃貸管理",
    defaultUrl: "",
    envUrl: "APP_URL_NYUKYOSHA",
    envSecret: "HUB_SSO_SECRET_NYUKYOSHA",
    receiverPath: "/api/hub-login",
  },
  {
    key: "chinryo",
    name: "賃料の入金管理",
    description: "月ごとの入金一覧、消込、部屋ごとの履歴",
    owner: "ほずみさん",
    repo: "KAERO-inc/hozumi-chinryo",
    group: "賃貸管理",
    defaultUrl: "",
    envUrl: "APP_URL_CHINRYO",
    envSecret: "HUB_SSO_SECRET_CHINRYO",
    receiverPath: "/api/hub-login",
  },
];

export const APP_KEYS = APPS.map((a) => a.key);

export function findApp(key: string): AppInfo | undefined {
  return APPS.find((a) => a.key === key);
}

export function isAppKey(key: string): key is AppKey {
  return APPS.some((a) => a.key === key);
}

/** 公開URL（環境変数 → 初期値。なければ空） */
export function appUrl(app: AppInfo, env: Record<string, string | undefined> = process.env): string {
  const v = (env[app.envUrl] ?? "").trim() || app.defaultUrl;
  return v.replace(/\/+$/, "");
}

/** チケットの秘密（32文字未満は使わない） */
export function appSecret(app: AppInfo, env: Record<string, string | undefined> = process.env): string {
  const v = (env[app.envSecret] ?? "").trim();
  return v.length >= 32 ? v : "";
}

export function appName(key: string): string {
  return findApp(key)?.name ?? key;
}
