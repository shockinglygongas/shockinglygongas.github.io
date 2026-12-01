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

export const downloads = {
	async getAll(): Promise<DownloadCounts> {
		if (!SUPABASE_URL) throw new Error('downloads: no backend');
		const res = await fetch(`${SUPABASE_URL}/rest/v1/download_counts?select=game_id,count`, { headers: headers() });
		if (!res.ok) throw new Error(`downloads: ${res.status}`);
		const rows: { game_id: string; count: number }[] = await res.json();
		return Object.fromEntries(rows.map((r) => [r.game_id, r.count]));
	},

	async increment(gameId: string): Promise<void> {
		if (!SUPABASE_URL || alreadyCounted(gameId)) return;
		const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/increment_download`, {
			method: 'POST',
			headers: headers(),
			body: JSON.stringify({ p_game_id: gameId }),
		});
		if (res.ok) markCounted(gameId);
	},
};

export function sum(counts: DownloadCounts): number {
	return Object.values(counts).reduce((a, b) => a + b, 0);
}
