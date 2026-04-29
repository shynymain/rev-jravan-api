/*
  Rev Central Auto API Worker
  - 2025 G1 DB excluding 2yo-only G1
  - 2026 completed graded races DB seed
  - Upcoming central racing day DB seed
  - All race import API by date/place/raceNo/category

  Deploy to Cloudflare Workers.
  The data arrays below are editable. Replace UPCOMING_RACES with ChatGPT/JRA-VAN/CSV converted JSON.
*/

const json = (data, status = 200) => new Response(JSON.stringify(data, null, 2), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "content-type"
  }
});

const normalizeDate = (s = "") => String(s).replaceAll("/", "-").trim();
const norm = (s = "") => String(s ?? "").trim();

// 2025 JRA G1 list. 2yo-only races are intentionally excluded: 阪神JF, 朝日杯FS, ホープフルS.
const G1_2025_EXCLUDE_2YO = [
  { race: { date: "2025-02-23", place: "東京", raceNo: "11", raceName: "フェブラリーステークス", grade: "G1", surface: "ダート", age: "4歳以上", distance: "1600m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-03-30", place: "中京", raceNo: "11", raceName: "高松宮記念", grade: "G1", surface: "芝", age: "4歳以上", distance: "1200m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-04-06", place: "阪神", raceNo: "11", raceName: "大阪杯", grade: "G1", surface: "芝", age: "4歳以上", distance: "2000m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-04-13", place: "阪神", raceNo: "11", raceName: "桜花賞", grade: "G1", surface: "芝", age: "3歳牝", distance: "1600m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-04-20", place: "中山", raceNo: "11", raceName: "皐月賞", grade: "G1", surface: "芝", age: "3歳牡牝", distance: "2000m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-05-04", place: "京都", raceNo: "11", raceName: "天皇賞（春）", grade: "G1", surface: "芝", age: "4歳以上", distance: "3200m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-05-11", place: "東京", raceNo: "11", raceName: "NHKマイルカップ", grade: "G1", surface: "芝", age: "3歳牡牝", distance: "1600m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-05-18", place: "東京", raceNo: "11", raceName: "ヴィクトリアマイル", grade: "G1", surface: "芝", age: "4歳以上牝", distance: "1600m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-05-25", place: "東京", raceNo: "11", raceName: "オークス", grade: "G1", surface: "芝", age: "3歳牝", distance: "2400m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-06-01", place: "東京", raceNo: "11", raceName: "日本ダービー", grade: "G1", surface: "芝", age: "3歳牡牝", distance: "2400m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-06-08", place: "東京", raceNo: "11", raceName: "安田記念", grade: "G1", surface: "芝", age: "3歳以上", distance: "1600m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-06-15", place: "阪神", raceNo: "11", raceName: "宝塚記念", grade: "G1", surface: "芝", age: "3歳以上", distance: "2200m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-09-28", place: "中山", raceNo: "11", raceName: "スプリンターズステークス", grade: "G1", surface: "芝", age: "3歳以上", distance: "1200m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-10-19", place: "京都", raceNo: "11", raceName: "秋華賞", grade: "G1", surface: "芝", age: "3歳牝", distance: "2000m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-10-26", place: "京都", raceNo: "11", raceName: "菊花賞", grade: "G1", surface: "芝", age: "3歳牡牝", distance: "3000m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-11-02", place: "東京", raceNo: "11", raceName: "天皇賞（秋）", grade: "G1", surface: "芝", age: "3歳以上", distance: "2000m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-11-16", place: "京都", raceNo: "11", raceName: "エリザベス女王杯", grade: "G1", surface: "芝", age: "3歳以上牝", distance: "2200m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-11-23", place: "京都", raceNo: "11", raceName: "マイルチャンピオンシップ", grade: "G1", surface: "芝", age: "3歳以上", distance: "1600m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-11-30", place: "東京", raceNo: "12", raceName: "ジャパンカップ", grade: "G1", surface: "芝", age: "3歳以上", distance: "2400m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-12-07", place: "中京", raceNo: "11", raceName: "チャンピオンズカップ", grade: "G1", surface: "ダート", age: "3歳以上", distance: "1800m", sourceTag: "2025_G1_NO_2YO" }, horses: [] },
  { race: { date: "2025-12-28", place: "中山", raceNo: "11", raceName: "有馬記念", grade: "G1", surface: "芝", age: "3歳以上", distance: "2500m", sourceTag: "2025_G1_NO_2YO" }, horses: [] }
];

