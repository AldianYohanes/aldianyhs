// Numbers for the "process" sheet. Server only: tokens come from env vars and never reach the browser.
import { unstable_cache } from "next/cache";
import { fetchGithub, fetchMonkeytype, fetchUmami, fetchWakatime, type Github, type Monkeytype, type Umami, type Wakatime } from "./process-sources";

export type Source<T> = { state: "pending" } | { state: "ok"; value: T; fetchedAt: string } | { state: "failed" };

export interface ProcessStats {
  github: Source<Github>;
  wakatime: Source<Wakatime>;
  umami: Source<Umami>;
  monkeytype: Source<Monkeytype>;
}

const pending = { state: "pending" } as const;

async function read<T>(keys: string[], load: () => Promise<T>): Promise<Source<T>> {
  // A failed refresh throws, so Next keeps serving the old value together with its old time.
  const cached = unstable_cache(async () => ({ value: await load(), fetchedAt: new Date().toISOString() }), ["process", ...keys], {
    revalidate: 86400,
  });
  try {
    return { state: "ok", ...(await cached()) };
  } catch (e) {
    console.warn("process source unavailable:", (e as Error).message);
    return { state: "failed" };
  }
}

export async function getProcessStats(): Promise<ProcessStats> {
  const {
    GITHUB_TOKEN: gh,
    WAKATIME_ACCESS_TOKEN: waka,
    UMAMI_API_URL: umamiUrl,
    UMAMI_API_KEY: umamiKey,
    NEXT_PUBLIC_UMAMI_WEBSITE_ID: site,
    MONKEYTYPE_USERNAME: typist,
  } = process.env;
  const login = process.env.GITHUB_USERNAME || "AldianYohanes";

  const [github, wakatime, umami, monkeytype] = await Promise.all([
    gh ? read(["github", login], () => fetchGithub(gh, login)) : pending,
    waka ? read(["wakatime"], () => fetchWakatime(waka)) : pending,
    umamiUrl && umamiKey && site ? read(["umami", umamiUrl, site], () => fetchUmami(umamiUrl, site, umamiKey)) : pending,
    typist ? read(["monkeytype", typist], () => fetchMonkeytype(typist)) : pending,
  ]);
  return { github, wakatime, umami, monkeytype };
}
