import type { CSSProperties, ReactNode } from 'react';

const TRAVEL = 1.2;

const JITTER = [0, -6, 4, -3, 7, -5, 2, -8, 5, -2, 6, -4, 3, -7, 1, 5, -6, 4, -1, 7, -3, 2, -5, 6];
const TRAIL = JITTER.map((jitter, i) => {
	const t = (i + 0.5) / JITTER.length;
	return { left: 110 - 120 * t, top: 40 + 22 * t + jitter, delay: t * TRAVEL };
});

const LOGO_START = 1.3;
const LOGO_GAP = 0.12;
const TWINKLES = [
	{ left: 19, top: 38 },
	{ left: 44, top: 64, small: true },
	{ left: 62, top: 36 },
	{ left: 24, top: 58, small: true },
	{ left: 84, top: 58 },
	{ left: 72, top: 35, small: true },
	{ left: 38, top: 63 },
	{ left: 15, top: 46, small: true },
	{ left: 50, top: 36 },
	{ left: 86, top: 45, small: true },
	{ left: 17, top: 60 },
	{ left: 34, top: 35, small: true },
	{ left: 80, top: 37 },
	{ left: 58, top: 64, small: true },
	{ left: 66, top: 63 },
].map((p, i) => ({ ...p, delay: LOGO_START + i * LOGO_GAP }));

export function ShootingStar() {
	return (
		<div className="shooting-star" aria-hidden="true">
			{TRAIL.map((s, i) => (
				<span
					key={i}
					className="sparkle"
					style={{ left: `${s.left}%`, top: `${s.top}%`, animationDelay: `${s.delay}s` } as CSSProperties}
				/>
			))}
			<img className="star" src="/img/evergreen/stars/star_big_yellow.png" alt="" />
		</div>
	);
}

const CROPPED = TWINKLES.map((s) => ({ ...s, left: ((s.left - 18) / 65) * 100, top: ((s.top - 38) / 23) * 100 }));

export function LogoTwinkles({ children, cropped = false }: { children: ReactNode; cropped?: boolean }) {
	return (
		<span className="logo-twinkles">
			<span className="twinkle-layer" aria-hidden="true">
				{(cropped ? CROPPED : TWINKLES).map((s, i) => (
					<span
						key={i}
						className={s.small ? 'twinkle small' : 'twinkle'}
						style={{ left: `${s.left}%`, top: `${s.top}%`, animationDelay: `${s.delay}s` } as CSSProperties}
					/>
				))}
			</span>
			{children}
		</span>
	);
}
