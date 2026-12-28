import Link from 'next/link';
import type { CSSProperties } from 'react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { GameCard } from '@/components/GameCard';
import { DownloadCount } from '@/components/DownloadCount';
import { LogoTwinkles, ShootingStar } from '@/components/ShootingStar';
import { GAMES, getGame } from '@/lib/games';

export default function HubPage() {
	return (
		<>
			<SiteHeader current="/" />
			<Link
				className="game-card event-banner"
				href="/event"
				aria-label="Pokémon Evergreen Pre-Release Nuzlocke Bounty Hunt Event"
				style={{ '--accent': getGame('evergreen')?.accent } as CSSProperties}
			>
				<ShootingStar />
				<LogoTwinkles>
					<img className="game-cover" src="/img/evergreen/bounty-hunt-logo.webp" alt="" />
				</LogoTwinkles>
			</Link>
			<main className="panel">
				<h1>Select a game for more information</h1>
				<div className="game-grid">
					{GAMES.map((game) => (
						<GameCard key={game.id} game={game} />
					))}
				</div>
				<DownloadCount gameId="evergreen" label="Total number of downloads" />
			</main>
			<SiteFooter />
		</>
	);
}
