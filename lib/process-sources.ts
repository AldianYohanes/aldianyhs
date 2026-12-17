// Fetch and parse for the "process" sheet. No next/cache here, so node:test can load it.
// Every function throws on any failure: the cache wrapper only stores real values.

export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}
export interface Github {
  total: number;
  weeks: ContributionDay[][];
}
export interface Wakatime {
  hours: number;
  languages: { name: string; percent: number }[];
}
export interface Umami {
  pageviews: number;
  visitors: number;
}
export interface Monkeytype {
  wpm: number;
  accuracy: number;
  seconds: number;
}

const TIMEOUT = 8000;
const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];

// Messages carry only the source name and the status, never headers, so a token cannot reach a log.
async function getJson(source: string, url: string, init: RequestInit = {}) {
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT) });
    if (!res.ok) throw new Error(String(res.status));
    return await res.json();
  } catch (e) {
    const { name, message } = e as Error;
    throw new Error(`${source}: ${/^\d{3}$/.test(message) ? message : name}`);
  }
}

const num = (source: string, v: unknown) => {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`${source}: unexpected response`);
  return v;
};

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function fetchGithub(token: string, login: string): Promise<Github> {
  const query =
    "query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } } }";
  const json = await getJson("github", "https://api.github.com/graphql", {
    method: "POST",
    headers: { ...bearer(token), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login } }),
  });
  // GraphQL answers 200 with an errors array, so missing data is the failure signal.
  const calendar = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!Array.isArray(calendar?.weeks)) throw new Error("github: unexpected response");
  return {
    total: num("github", calendar.totalContributions),
    weeks: calendar.weeks.map((w: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }) =>
      w.contributionDays.map((d) => {
        const level = LEVELS.indexOf(d.contributionLevel);
        if (level < 0 || typeof d.date !== "string") throw new Error("github: unexpected response");
        return { date: d.date, count: num("github", d.contributionCount), level };
      }),
    ),
  };
}

// The token is an OAuth access token: WakaTime API keys can only write.
export async function fetchWakatime(token: string): Promise<Wakatime> {
  const base = "https://api.wakatime.com/api/v1/users/current";
  const init = { headers: bearer(token) };
  const [total, languages] = await Promise.all([
    getJson("wakatime", `${base}/all_time_since_today`, init),
    getJson("wakatime", `${base}/stats/all_time`, init)
      .then((j) =>
        (j.data.languages as Wakatime["languages"])
          .slice(0, 5)
          .map((l) => ({ name: String(l.name), percent: num("wakatime", l.percent) })),
      )
      .catch(() => []),
  ]);
  return { hours: num("wakatime", total?.data?.total_seconds) / 3600, languages };
}

export async function fetchUmami(base: string, website: string, key: string): Promise<Umami> {
  const now = Date.now();
  const year = 365 * 24 * 60 * 60 * 1000;
  const url = `${base.replace(/\/$/, "")}/websites/${encodeURIComponent(website)}/stats?startAt=${now - year}&endAt=${now}`;
  const json = await getJson("umami", url, { headers: bearer(key) });
  return { pageviews: num("umami", json?.pageviews), visitors: num("umami", json?.visitors) };
}

export async function fetchMonkeytype(username: string): Promise<Monkeytype> {
  const json = await getJson("monkeytype", `https://api.monkeytype.com/users/${encodeURIComponent(username)}/profile`);
  const time: Record<string, { wpm: number; acc: number }[]> = json?.data?.personalBests?.time ?? {};
  let best: Monkeytype | undefined;
  for (const [seconds, results] of Object.entries(time)) {
    for (const r of results) {
      const wpm = num("monkeytype", r.wpm);
      if (!best || wpm > best.wpm) best = { wpm, accuracy: num("monkeytype", r.acc), seconds: Number(seconds) };
    }
  }
  if (!best) throw new Error("monkeytype: no results");
  return best;
}
