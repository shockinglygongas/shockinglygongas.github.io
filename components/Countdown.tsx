'use client';

import { useEffect, useState } from 'react';

export function Countdown({ to }: { to: string }) {
	const [left, setLeft] = useState<number | null>(null);

	useEffect(() => {
		const tick = () => setLeft(Math.max(0, Math.floor((Date.parse(to) - Date.now()) / 1000)));
		tick();
		const timer = setInterval(tick, 1000);
		return () => clearInterval(timer);
	}, [to]);

	const units: [string, number][] = [
		['days', 86400],
		['hours', 3600],
		['mins', 60],
		['secs', 1],
	];

	return (
		<div className="countdown" role="timer">
			{units.map(([label, size], i) => {
				const value = left === null ? null : Math.floor((i ? left % units[i - 1][1] : left) / size);
				return (
					<span key={label}>
						<strong>{value === null ? '--' : String(value).padStart(2, '0')}</strong>
						{label}
					</span>
				);
			})}
		</div>
	);
}