// Seed only: add completed 2026 G1/G2/G3 entries here. Horses can be pasted later.
const GRADED_2026_DONE = [
  { race: { date: "2026-04-05", place: "阪神", raceNo: "11", raceName: "大阪杯", grade: "G1", sourceTag: "2026_GRADED_DONE" }, horses: [] },
  { race: { date: "2026-04-12", place: "阪神", raceNo: "11", raceName: "桜花賞", grade: "G1", sourceTag: "2026_GRADED_DONE" }, horses: [] },
  { race: { date: "2026-04-19", place: "中山", raceNo: "11", raceName: "皐月賞", grade: "G1", sourceTag: "2026_GRADED_DONE" }, horses: [] },
  { race: { date: "2026-04-25", place: "東京", raceNo: "11", raceName: "青葉賞", grade: "G2", sourceTag: "2026_GRADED_DONE" }, horses: [] }
];

// Upcoming central racing dates/places seed. Extend or replace this table.
const UPCOMING_DAYS = [
  { date: "2026-05-02", places: ["東京", "京都", "新潟"] },
  { date: "2026-05-03", places: ["東京", "京都", "新潟"] },
  { date: "2026-05-09", places: ["東京", "京都", "新潟"] },
  { date: "2026-05-10", places: ["東京", "京都", "新潟"] }
];

function blankRace(date, place, raceNo) {
  return {
    race: { date, place, raceNo: String(raceNo), raceName: `${raceNo}R`, grade: "", condition: "", surface: "", age: "", distance: "", headcount: "", sourceTag: "UPCOMING_BLANK" },
    horses: []
  };
}

// If no detailed data is pasted, auto-create 1R-12R blank shells for upcoming days.
const UPCOMING_RACES = UPCOMING_DAYS.flatMap(day => day.places.flatMap(place => Array.from({ length: 12 }, (_, i) => blankRace(day.date, place, i + 1))));

const ALL_RACES = [...G1_2025_EXCLUDE_2YO, ...GRADED_2026_DONE, ...UPCOMING_RACES];

function filterRaces(races, params) {
  let out = [...races];
  const date = normalizeDate(params.get("date") || "");
  const from = normalizeDate(params.get("from") || "");
  const to = normalizeDate(params.get("to") || "");
  const place = norm(params.get("place"));
  const raceNo = norm(params.get("raceNo"));
  const grade = norm(params.get("grade"));
  const sourceTag = norm(params.get("sourceTag"));

  if (date) out = out.filter(r => normalizeDate(r.race.date) === date);
  if (from) out = out.filter(r => normalizeDate(r.race.date) >= from);
  if (to) out = out.filter(r => normalizeDate(r.race.date) <= to);
  if (place) out = out.filter(r => norm(r.race.place) === place);
  if (raceNo) out = out.filter(r => norm(r.race.raceNo) === raceNo);
  if (grade) out = out.filter(r => norm(r.race.grade) === grade);
  if (sourceTag) out = out.filter(r => norm(r.race.sourceTag) === sourceTag);
  return out;
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return json({ ok: true });
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/" || path === "/api/health") {
      return json({ ok: true, name: "rev-central-auto-api", count: ALL_RACES.length });
    }

    if (path === "/api/history/g1-2025") {
      return json({ ok: true, category: "2025_G1_EXCLUDE_2YO", races: filterRaces(G1_2025_EXCLUDE_2YO, url.searchParams) });
    }

    if (path === "/api/history/graded-2026-done") {
      return json({ ok: true, category: "2026_GRADED_DONE", races: filterRaces(GRADED_2026_DONE, url.searchParams) });
    }

    if (path === "/api/schedule/upcoming") {
      return json({ ok: true, days: UPCOMING_DAYS, races: filterRaces(UPCOMING_RACES, url.searchParams) });
    }

    if (path === "/api/jravan/import") {
      const races = filterRaces(ALL_RACES, url.searchParams);
      return json({ ok: true, count: races.length, races });
    }

    return json({ ok: false, error: "not found", available: ["/api/health", "/api/history/g1-2025", "/api/history/graded-2026-done", "/api/schedule/upcoming", "/api/jravan/import"] }, 404);
  }
};
test.txt
