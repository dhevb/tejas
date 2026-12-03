"use client";

import { useMemo, useState } from "react";
import { HallOfFameCard } from "@/components/shared/HallOfFameCard";
import type { HallOfFameEntry } from "@/types";

const LEVEL_ORDER = ["Level A", "Level B", "Level C", "Level D", "Level E"] as const;

function levelIndex(level: string | undefined): number {
  const found = LEVEL_ORDER.findIndex((l) => level?.startsWith(l));
  return found === -1 ? LEVEL_ORDER.length : found;
}

/**
 * Master List K1/K7: school-wise winners are grouped by school (then Level
 * A–E, then rank) and can be filtered to one school.
 */
export function SchoolWinners({ entries }: { entries: HallOfFameEntry[] }) {
  const schools = useMemo(
    () => [...new Set(entries.map((e) => e.school).filter((s): s is string => Boolean(s)))].sort((a, b) => a.localeCompare(b)),
    [entries]
  );
  const [selected, setSelected] = useState<string>("all");

  const groups = useMemo(() => {
    const visible = selected === "all" ? entries : entries.filter((e) => e.school === selected);
    const bySchool = new Map<string, HallOfFameEntry[]>();
    for (const entry of visible) {
      const key = entry.school ?? "School not recorded";
      bySchool.set(key, [...(bySchool.get(key) ?? []), entry]);
    }
    return [...bySchool.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([school, list]) => ({
        school,
        entries: [...list].sort((a, b) => levelIndex(a.level) - levelIndex(b.level) || a.rank - b.rank),
      }));
  }, [entries, selected]);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <label htmlFor="hof-school-filter" className="text-sm font-semibold text-tejas-ink">
          Filter by school
        </label>
        <select
          id="hof-school-filter"
          className="min-h-11 rounded-xl border border-stone-300 bg-white px-3 text-sm text-tejas-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tejas-saffron"
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
        >
          <option value="all">All schools ({schools.length})</option>
          {schools.map((school) => (
            <option key={school} value={school}>
              {school}
            </option>
          ))}
        </select>
      </div>
      {groups.map((group) => (
        <div key={group.school} className="mb-10">
          <h3 className="text-lg font-bold text-tejas-blue">{group.school}</h3>
          <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {group.entries.map((entry) => (
              <HallOfFameCard key={entry.id} entry={entry} />
            ))}
          </div>
        </div>
      ))}
      {groups.length === 0 && <p className="text-sm text-tejas-muted">No winners are listed for this school.</p>}
    </div>
  );
}
