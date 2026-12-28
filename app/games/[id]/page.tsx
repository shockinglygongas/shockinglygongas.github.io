import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { DownloadCount } from '@/components/DownloadCount';
import { RomPatcher } from '@/components/RomPatcher';
import { PatchDownloadLink } from '@/components/PatchDownloadLink';
import { Carousel } from '@/components/Carousel';
import { SectionTabs } from '@/components/SectionTabs';
import { LogoTwinkles } from '@/components/ShootingStar';
import { VISIBLE_GAMES, getGame } from '@/lib/games';

export function generateStaticParams() {
	return VISIBLE_GAMES.map((game) => ({ id: game.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
	const { id } = await params;
	const game = getGame(id);
	return game ? { title: game.title } : {};
}

export default async function GamePage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const game = getGame(id);
	if (!game || game.status !== 'visible') notFound();

	const emulators = game.emulators ?? { pc: [], ios: [], android: [] };

	return (
		<>
			<SiteHeader
				current="/"
				accent={game.accent}
				effect={game.effect}
				brand={
					game.logo ? (
						game.effect === 'shooting-star' ? (
							<LogoTwinkles cropped>
								<img className="game-logo" src={game.logo} alt={game.title} />
							</LogoTwinkles>
						) : (
							<img className="game-logo" src={game.logo} alt={game.title} />
						)
					) : (
						<div className="slot" style={{ minWidth: 240 }}>{game.title} logo</div>
					)
				}
			/>
			<main className="panel" data-theme={game.id}>
				{game.links?.length ? (
					<nav className="game-nav">
						{game.links.map((link) => (
							<a
								key={link.label}
								href={link.url}
								download={link.download || undefined}
								target={link.download ? undefined : '_blank'}
								rel="noreferrer"
							>
								{link.label}
							</a>
						))}
					</nav>
				) : null}

				<div className="rom-patcher">
					<h2>Download</h2>
					<div className="patcher-columns">
						<div className="patcher-notes">
							<p>
								Select your clean, unmodified copy of {game.baseRom ?? 'the original game'} and the site
								will apply the {game.title} patch and download the finished game for you.
							</p>
							<h3>Patching manually</h3>
							<ol>
								<li>
									Download the{' '}
									{game.patch ? (
										<PatchDownloadLink gameId={game.id} href={game.patch.file}>
											{game.title} patch file
										</PatchDownloadLink>
									) : (
										<>{game.title} patch file</>
									)}
									.
								</li>
								<li>
									Open{' '}
									<a href="https://www.marcrobledo.com/RomPatcher.js/" target="_blank" rel="noreferrer">
										ROM Patcher JS
									</a>{' '}
									in your browser.
								</li>
								<li>Choose your clean {game.baseRom ?? 'original game'} ROM in the ROM file field.</li>
								<li>Choose the {game.title} patch file you downloaded in the Patch file field.</li>
								<li>Select Apply patch, then save the finished game.</li>
							</ol>
						</div>
						<div>
							{game.patch ? (
								<RomPatcher gameId={game.id} title={game.title} patch={game.patch} />
							) : (
								<div className="slot" style={{ minHeight: 160 }}>todo: need BPS</div>
							)}
						</div>
					</div>
					{game.id !== 'royal-sapphire' && <DownloadCount gameId={game.id} label="Number of downloads" />}
				</div>

				<div className="game-detail">
					<section>
						<h2>Trailer & Screenshots</h2>
						{game.screenshots?.length || game.trailer ? (
							<Carousel shots={game.screenshots ?? []} trailer={game.trailer} label={game.title} />
						) : (
							<div className="slot" style={{ minHeight: 320 }}>screenshots pending</div>
						)}
					</section>

					<section>
						<h2>Description</h2>
						{game.description?.length ? (
							game.description.map((para, i) => <p key={i}>{para}</p>)
						) : (
							<div className="slot" style={{ minHeight: 240 }}>description pending</div>
						)}
						{game.tags?.length ? (
							<ul className="tag-grid">
								{game.tags.map((tag) => (
									<li key={tag}>{tag}</li>
								))}
							</ul>
						) : null}
					</section>
				</div>

				<SectionTabs
					tabs={[
						{ id: 'features', label: 'Features', sections: game.features ?? [] },
						{ id: 'faq', label: 'FAQ', sections: game.faq ?? [] },
						{ id: 'credits', label: 'Credits', sections: game.credits ?? [] },
					]}
				/>

				<h2>Emulator Support</h2>
				<table className="emulators">
					<thead>
						<tr>
							<th>PC</th>
							<th>iOS</th>
							<th>Android</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							{(['pc', 'ios', 'android'] as const).map((platform) => (
								<td key={platform} data-label={{ pc: 'PC', ios: 'iOS', android: 'Android' }[platform]}>
									{emulators[platform].length ? (
										<ul>
											{emulators[platform].map((emu) => (
												<li key={emu.url}>
													<a href={emu.url} target="_blank" rel="noreferrer">
														{emu.label}
													</a>
												</li>
											))}
										</ul>
									) : (
										<span className="slot">pending</span>
									)}
								</td>
							))}
						</tr>
					</tbody>
				</table>

			</main>
			<SiteFooter />
		</>
	);
}

export const dynamicParams = false;
