export type DownloadCounts = Record<string, number>;

// Supabase project url + anon/publishable key. Both are public, the database
// only allows reading counts and the +1 function.
const SUPABASE_URL = 'https://xjdywgqepixcmxyootea.supabase.co';
const SUPABASE_KEY = 'sb_publishable_2J_azzNT9yVNCv8AK--mKQ_YgHiQ6Qw';

function headers(): HeadersInit {
	const h: Record<string, string> = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };
	// old style anon keys also go in the Authorization header
	if (SUPABASE_KEY.startsWith('eyJ')) h.Authorization = `Bearer ${SUPABASE_KEY}`;
	return h;
}

// remember which games this browser already counted, so re-patching doesn't add more
function alreadyCounted(gameId: string): boolean {
	try {
		return localStorage.getItem(`counted:${gameId}`) === '1';
	} catch {
		return false;
	}
}

function markCounted(gameId: string) {
	try {
		localStorage.setItem(`counted:${gameId}`, '1');
	} catch {
		// private mode etc, just don't remember
	}
}

// keep the counts for a few minutes so moving between pages doesn't refetch
const CACHE_KEY = 'download-counts';
const CACHE_MS = 5 * 60 * 1000;

function readCache(): DownloadCounts | null {
	try {
		const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null');
		if (cached && Date.now() - cached.time < CACHE_MS) return cached.counts;
	} catch {
		// ignore, just fetch
	}
	return null;
}

function writeCache(counts: DownloadCounts) {
	try {
		sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), counts }));
	} catch {
		// ignore
	}
}

export const downloads = {
	async getAll(): Promise<DownloadCounts> {
		if (!SUPABASE_URL) throw new Error('downloads: no backend');
		const cached = readCache();
		if (cached) return cached;
		const res = await fetch(`${SUPABASE_URL}/rest/v1/download_counts?select=game_id,count`, { headers: headers() });
		if (!res.ok) throw new Error(`downloads: ${res.status}`);
		const rows: { game_id: string; count: number }[] = await res.json();
		const counts = Object.fromEntries(rows.map((r) => [r.game_id, r.count]));
		writeCache(counts);
		return counts;
	},

	async increment(gameId: string): Promise<void> {
		if (!SUPABASE_URL || alreadyCounted(gameId)) return;
		const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/increment_download`, {
			method: 'POST',
			headers: headers(),
			body: JSON.stringify({ p_game_id: gameId }),
		});
		if (res.ok) {
			markCounted(gameId);
			try {
				sessionStorage.removeItem(CACHE_KEY);
			} catch {
				// ignore
			}
		}
	},
};

export function sum(counts: DownloadCounts): number {
	return Object.values(counts).reduce((a, b) => a + b, 0);
}
