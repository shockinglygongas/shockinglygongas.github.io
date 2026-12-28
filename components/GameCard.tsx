import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { Game } from '@/lib/games';
import { Countdown } from '@/components/Countdown';
import { Bubbles } from '@/components/Bubbles';
import { LogoTwinkles, ShootingStar } from '@/components/ShootingStar';

export function GameCard({ game }: { game: Game }) {
	if (game.status === 'unrevealed') {
		return (
			<div className="game-slot">
				<div className="game-card" data-status="unrevealed">
					<div className="slot">unrevealed</div>
				</div>
			</div>
		);
	}

	if (game.comingSoon) {
		return (
			<div className="game-slot">
				<div className="game-card" data-status="coming-soon" style={{ '--accent': game.accent } as CSSProperties}>
					{game.effect === 'shooting-star' ? <ShootingStar /> : null}
					{game.cover ? (
						game.effect === 'shooting-star' ? (
							<LogoTwinkles>
								<img className="game-cover" src={game.cover} alt={game.title} loading="lazy" />
							</LogoTwinkles>
						) : (
							<img className="game-cover" src={game.cover} alt={game.title} loading="lazy" />
						)
					) : null}
				</div>
				{game.releaseAt ? <Countdown to={game.releaseAt} /> : <p className="coming-soon">coming soon</p>}
			</div>
		);
	}

	return (
		<div className="game-slot">
			<Link
				className="game-card"
				href={`/games/${game.id}`}
				data-status={game.status}
				aria-label={game.title}
				style={{ '--accent': game.accent } as CSSProperties}
			>
				{game.effect === 'bubbles' ? <Bubbles /> : null}
				{game.effect === 'shooting-star' ? <ShootingStar /> : null}
				{game.cover ? (
					<img className="game-cover" src={game.cover} alt="" loading="lazy" />
				) : (
					<div className="slot">cover art</div>
				)}
			</Link>
		</div>
	);
}
