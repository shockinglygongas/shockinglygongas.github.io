import type { CSSProperties, ReactNode } from 'react';

// Evergreen hover effect, modelled on the FireRed intro. Timing lives in
// globals.css (4s loop):
//   0 - 1.2s    star flies right -> left, dropping spinning sparkles (sparkle_small_1-4)
//   1.3 - 4s    large + small sparkles pop behind the logo, then it repeats

const TRAVEL = 1.2; // star travel time, keep in sync with star-fly

// trail sparkles: t = 0..1 along the star's path (40% -> 62% down the card, keep in sync with star-fly),
// with a fixed vertical scatter
const JITTER = [0, -6, 4, -3, 7, -5, 2, -8, 5, -2, 6, -4, 3, -7, 1, 5, -6, 4, -1, 7, -3, 2, -5, 6];
const TRAIL = JITTER.map((jitter, i) => {
	const t = (i + 0.5) / JITTER.length;
	return { left: 110 - 120 * t, top: 40 + 22 * t + jitter, delay: t * TRAVEL };
});

// logo twinkles: % of the cover image (the logo text spans roughly 18-83% x, 38-61% y).
// small: true uses the spinning small sparkle instead of the large twinkle.
// Last one starts at LOGO_START + 14 * LOGO_GAP = ~3s and is gone (~1s later) before the loop restarts.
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

// cropped logo (game page header): remap the cover positions onto the logo's own box
const CROPPED = TWINKLES.map((s) => ({ ...s, left: ((s.left - 18) / 65) * 100, top: ((s.top - 38) / 23) * 100 }));

// wraps the cover image so the twinkles line up with the logo and sit behind it.
// cropped: the image is just the logo text, not the full cover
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
