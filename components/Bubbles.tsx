import type { CSSProperties } from 'react';

// Royal Sapphire hover effect. bubble.png is a 32x32 sprite, drawn at whole-number
// scales (s = screen px per sprite pixel) so it stays crisp. Each bubble is cut
// into horizontal strips that sway out of phase, like the GBA title screen's
// scanline wave. Timing lives in globals.css.
const SPRITE = 32; // bubble.png size
const STRIP = 2; // sprite pixels per strip
const STRIPS = Array.from({ length: SPRITE / STRIP }, (_, i) => i);

// left: % across the card (bubble centre), s: scale, delay/dur: seconds.
// Lefts and delays are shuffled and each bubble rises at its own speed so no
// line or pattern forms; negative delays mean they're already mid-rise on hover.
const BUBBLES = [
	{ left: 8, s: 2, delay: -0.6, dur: 4.5 },
	{ left: 22, s: 1, delay: -2.7, dur: 3.8 },
	{ left: 37, s: 1, delay: -1.3, dur: 4.2 },
	{ left: 50, s: 2, delay: -3.6, dur: 4.8 },
	{ left: 63, s: 1, delay: -0.3, dur: 3.9 },
	{ left: 78, s: 2, delay: -2.1, dur: 4.3 },
	{ left: 91, s: 1, delay: -3.2, dur: 4.1 },
	{ left: 15, s: 1, delay: -1.7, dur: 4.9 },
	{ left: 44, s: 2, delay: -4.2, dur: 4.6 },
	{ left: 70, s: 1, delay: -1.0, dur: 3.6 },
	{ left: 30, s: 2, delay: -2.8, dur: 4.2 },
	{ left: 86, s: 1, delay: -1.4, dur: 4.8 },
];

export function Bubbles() {
	return (
		<div className="bubbles" aria-hidden="true">
			{BUBBLES.map((b, i) => (
				<span
					key={i}
					className="bubble"
					style={{ left: `${b.left}%`, '--s': `${b.s}px`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` } as CSSProperties}
				>
					{STRIPS.map((row) => (
						<span key={row} className="bubble-strip" style={{ '--row': row } as CSSProperties} />
					))}
				</span>
			))}
		</div>
	);
}
