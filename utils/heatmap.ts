// utils/heatmap.ts
// Manages real commitment dates in localStorage — no mock data

const STORAGE_KEY = 'sankalp_commit_dates';

/** Get all committed dates as ISO strings (YYYY-MM-DD) */
export function getCommitDates(): string[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

/** Add today's date to commit history (idempotent — won't duplicate) */
export function addCommitDate(date?: string): void {
    if (typeof window === 'undefined') return;
    const today = date || new Date().toISOString().split('T')[0];
    const dates = getCommitDates();
    if (!dates.includes(today)) {
        dates.push(today);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dates));
    }
}

/** Count commits per date for heatmap intensity */
export function getCommitCountMap(): Record<string, number> {
    const dates = getCommitDates();
    const map: Record<string, number> = {};
    for (const d of dates) {
        map[d] = (map[d] || 0) + 1;
    }
    return map;
}

/** Generate the last N weeks of date grid for heatmap rendering */
export function generateHeatmapGrid(weeks: number = 15): { date: string; level: number }[][] {
    const commitMap = getCommitCountMap();
    const today = new Date();
    const grid: { date: string; level: number }[][] = [];

    // Find the start: go back (weeks * 7) days, align to Monday
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - (weeks * 7) + 1);
    // Align to Monday (getDay(): 0=Sun, 1=Mon)
    const dayOfWeek = startDate.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    startDate.setDate(startDate.getDate() + mondayOffset);

    const cursor = new Date(startDate);
    while (cursor <= today) {
        const week: { date: string; level: number }[] = [];
        for (let d = 0; d < 7; d++) {
            const iso = cursor.toISOString().split('T')[0];
            const isFuture = cursor > today;
            const count = commitMap[iso] || 0;
            // Level: 0 = no commit, 1 = committed, 2+ = multiple commits
            const level = isFuture ? -1 : Math.min(count, 4);
            week.push({ date: iso, level });
            cursor.setDate(cursor.getDate() + 1);
        }
        grid.push(week);
    }

    return grid;
}
