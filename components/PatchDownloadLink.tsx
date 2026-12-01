'use client';

import type { ReactNode } from 'react';
import { downloads } from '@/lib/downloads';

export function PatchDownloadLink({ gameId, href, children }: { gameId: string; href: string; children: ReactNode }) {
	return (
		<a href={href} download onClick={() => downloads.increment(gameId).catch(() => {})}>
			{children}
		</a>
	);
}
