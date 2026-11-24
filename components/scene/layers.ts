// Real components of each program, top of the drawing first. Names come from the repositories.
// Titles and explanations are localized in messages/*.json under scene.layers.<slug>.<id>.
// HealthyOne stays generic on purpose: concepts only, no internal names.

export interface SceneLayer {
  id: string;
  items: string[];
}

export const sceneLayers: Record<string, SceneLayer[]> = {
  "museup-os": [
    { id: "screens", items: ["modules/pos/*-screens.tsx", "ActionForm"] },
    {
      id: "action",
      items: ["runCommand()", "idempotencyOf()", "requireStaff()"],
    },
    {
      id: "kernel",
      items: [
        "kernel/command.ts",
        "can()",
        "capabilities",
        "approval-gate",
        "ForbiddenError",
      ],
    },
    {
      id: "domain",
      items: [
        "sales",
        "inventory",
        "catalog",
        "payroll",
        "delegation",
        "finance",
      ],
    },
    {
      id: "db",
      items: ["getDb()", "Drizzle", "packages/db", "schema/sales.ts"],
    },
    {
      id: "offline",
      items: [
        "posDb (Dexie)",
        "outbox.ts",
        "GET /pos/api/snapshot",
        "POST /pos/api/sync",
      ],
    },
    {
      id: "pay",
      items: ["/pos/api/payments/qris", "webhooks/midtrans", "qris.ts"],
    },
  ],
  "museup-v1": [
    { id: "route", items: ["src/app", "layout.tsx", "middleware.ts"] },
    {
      id: "module",
      items: [
        "Components",
        "Services/useFeatureData",
        "Data/State.ts",
        "DataView",
      ],
    },
    {
      id: "data",
      items: ["Supabase client (RLS)", "API route", "admin client", "Zustand"],
    },
    { id: "wa", items: ["whatsapp-service", "Realtime", "whatsapp-web.js"] },
    { id: "proto", items: ["Flutter", "Express", "Postgres"] },
  ],
  healthyone: [
    {
      id: "shell",
      items: ["Next.js shell", "registry", "shared singletons"],
    },
    {
      id: "remotes",
      items: [
        "front end 1",
        "front end 2",
        "front end 3",
        "front end 4",
        "Rsbuild remote",
      ],
    },
    { id: "flutter", items: ["login", "navigation", "iframe", "postMessage"] },
    { id: "api", items: ["REST", "token header"] },
  ],
  stokgent: [
    {
      id: "browser",
      items: [
        "ChatWindow",
        "runAgentTurnInner",
        "router-step",
        "agent-loop",
        "off-topic",
        "IndexedDB",
      ],
    },
    {
      id: "llm",
      items: ["webllm-engine", "WebGPU", "Saga", "Ballad", "Tanka"],
    },
    {
      id: "tools",
      items: ["/api/agent/tools/*", "requireStaffRow()", "createAdminClient"],
    },
    { id: "pin", items: ["PIN confirmation", "agent audit log"] },
    { id: "db", items: ["Supabase Postgres", "RLS", "audit log"] },
    {
      id: "admin",
      items: [
        "products",
        "locations",
        "staff",
        "pos-sales",
        "pos-shifts",
        "SWR",
      ],
    },
    { id: "cron", items: ["/api/cron/monitor", "06:00", "monitoring agent"] },
  ],
  notulax: [
    { id: "ui", items: ["Streamlit", "upload", "download .txt"] },
    { id: "api", items: ["FastAPI", "/transcribe_and_summarize/"] },
    { id: "audio", items: ["pydub", "mono 16 kHz", "29 s chunks"] },
    { id: "asr", items: ["Whisper large", "zero-shot"] },
    {
      id: "nlp",
      items: ["clean_transcription", "IndoNLGTokenizer", "IndoBART v2"],
    },
    { id: "host", items: ["Google Colab", "pyngrok"] },
  ],
};
