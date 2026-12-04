import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import type { Game } from '@/lib/games';
import { Bubbles } from '@/components/Bubbles';
import { ShootingStar } from '@/components/ShootingStar';

const LINKS = [
	{ href: '/', label: 'HUB' },
	{ href: '/faq', label: 'FAQ' },
	{ href: '/credits', label: 'CREDITS' },
];

// default header colour is the hub purple, game pages pass their own
export function SiteHeader({
	current,
	brand,
	accent = '#3b1f73',
	effect,
}: {
	current: string;
	brand?: ReactNode;
	accent?: string;
	effect?: Game['effect'];
}) {
	return (
		<header className="site-header panel" style={{ '--accent': accent } as CSSProperties}>
			{effect === 'bubbles' ? <Bubbles /> : null}
			{effect === 'shooting-star' ? <ShootingStar /> : null}
			<Link className="site-mascot" href="/" aria-label="Hub">
				<img src="/img/mascot.png" alt="" />
			</Link>
			<div className="site-brand">
				{brand ?? <img className="game-logo" src="/img/site-logo.png" alt="ShockinglyGongas" />}
			</div>
			<nav className="site-nav">
				{LINKS.map((link) => (
					<Link key={link.href} href={link.href} aria-current={link.href === current ? 'page' : undefined}>
						{link.label}
					</Link>
				))}
			</nav>
		</header>
	);
}
