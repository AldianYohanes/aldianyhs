// Real components of each program, top of the drawing first. Names come from the repositories.
// Titles and explanations are localized in messages/*.json under scene.layers.<slug>.<id>.
// HealthyOne stays generic on purpose: concepts only, no internal names.

export interface SceneLayer {
  id: string;
  items: string[];
  /** The node of the architecture diagram this layer lights up while it is in view. */
  node?: string;
}

export const sceneLayers: Record<string, SceneLayer[]> = {
  "museup-os": [
    { id: "screens", node: "screens", items: ["modules/pos/*-screens.tsx", "ActionForm"] },
    {
      id: "action", node: "action",
      items: ["runCommand()", "idempotencyOf()", "requireStaff()"],
    },
    {
      id: "kernel", node: "kernel",
      items: [
        "kernel/command.ts",
        "can()",
        "capabilities",
        "approval-gate",
        "ForbiddenError",
      ],
    },
    {
      id: "domain", node: "domain",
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
      id: "db", node: "db",
      items: ["getDb()", "Drizzle", "packages/db", "schema/sales.ts"],
    },
    {
      id: "offline", node: "offline",
      items: [
        "posDb (Dexie)",
        "outbox.ts",
        "GET /pos/api/snapshot",
        "POST /pos/api/sync",
      ],
    },
    {
      id: "pay", node: "pay",
      items: ["/pos/api/payments/qris", "webhooks/midtrans", "qris.ts"],
    },
  ],
  "museup-v1": [
    { id: "route", node: "route", items: ["src/app", "layout.tsx", "middleware.ts"] },
    {
      id: "module", node: "comp",
      items: [
        "Components",
        "Services/useFeatureData",
        "Data/State.ts",
        "DataView",
      ],
    },
    {
      id: "data", node: "sbc",
      items: ["Supabase client (RLS)", "API route", "admin client", "Zustand"],
    },
    { id: "wa", node: "wa", items: ["whatsapp-service", "Realtime", "whatsapp-web.js"] },
    { id: "proto", items: ["Flutter", "Express", "Postgres"] },
  ],
  healthyone: [
    {
      id: "shell", node: "shell",
      items: ["Next.js shell", "registry", "shared singletons"],
    },
    {
      id: "remotes", node: "bu",
      items: [
        "front end 1",
        "front end 2",
        "front end 3",
        "front end 4",
        "Rsbuild remote",
      ],
    },
    { id: "flutter", node: "flutter", items: ["login", "navigation", "iframe", "postMessage"] },
    { id: "api", node: "api", items: ["REST", "token header"] },
  ],
  stokgent: [
    {
      id: "browser", node: "chat",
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
      id: "llm", node: "llm",
      items: ["webllm-engine", "WebGPU", "Saga", "Ballad", "Tanka"],
    },
    {
      id: "tools", node: "api",
      items: ["/api/agent/tools/*", "requireStaffRow()", "createAdminClient"],
    },
    { id: "pin", node: "pin", items: ["PIN confirmation", "agent audit log"] },
    { id: "db", node: "db", items: ["Supabase Postgres", "RLS", "audit log"] },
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
    { id: "cron", node: "cron", items: ["/api/cron/monitor", "06:00", "monitoring agent"] },
  ],
  notulax: [
    { id: "ui", node: "ui", items: ["Streamlit", "upload", "download .txt"] },
    { id: "api", node: "api", items: ["FastAPI", "/transcribe_and_summarize/"] },
    { id: "audio", node: "audio", items: ["pydub", "mono 16 kHz", "29 s chunks"] },
    { id: "asr", node: "asr", items: ["Whisper large", "zero-shot"] },
    {
      id: "nlp", node: "sum",
      items: ["clean_transcription", "IndoNLGTokenizer", "IndoBART v2"],
    },
    { id: "host", node: "colab", items: ["Google Colab", "pyngrok"] },
  ],
};
