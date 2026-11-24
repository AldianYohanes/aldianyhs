// English content. Keep the structure identical to id.ts (tests/content.test.ts checks it).
// Sources: MuseUp OS vault notes and git log, Stokgent repo README (official run M3, 9 Oct 2026),
// NotulaX course report, HealthyOne internship report (concepts only).

import type { LocaleContent } from "./types";

export const en: LocaleContent = {
  locale: "en",
  projects: [
    {
      slug: "museup-os",
      name: "MuseUp OS",
      tagline: "Operations system for a multi-branch beverage business.",
      problem: "The first web app had messy product data and bugs in reports and payroll.",
      built: "A small ERP for several branches: offline sales, cash sessions, stock by lot, finance and staff.",
      stats: [
        {
          "value": "25",
          "label": "changes per sync batch"
        },
        {
          "value": "0",
          "label": "network needed to ring up a sale"
        },
        {
          "value": "1",
          "label": "ledger of every synced change"
        }
      ],
      summary:
        "An internal system for Alleyway Muse that brings point of sale, stock, finance and customers into one place. It is built offline-first so a shift keeps running when the connection drops.",
      role: "Design and full-stack development",
      status: "In development, not yet in daily use. A pilot is planned for around April 2027, which is an estimate and not a result.",
      highlights: [
        "A sale that already happened is never rejected, only flagged.",
        "Offline-first POS with idempotent sync and versioned menu catalogs.",
        "No hard deletes: every void and correction leaves an audit trail.",
      ],
      story: [
        {
          title: "Why it exists",
          paragraphs: [
            "Alleyway Muse began as a student-run stand at Universitas Tarumanagara and grew into booths, roaming sales and delivery. Its first web app, started in March 2026, did the job but carried messy product data and bugs in reports and payroll.",
            "MuseUp OS replaces it with a small ERP for several branches: offline point of sale, cash sessions, stock by lot with cost of goods, finance, staff and members.",
          ],
        },
        {
          title: "Decisions that shaped it",
          points: [
            "A sale that already happened is never rejected. Odd data, such as a price mismatch, a stale menu or a clock more than 10 minutes off, is accepted and flagged for review.",
            "The POS is a PWA with a local database. Sync sends idempotent mutations, so retrying after a dropped connection is safe.",
            "Menus are versioned. Each order stores the catalog version and the server recalculates the price.",
            "Logic lives in one TypeScript core over Postgres with row-level security. The client never writes to the database directly.",
            "No hard deletes. Voids, archives and corrections need a reason and are audited, and sensitive roles need multi-factor authentication.",
            "Dynamic QRIS goes through Midtrans, starting in sandbox, with a cash or static QRIS fallback when offline.",
          ],
        },
        {
          title: "How it got built",
          paragraphs: [
            "The first commit landed on 24 September 2026. By 1 October the foundation phase was done: a Bun monorepo, CI, a schema with an append-only ledger, audit triggers, approval gates and Indonesian and English text.",
            "On 5 and 6 October the POS followed: shell, sync, sessions, cash checkout, payments, refunds, recipe cards with a barista queue, and members.",
          ],
        },
        {
          title: "Where it stands",
          paragraphs: [
            "The foundation runs in production, with owner login through Google and a one-time code. Midtrans is planned to start in sandbox, and there are no users yet.",
            "This text reflects the state in October 2026. The project is still moving, so treat it as a snapshot.",
          ],
        },
      ],
      lessons: [
        "Database access through the Postgres role skips row-level security, so authorization has to live in the TypeScript layer too.",
        "A wrong Supabase site URL sent logins to localhost, and a Vercel build ran the wrong command until I added a config file. Small settings cost real hours.",
      ],
      flow: {
        "caption": "Flow of a sale from the POS to the ledger",
        "nodes": [
          {
            "id": "sale",
            "label": "Sale on the POS",
            "detail": "A cashier completes a sale in the POS screens. No network is needed for this step."
          },
          {
            "id": "outbox",
            "label": "Outbox (IndexedDB)",
            "detail": "The sale is queued on the device with a sequence number, a random id and the client time."
          },
          {
            "id": "flush",
            "label": "flushOutbox()",
            "detail": "Sends the outbox in batches of at most 25, in order of sequence number."
          },
          {
            "id": "route",
            "label": "POST /pos/api/sync",
            "detail": "The server route that receives a batch from one device."
          },
          {
            "id": "ingest",
            "label": "ingestMutations()",
            "detail": "Applies each mutation in its own transaction in packages/core. A mutation it has already seen is recognised as a duplicate.",
            "primary": true
          },
          {
            "id": "ledger",
            "label": "processed_mutations",
            "detail": "Records each mutation as applied or flagged. The ledger is append-only."
          },
          {
            "id": "flags",
            "label": "sync_flags",
            "detail": "A flagged mutation (for example a clock that is off) is still accepted, and a flag row is added for review."
          }
        ],
        "edges": [
          {
            "from": "sale",
            "to": "outbox",
            "step": 1
          },
          {
            "from": "outbox",
            "to": "flush",
            "step": 2
          },
          {
            "from": "flush",
            "to": "route",
            "step": 3,
            "label": "max 25"
          },
          {
            "from": "route",
            "to": "ingest",
            "step": 4
          },
          {
            "from": "ingest",
            "to": "ledger",
            "step": 5
          },
          {
            "from": "ingest",
            "to": "flags",
            "step": 6,
            "optional": true
          }
        ]
      },
      architecture: {
        "caption": "Architecture of MuseUp OS",
        "nodes": [
          {
            "id": "screens",
            "label": "POS screens",
            "detail": "React screens for sales, payment, queue, debts and cash sessions in apps/web/src/modules/pos. Forms submit through ActionForm."
          },
          {
            "id": "action",
            "label": "runCommand()",
            "detail": "Every write goes through one server function in server/command-action.ts. It reads the form and derives an idempotency key."
          },
          {
            "id": "auth",
            "label": "requireStaff()",
            "detail": "Checks that a staff member is signed in and loads who they are before any command runs."
          },
          {
            "id": "kernel",
            "label": "Kernel and can()",
            "detail": "The command kernel in packages/core: actor, capabilities, approval gate and typed errors. can() is the most connected function in the code base.",
            "primary": true
          },
          {
            "id": "domain",
            "label": "Domain commands",
            "detail": "Sales, inventory, catalog, payroll, delegation, finance and more, each written as commands in packages/core."
          },
          {
            "id": "db",
            "label": "getDb() and Drizzle",
            "detail": "Commands reach Postgres through getDb(). Schemas live in packages/db, for example schema/sales.ts."
          },
          {
            "id": "offline",
            "label": "posDb and outbox",
            "detail": "On the device, Dexie (posDb) holds the catalog snapshot and an outbox of pending mutations."
          },
          {
            "id": "sync",
            "label": "Snapshot and sync",
            "detail": "GET /pos/api/snapshot refreshes the catalog. POST /pos/api/sync receives the outbox and ingests the mutations."
          },
          {
            "id": "pay",
            "label": "QRIS and Midtrans",
            "detail": "A QRIS route creates the charge. A Midtrans webhook on the public site confirms the payment."
          }
        ],
        "edges": [
          {
            "from": "screens",
            "to": "action"
          },
          {
            "from": "action",
            "to": "auth"
          },
          {
            "from": "auth",
            "to": "kernel"
          },
          {
            "from": "kernel",
            "to": "domain"
          },
          {
            "from": "domain",
            "to": "db"
          },
          {
            "from": "screens",
            "to": "offline",
            "label": "offline"
          },
          {
            "from": "offline",
            "to": "sync"
          },
          {
            "from": "sync",
            "to": "domain",
            "label": "ingest"
          },
          {
            "from": "domain",
            "to": "pay",
            "optional": true
          }
        ]
      },
      shotAlts: ["The MuseUp OS back-office catalog: twelve drinks in two categories, each active with two sizes."],
      brandAlts: ["A hand holding an Alleyway Muse cup of cream-colored drink", "Poster announcing the Alleyway Muse booth at Campus Connect, September 2026"],
    },
    {
      slug: "museup-v1",
      name: "MuseUp v1",
      tagline: "Membership, orders and crew management for Alleyway Muse.",
      problem: "Alleyway Muse needed one place for orders, stock, payroll and KPIs.",
      built: "A Next.js web app for all of that, plus an early Flutter app for membership.",
      stats: [
        {
          "value": "3",
          "label": "order states: pending, confirmed, completed"
        },
        {
          "value": "2",
          "label": "ways to order: public or staff"
        },
        {
          "value": "1",
          "label": "payment modal for both"
        }
      ],
      summary:
        "The first system behind Alleyway Muse: a Next.js web app for orders, inventory, payroll and KPIs, plus an early Flutter app for membership. MuseUp OS grew out of it.",
      role: "Full-stack development",
      status: "Earlier version, succeeded by MuseUp OS.",
      highlights: [
        "Public ordering without login, then a queue with recipe cards.",
        "Cost of goods per ingredient and per product.",
        "Attendance, shifts and automatic payroll, event crew included.",
      ],
      story: [
        {
          title: "What it did",
          points: [
            "Customers could order without logging in. Orders arrived as pending and moved through a staff queue with vouchers and a recipe modal.",
            "Inventory tracked ingredients and expenses, with cost of goods for each ingredient and product.",
            "Crew checked in and out of shifts, and payroll was calculated automatically, including for event crew.",
            "Managers had KPIs and a dashboard, there was a recruitment form, and a small service sent WhatsApp messages.",
            "A Flutter app covered membership with Bronze, Silver and Gold tiers and QR check-in, but it was dropped and the web app carried on.",
          ],
        },
        {
          title: "How it got built",
          paragraphs: [
            "The Flutter app's four commits are from 3 February 2026. The web app's history runs from 13 March to 10 August 2026, 205 commits, busiest in March, April and May.",
          ],
        },
        {
          title: "Why it was replaced",
          paragraphs: [
            "Real use exposed dirty product data and bugs in reports and payroll. Rather than patch it, I planned MuseUp OS as its replacement and carried the old data over with a migration that is safe to run again.",
          ],
        },
      ],
      lessons: ["Moving fast with a real business as the user is the best requirements document, and also how bad data sneaks in."],
      flow: {
        "caption": "How an order is created in MuseUp v1",
        "nodes": [
          {
            "id": "cart",
            "label": "Menu and cart",
            "detail": "Items are picked on the menu and held in a Zustand cart store."
          },
          {
            "id": "modal",
            "label": "Payment modal",
            "detail": "One payment modal serves both public customers and logged-in staff. It checks which of the two is ordering.",
            "primary": true
          },
          {
            "id": "pending",
            "label": "POST /api/orders/pending",
            "detail": "A public endpoint with no login. It creates the order with status pending."
          },
          {
            "id": "confirmed",
            "label": "POST /api/orders/confirmed",
            "detail": "Used by logged-in staff. It creates the order with status confirmed."
          },
          {
            "id": "split",
            "label": "Split bill",
            "detail": "A bill shared between payers: one order is created for each payer."
          },
          {
            "id": "complete",
            "label": "POST /api/orders/complete",
            "detail": "Creates the order with status completed. Called from the split-bill page."
          }
        ],
        "edges": [
          {
            "from": "cart",
            "to": "modal"
          },
          {
            "from": "modal",
            "to": "pending",
            "label": "public"
          },
          {
            "from": "modal",
            "to": "confirmed",
            "label": "staff"
          },
          {
            "from": "cart",
            "to": "split",
            "optional": true
          },
          {
            "from": "split",
            "to": "complete"
          }
        ]
      },
      architecture: {
        "caption": "Architecture of MuseUp v1",
        "nodes": [
          {
            "id": "route",
            "label": "App route",
            "detail": "Routes in src/app stay thin. A page only wraps a module component in Suspense, and layouts and middleware.ts restrict access by role."
          },
          {
            "id": "comp",
            "label": "Module component",
            "detail": "The view, in src/modules/<feature>/Components, built with Mantine and the DataView table wrapper."
          },
          {
            "id": "hook",
            "label": "Service hook",
            "detail": "The controller: a useFeatureData hook that fetches, keeps state and maps rows to UI types. Zustand holds global state.",
            "primary": true
          },
          {
            "id": "model",
            "label": "Data and state",
            "detail": "The model: Data/State.ts with the types and the mapping from database rows to what the screen needs."
          },
          {
            "id": "sbc",
            "label": "Supabase client",
            "detail": "Read and write directly from the browser, protected by row-level security."
          },
          {
            "id": "api",
            "label": "API route",
            "detail": "Used when a request needs validation or admin access, for example generating payroll."
          },
          {
            "id": "admin",
            "label": "Admin client",
            "detail": "The service-role Supabase client, only inside API routes."
          },
          {
            "id": "pg",
            "label": "Supabase Postgres",
            "detail": "Orders, recipes, attendance, payroll and KPI tables."
          },
          {
            "id": "wa",
            "label": "WhatsApp service",
            "detail": "A separate Node service. It listens to new orders through Supabase Realtime and posts them to a WhatsApp chat."
          }
        ],
        "edges": [
          {
            "from": "route",
            "to": "comp"
          },
          {
            "from": "comp",
            "to": "hook"
          },
          {
            "from": "hook",
            "to": "model"
          },
          {
            "from": "hook",
            "to": "sbc"
          },
          {
            "from": "hook",
            "to": "api"
          },
          {
            "from": "api",
            "to": "admin"
          },
          {
            "from": "sbc",
            "to": "pg"
          },
          {
            "from": "admin",
            "to": "pg"
          },
          {
            "from": "pg",
            "to": "wa",
            "optional": true,
            "label": "realtime"
          }
        ]
      },
      shotAlts: ["The MuseUp v1 manager dashboard: today's figures, top products and a table of recent orders with customer names and amounts blurred."],
      brandAlts: ["Iced coffee with coffee beans scattered around the cup", "Alleyway Muse 50% off voucher with line illustrations"],
    },
    {
      slug: "healthyone",
      name: "HealthyOne",
      tagline: "Clinic information system and e-pharmacy, from my internship.",
      problem: "One clinic product was split across several front-end repositories.",
      built: "A pilot where a single shell app loads pages from the other repositories at runtime.",
      stats: [
        {
          "value": "Multi‑repo",
          "label": "each front end in its own repository"
        },
        {
          "value": "1 shell",
          "label": "loads every page at runtime"
        },
        {
          "value": "Module Federation",
          "label": "the way pages are shared"
        }
      ],
      summary:
        "A healthcare product at Pharos Group, split across several front-end repositories. I worked on its Flutter and React front ends, and on a pilot where one shell app loads pages from the other repositories at runtime with Module Federation. Source code is private, so this page covers the concepts only.",
      role: "Full-stack developer intern",
      status: "Internship project. Private.",
      highlights: [
        "One shell app loads pages from separate front-end repositories at runtime (Module Federation).",
        "The first remote is verified in the browser; three more repositories are planned.",
        "33 widget fix and improvement tasks, 16 new React modules.",
      ],
      story: [
        {
          title: "The idea behind it",
          paragraphs: [
            "HealthyOne is split across several front-end repositories. In the pilot, a shell app owns the providers and routing and loads a page from another repository at runtime, so each repository can keep its own build and still appear inside one app. The Flutter app embeds these web pages and also renders some screens from JSON that the backend sends.",
          ],
        },
        {
          title: "My part",
          points: [
            "In January 2026 I learned the pattern by building basic widgets such as tab views, text and text fields.",
            "I moved Flutter widgets to a newer Flutter version and an MVC structure.",
            "Across the internship the report counts 33 widget fix and improvement tasks, 16 new React modules and screens, and 6 tasks aligning the front end with backend APIs.",
            "From mid-April I moved from Flutter to React, Next.js and a FastAPI backend. The inventory dashboard needed a new endpoint, and it is the piece I would point to first.",
          ],
        },
        {
          title: "How we worked",
          paragraphs: ["Tasks lived in OpenProject, code went through merge requests on GitLab, and front end, back end, QA and product sat in the same room."],
        },
      ],
      lessons: ["My mentor named code care, performance and debugging efficiency as the areas to grow in."],
      flow: {
        "caption": "How a page from another repository reaches the user",
        "nodes": [
          {
            "id": "path",
            "label": "Browser path",
            "detail": "The user opens a path in the shell."
          },
          {
            "id": "route",
            "label": "Catch-all route",
            "detail": "The shell has no page for it, so the catch-all route takes the path."
          },
          {
            "id": "reg",
            "label": "Registry",
            "detail": "Maps the path to a remote module and its URL."
          },
          {
            "id": "load",
            "label": "Runtime loader",
            "detail": "Fetches the remote bundle in the browser. Loading on the server failed, so remotes load only in the browser.",
            "primary": true
          },
          {
            "id": "remote",
            "label": "Remote bundle",
            "detail": "The built page from the other repository, with React, Mantine and react-query shared as singletons."
          },
          {
            "id": "render",
            "label": "Rendered in the shell",
            "detail": "The page runs inside the shell's providers. If the remote is down, the shell stays up and shows a clear error."
          }
        ],
        "edges": [
          {
            "from": "path",
            "to": "route",
            "step": 1
          },
          {
            "from": "route",
            "to": "reg",
            "step": 2
          },
          {
            "from": "reg",
            "to": "load",
            "step": 3
          },
          {
            "from": "load",
            "to": "remote",
            "step": 4
          },
          {
            "from": "remote",
            "to": "render",
            "step": 5
          }
        ]
      },
      architecture: {
        "caption": "Architecture of the HealthyOne front ends",
        "nodes": [
          {
            "id": "flutter",
            "label": "Flutter app",
            "detail": "Handles login and navigation. It embeds web pages in an iframe and syncs titles and history with postMessage."
          },
          {
            "id": "shell",
            "label": "Shell app",
            "detail": "A Next.js app that owns the providers, routing and a catch-all route. A registry maps a path to a remote module and a runtime loader fetches it.",
            "primary": true
          },
          {
            "id": "bu",
            "label": "Front end 1",
            "detail": "Its own repository, built separately with Rsbuild. The first remote, verified in the browser: a real page from it renders inside the shell."
          },
          {
            "id": "stock",
            "label": "Front end 2",
            "detail": "A separate repository. Planned as a remote, not federated yet."
          },
          {
            "id": "b2b",
            "label": "Front end 3",
            "detail": "A separate repository. Planned as a remote, not federated yet."
          },
          {
            "id": "pos",
            "label": "Front end 4",
            "detail": "A separate repository. Planned as a remote, not federated yet."
          },
          {
            "id": "api",
            "label": "Core backend",
            "detail": "REST with a token header. The shell reads the token and the remotes call the API with it."
          }
        ],
        "edges": [
          {
            "from": "flutter",
            "to": "shell",
            "label": "iframe"
          },
          {
            "from": "shell",
            "to": "bu",
            "label": "Module Federation"
          },
          {
            "from": "shell",
            "to": "stock",
            "optional": true
          },
          {
            "from": "shell",
            "to": "b2b",
            "optional": true
          },
          {
            "from": "shell",
            "to": "pos",
            "optional": true
          },
          {
            "from": "bu",
            "to": "api"
          },
          {
            "from": "shell",
            "to": "api"
          }
        ]
      },
      shotAlts: [],
      brandAlts: [],
    },
    {
      slug: "stokgent",
      name: "Stokgent",
      tagline: "Multi-agent assistant for spare-parts management that runs in the browser.",
      problem: "Running a spare-parts shop's stock safely through a chat.",
      built: "A router hands each request to a specialist agent, the model runs in the browser, and every stock change needs a PIN.",
      stats: [
        {
          "value": "2",
          "label": "stages: propose, then confirm with a PIN"
        },
        {
          "value": "1",
          "label": "atomic database call writes the stock"
        },
        {
          "value": "0",
          "label": "stock writes by an agent alone"
        }
      ],
      summary:
        "My undergraduate thesis, built around the spare-parts shop of Prima Motor Volvo. A router hands each request to a specialist agent, and the language model runs locally in the browser through WebGPU.",
      role: "Thesis research and development",
      status: "Final defense held on 20 November 2026. Revisions are in progress.",
      highlights: [
        "Router, query, transaction and monitoring agents.",
        "The model reads language; the server validates and executes.",
        "Stock changes need a staff PIN, whatever the model says.",
      ],
      story: [
        {
          title: "The problem",
          paragraphs: [
            "The shop records stock by hand in notebooks and slips. Moving parts between warehouse and shop is inconsistent, stock gaps have been found, the shop's internet is unstable, and one component fits several car models.",
          ],
        },
        {
          title: "How it is built",
          points: [
            "Three layers: a PWA, agents running on the device with WebLLM, and Supabase for data.",
            "Four agents. A router sorts each message into a query, a transaction or off-topic. The query agent only reads. The transaction agent only proposes stock changes. The monitoring agent is not an LLM at all, just a scheduled reorder-point check.",
            "The model only interprets language. Validation, authorization and execution are deterministic and live on the server, with row-level security as a second defense.",
            "Three model tiers step down automatically when the GPU cannot hold the default model.",
            "Offline, the app can read from a cache but deliberately cannot queue writes.",
          ],
        },
        {
          title: "How it got built",
          paragraphs: [
            "The first commit was on 14 July 2026. Cross-repository analysis came on 25 September, role-based access and an evaluation harness in late September, and the official evaluation run on 9 October. The interface moved to shadcn on 2 October.",
          ],
        },
        {
          title: "What the official run shows",
          paragraphs: [
            "I ran 50 scenarios in both modes with Qwen2.5-3B on a Snapdragon laptop, and compared the 44 functional scenarios that finished in both. Routing macro F1 was 0.979 for both. Task success was 40 of 44 for multi-agent and 39 of 44 for a single agent, which is statistically indistinguishable (McNemar, p = 1.000). System safety checks passed 6 of 6 in both modes.",
            "Multi-agent was faster: median latency 98 seconds against 152 seconds (Wilcoxon, p below 0.001). The sample is small, so a high p-value does not prove the two modes are equal. Latency is still the weak point of running a model in the browser.",
          ],
        },
      ],
      lessons: [
        "WebLLM only allows a tools parameter for a few models, so the others needed a prompt protocol of my own.",
        "Windows kept resetting the GPU driver on some laptops. On-device AI also means debugging hardware you do not control.",
        "One run scored zero because of a bug in my business ID, not the model, so a failing run is not always the model's fault.",
      ],
      flow: {
        "caption": "How a stock change from chat is proposed, confirmed and written",
        "nodes": [
          {
            "id": "msg",
            "label": "Staff message",
            "detail": "For example: ten filters came in to the warehouse."
          },
          {
            "id": "router",
            "label": "Router",
            "detail": "Picks the transaction agent for a message that changes stock."
          },
          {
            "id": "ta",
            "label": "Transaction agent",
            "detail": "Works out the change and proposes it. It cannot write stock."
          },
          {
            "id": "stage1",
            "label": "update-stock",
            "detail": "Stage one. The route checks the staff member, logs the intent in agent_audit_log as pending and does not change stock."
          },
          {
            "id": "pin",
            "label": "PinConfirmDialog",
            "detail": "The chat shows the proposal and asks the staff member for their PIN.",
            "primary": true
          },
          {
            "id": "confirm",
            "label": "update-stock/confirm",
            "detail": "Stage two. It rechecks the PIN (reconfirmPin), then runs one atomic database call."
          },
          {
            "id": "db",
            "label": "Supabase",
            "detail": "The atomic call writes the stock transaction and updates the stock."
          },
          {
            "id": "reject",
            "label": "reject",
            "detail": "Cancelling the dialog calls this route, which closes the pending proposal. Calling it twice is safe."
          }
        ],
        "edges": [
          {
            "from": "msg",
            "to": "router",
            "step": 1
          },
          {
            "from": "router",
            "to": "ta",
            "step": 2,
            "label": "transaction"
          },
          {
            "from": "ta",
            "to": "stage1",
            "step": 3
          },
          {
            "from": "stage1",
            "to": "pin",
            "step": 4
          },
          {
            "from": "pin",
            "to": "confirm",
            "step": 5,
            "label": "PIN"
          },
          {
            "from": "confirm",
            "to": "db",
            "step": 6
          },
          {
            "from": "pin",
            "to": "reject",
            "optional": true,
            "label": "cancel"
          }
        ]
      },
      architecture: {
        "caption": "Architecture of Stokgent",
        "nodes": [
          {
            "id": "chat",
            "label": "ChatWindow",
            "detail": "The chat UI. It also shows a process trace for each answer."
          },
          {
            "id": "turn",
            "label": "runAgentTurnInner",
            "detail": "Runs one turn in the browser: route, call tools, build the answer. Numbers shown to the user come from database results, not from the model.",
            "primary": true
          },
          {
            "id": "router",
            "label": "Router",
            "detail": "Picks the query agent, the transaction agent, or an off-topic refusal (router-step)."
          },
          {
            "id": "off",
            "label": "Refusal",
            "detail": "Off-topic messages are refused by code (off-topic) and never reach the database."
          },
          {
            "id": "qa",
            "label": "Query agent",
            "detail": "Stock checks and sales trends. Read tools only."
          },
          {
            "id": "ta",
            "label": "Transaction agent",
            "detail": "Goods in, out and transfer. It only proposes a change."
          },
          {
            "id": "llm",
            "label": "WebLLM",
            "detail": "Qwen on the local GPU through WebGPU, in three tiers (Saga, Ballad, Tanka)."
          },
          {
            "id": "cache",
            "label": "IndexedDB",
            "detail": "Offline cache. Pending chat messages are queued and replayed when the connection returns."
          },
          {
            "id": "pin",
            "label": "Staff PIN",
            "detail": "Every stock change from chat needs the staff member's PIN before it is written."
          },
          {
            "id": "api",
            "label": "Route handlers",
            "detail": "Next.js routes under /api/agent/tools. They check the staff member (requireStaffRow) and use the admin client."
          },
          {
            "id": "db",
            "label": "Supabase Postgres",
            "detail": "Row-level security per business, plus an audit log of agent actions."
          },
          {
            "id": "cron",
            "label": "Daily monitor",
            "detail": "Vercel Cron at 06:00. The monitoring agent is read-only: it writes suggestions and notifications, never stock."
          }
        ],
        "edges": [
          {
            "from": "chat",
            "to": "turn"
          },
          {
            "from": "turn",
            "to": "router"
          },
          {
            "from": "router",
            "to": "qa",
            "label": "query"
          },
          {
            "from": "router",
            "to": "ta",
            "label": "transaction"
          },
          {
            "from": "router",
            "to": "off",
            "label": "off-topic"
          },
          {
            "from": "turn",
            "to": "llm",
            "optional": true,
            "label": "WebGPU"
          },
          {
            "from": "turn",
            "to": "cache",
            "optional": true
          },
          {
            "from": "qa",
            "to": "api",
            "label": "read"
          },
          {
            "from": "ta",
            "to": "pin",
            "label": "proposal"
          },
          {
            "from": "pin",
            "to": "api",
            "label": "confirmed"
          },
          {
            "from": "api",
            "to": "db"
          },
          {
            "from": "cron",
            "to": "db",
            "optional": true
          }
        ]
      },
      shotAlts: ["PIN confirmation dialog asking to confirm receiving 10 units of an oil filter into the warehouse, shown before any stock change", "Admin dashboard with today's revenue, a revenue trend chart and a menu of stock, suppliers and agent action history (synthetic seed data)"],
      brandAlts: [],
    },
    {
      slug: "notulax",
      name: "NotulaX",
      tagline: "Turns meeting audio into structured notes in Indonesian.",
      problem: "A meeting recording has to become notes.",
      built: "Upload a recording and get the transcript and a summary of the key points.",
      stats: [
        {
          "value": "29 s",
          "label": "audio chunks"
        },
        {
          "value": "16 kHz",
          "label": "mono audio for Whisper"
        },
        {
          "value": "40-150",
          "label": "tokens in the summary"
        }
      ],
      summary:
        "A natural language processing course project. You upload a meeting recording, it transcribes the speech, then summarizes the key discussion points.",
      role: "Design and development",
      status: "Course project, finished June 2025. No formal accuracy evaluation.",
      highlights: [
        "Whisper for Indonesian speech to text.",
        "IndoBART for summaries of key points.",
        "Streamlit front end on a FastAPI back end.",
      ],
      story: [
        {
          title: "The problem",
          paragraphs: [
            "Writing meeting minutes by hand is slow, and Indonesian speech is hard for off-the-shelf tools: accents, informal words and code-mixing between Indonesian and English.",
          ],
        },
        {
          title: "How it works",
          points: [
            "A Streamlit page uploads the audio to a FastAPI endpoint that transcribes and summarizes in one call.",
            "Audio becomes mono at 16 kHz and is cut into 29-second chunks for Whisper large, used zero-shot.",
            "A regex pass cleans the transcript, then IndoBART v2 with a 132 million parameter model writes the summary, using beam search and a length range of 40 to 150 tokens.",
            "It ran on Google Colab through a tunnel, and results can be downloaded as a text file.",
          ],
        },
        {
          title: "What it did not do",
          paragraphs: [
            "I only checked quality by reading outputs, so there are no WER or ROUGE scores to quote. Known limits: heavy memory use, weak cleanup of filler words, a fixed summary length, no speaker labels and no real-time mode.",
          ],
        },
      ],
      lessons: ["Next steps I wrote down: lazy-load the models, try a smaller or quantized Whisper, fine-tune IndoBART, and let users edit the result."],
      flow: {
        caption: "Steps from meeting audio to a summary",
        nodes: [
          { id: "up", label: "Upload audio", detail: "Through a Streamlit page." },
          { id: "conv", label: "Mono 16 kHz, 29 s chunks", detail: "Audio is converted and cut into 29-second chunks for Whisper." },
          { id: "asr", label: "Whisper large", primary: true, detail: "Speech to text, used zero-shot on Indonesian audio." },
          { id: "clean", label: "Regex cleanup", detail: "A regex pass cleans the transcript. Filler words are still handled weakly." },
          { id: "sum", label: "IndoBART summary", primary: true, detail: "IndoBART v2 writes the summary with beam search, 40 to 150 tokens." },
          { id: "out", label: "Text file", detail: "Results can be downloaded as a text file." },
        ],
        edges: [
          { from: "up", to: "conv", step: 1 },
          { from: "conv", to: "asr", step: 2 },
          { from: "asr", to: "clean", step: 3 },
          { from: "clean", to: "sum", step: 4 },
          { from: "sum", to: "out", step: 5 },
        ],
      },
      architecture: {
        "caption": "Architecture of NotulaX",
        "nodes": [
          {
            "id": "ui",
            "label": "Streamlit page",
            "detail": "Uploads the audio and shows the transcript and summary with a download button."
          },
          {
            "id": "api",
            "label": "FastAPI endpoint",
            "detail": "One endpoint, transcribe and summarize. It checks the file extension and runs the whole pipeline.",
            "primary": true
          },
          {
            "id": "audio",
            "label": "Audio prep",
            "detail": "pydub converts to mono at 16 kHz and cuts 29 second chunks."
          },
          {
            "id": "asr",
            "label": "Whisper large",
            "detail": "Transcribes each chunk, used zero-shot on Indonesian."
          },
          {
            "id": "sum",
            "label": "IndoBART v2",
            "detail": "A regex pass removes repeated words, then the model writes the summary: 40 to 150 tokens, 4 beams."
          },
          {
            "id": "colab",
            "label": "Colab and ngrok",
            "detail": "Where it ran, exposed to the page through a tunnel."
          }
        ],
        "edges": [
          {
            "from": "ui",
            "to": "api"
          },
          {
            "from": "api",
            "to": "audio"
          },
          {
            "from": "audio",
            "to": "asr"
          },
          {
            "from": "asr",
            "to": "sum"
          },
          {
            "from": "colab",
            "to": "api",
            "optional": true,
            "label": "tunnel"
          }
        ]
      },
      shotAlts: [],
      brandAlts: [],
    },
  ],
  experience: [
    {
      id: "pharos",
      role: "Full-Stack Developer Intern",
      org: "PT Inti Utama Solusindo (Pharos Group)",
      period: "Jan 2026 - Jan 2027",
      points: [
        "Started in January 2026 on the Flutter front end of HealthyOne, a clinic information system with e-pharmacy, and moved to React, Next.js and a FastAPI backend from mid-April.",
        "Built server-driven UI widgets, where the layout of each screen arrives as JSON from the backend, and moved Flutter widgets to a newer Flutter version.",
        "Across the internship: 33 widget fix and improvement tasks, 16 new React modules and screens, and 6 tasks aligning the front end with backend APIs. The inventory dashboard, which needed a new endpoint, is the piece I would point to.",
        "Worked in OpenProject and GitLab with merge-request review.",
        "Internship evaluation score: 97.41 / 100.",
      ],
    },
    {
      id: "alleyway",
      role: "Founder and Business Owner",
      org: "Alleyway Muse",
      period: "Feb 2024 - present",
      points: [
        "Founded on 26 February 2024 and began selling drinks to students at Universitas Tarumanagara.",
        "Took the stand to events: the first booth at I/O Festival in June 2024, then Creative Boulevard in September 2025, I/O Festival 2025 and 2026, and iNews Campus Connect on 29 and 30 September 2026.",
        "Recruits and manages a crew of student sellers, and runs campaigns such as exam-week promos and an anniversary spin wheel.",
        "Handles product development, sourcing, inventory and finances, and designs the brand, photos and posters.",
        "Built the software behind it, from the first web app to MuseUp OS. A community-service study of its TikTok promotion by Untar communications researchers appeared in the journal Serina Abdimas in August 2026.",
      ],
    },
    {
      id: "ibik",
      role: "Assistant, Business and Cooperation Incubator",
      org: "IBiK, Faculty of IT, Universitas Tarumanagara",
      period: "Jan 2025 - Jan 2026",
      points: [
        "Produced posters, videos and promotional content, and ran the unit's social media.",
        "Supported workshops, seminars and mentoring for student startups, and kept program records and reports.",
      ],
    },
    {
      id: "committees",
      role: "Project leader and committee roles",
      org: "DPM FTI, KMK Adhyatmaka, TEC",
      period: "2023 - 2025",
      points: [
        "Led Legislative Training 2024 for DPM FTI: a team of 27 and 48 new members.",
        "Vice project leader of Pekan Suci 2025 at KMK Adhyatmaka, coordinating 38 people across 6 divisions.",
        "Secretary and treasurer for several KMK events, and publication and documentation roles across events.",
      ],
    },
  ],
  education: [
    {
      id: "untar",
      school: "Universitas Tarumanagara",
      detail: "Informatics Engineering",
      period: "Aug 2023 - present",
      note: "KMK Adhyatmaka, Faculty of IT Student Representative Council (DPM FTI).",
    },
    {
      id: "sma23",
      school: "SMA Negeri 23 Jakarta",
      detail: "High school",
      period: "Jul 2020 - Jul 2023",
      note: "Rohkris, Paskibra, Language Club.",
    },
  ],
  skillGroups: [
    { id: "languages", label: "Languages" },
    { id: "frameworks", label: "Frameworks" },
    { id: "data", label: "Data and cloud" },
    { id: "tools", label: "Design and tools" },
  ],
};
