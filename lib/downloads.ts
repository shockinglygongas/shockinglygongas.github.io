export type DownloadCounts = Record<string, number>;

export interface DownloadStore {
	getAll(): Promise<DownloadCounts>;
	increment(gameId: string): Promise<number>;
}

class NullDownloadStore implements DownloadStore {
	async getAll(): Promise<DownloadCounts> {
		throw new Error('downloads: no backend');
	}

	async increment(): Promise<number> {
		throw new Error('downloads: no backend');
	}
}

export const downloads: DownloadStore = new NullDownloadStore();

export function sum(counts: DownloadCounts): number {
	return Object.values(counts).reduce((a, b) => a + b, 0);
}
