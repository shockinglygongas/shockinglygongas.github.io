import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { Countdown } from '@/components/Countdown';
import { LogoTwinkles } from '@/components/ShootingStar';
import { getGame } from '@/lib/games';

export const metadata: Metadata = { title: 'DUOS Bounty Hunt' };

const CHALLENGES = [
	{
		src: '/img/evergreen/bounty-hunt-challenges-1.webp',
		width: 1512,
		height: 2419,
		alt: 'Challenge #1 Heavy-Hearted: Find Heart Scales. Whoever has more gets this point (several can get it if they tie). +1 Point. Challenge #2 Land Ahoy!: Reach NEW BARK TOWN and talk to ELM! +1 Point. Challenge #3 The Milky Way: Mass catch "COW"-mons and obtain 3 held Moomoo Milks. +1 Point. Challenge #4 Apollo 11: Defeat all Rocket Grunts in Mt. Moon. +1 Point. Challenge #5 Hammonton: Obtain and USE a held berry that gives you +1 in a stat mid-fight IN A BOSS FIGHT. +1 Point.',
	},
	{
		src: '/img/evergreen/bounty-hunt-challenges-2.webp',
		width: 1512,
		height: 2419,
		alt: 'Challenge #6 Abandonment: Find "Harold" the Ditto. They must be somewhere! +1 Point. Challenge #7 INTERMISSION: BREAK THE MATRIX, FIND THE EGG. +1 Point. Challenge #8 Huh? What?: Find the home of the NATUs and talk to "CLAUDE". +1 Point. Challenge #9 The 3 Rs: Find the Recycle tutor, teach it, and use it anywhere to recycle a used berry. +1 Point. Challenge #10 Destination: Beat "ROCKETMANIAC ELIO" with your STARTER in the party. +2 Point.',
	},
];
export default function BountyHuntPage() {
	const game = getGame('evergreen')!;

	return (
		<>
			<SiteHeader
				current="/"
				accent={game.accent}
				effect={game.effect}
				brand={
					<LogoTwinkles cropped>
						<img className="game-logo" src={game.logo} alt={game.title} />
					</LogoTwinkles>
				}
			/>
			<main className="event-page" data-theme={game.id}>
				<img
					className="event-poster"
					src="/img/evergreen/bounty-hunt.webp"
					alt="Pokémon Evergreen DUOS Bounty Hunt, hosted by ShockinglyGongas on Twitch, January 3rd, 7PM GMT"
					width={1920}
					height={1080}
				/>
				<section className="panel" aria-label="Event countdown">
					<Countdown to="2027-01-03T19:00:00Z" />
				</section>
				<section className="panel">
					<h2>Challenges</h2>
					<div className="event-challenges">
						{CHALLENGES.map((image) => (
							<a key={image.src} href={image.src} target="_blank" rel="noreferrer">
								<img className="event-poster" {...image} />
							</a>
						))}
					</div>
				</section>
				<section className="panel">
					<h2>Rules</h2>
					<p className="event-date">JANUARY 3RD SUNDAY 2027 7PM GMT</p>
					<h3>BASE RULES - MUST KNOW</h3>
					<ol>
						<li>
							<strong>This is a point-system 3-hour Event, whoever has the most amount of points by the end, wins.</strong>
						</li>
						<li>
							The tie-breaker for winning the event is <strong>DEATH COUNT first and foremost</strong>. If two or more players tie with points AND deaths, it will go to TIME, to whoever got that amount of points the fastest.
						</li>
						<li>
							<strong>Hardcore Nuzlocke Rules</strong>, One pokemon per route, if a mon faints it dies, no items in battle, Set mode, etc etc
						</li>
						<li>
							<strong>You may never use Speed-Up/Fast Forward <em className="rule-warn">HOWEVER</em> <span className="rule-allowed">it is allowed when you’re using the Porta-PC to change teams OR when you’re using the Candy Bag to level up your Pokemon.</span></strong>
						</li>
						<li>
							<strong>Wipe = -1 Point to your total at the end.</strong>
						</li>
						<li>
							The player will be given the patch to the rom a day or two before the event, and they must patch it themselves with the ShockinglyGongas website’s patcher
						</li>
						<li>
							You will receive a save file that will unlock your game and let you play it when the event starts.
						</li>
						<li>
							This is a modified version of EVERGREEN, it will have new special in-game events for this challenge to accommodate for the bounties, and about 30% of fights have been removed, as to make the 3 hour limit actually somewhat feasible.
						</li>
					</ol>
					<h3>CHALLENGE RULES</h3>
					<ol>
						<li>
							<strong>Player 1</strong> must stream and play the game, this player will NOT have access to the documentation or calculator. They will only be looking at the game and the game ONLY
						</li>
						<li>
							<strong>Player 2</strong> will have access to the documentation given and the calculator. They may have the exports for the calculator given to them from Player 1 through the Evergreen Lua Script or save file provided in dms, as the Calculator has a save reader.
						</li>
						<li>
							The Save file will be dropped 10 minutes before the event starts, when everyone is in VC.
						</li>
						<li>
							The Access to the documentation will be given to all Player 2s 10 Minutes before the event starts as well. No Sharing with Player 1. Do not break this rule, we are trusting each other for this one.
						</li>
						<li>
							You may do any of the 10 challenges at any point, however they also have to do with player progression unlocking more of the map/events. If you don’t make progress, the less challenges you will be able to do.
						</li>
						<li>
							Everyone must be in the main VC at least 10 minutes before the event, there, Gongas will explain all challenges for the main livestream hosting the event, as well as answering questions people may have
						</li>
						<li>
							Then, everyone will go to their TEAM VC and start the challenge
						</li>
						<li>
							Player 2 can watch the main livestream to figure out how or where to obtain bounties! This is not cheating!
							<br />
							Player 1, however, may <strong><em>NEVER</em></strong> do it. If they did, the No Documentation rule wouldn't matter.
						</li>
					</ol>
				</section>
			</main>
			<SiteFooter />
		</>
	);
}
