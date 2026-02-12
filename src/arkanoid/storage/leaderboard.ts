import { STORAGE_KEY } from '../constants';

export type Leaderboard = Record<string, number>;

export function loadLeaderboard(): Leaderboard {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) {
			return {};
		}
		const parsed = JSON.parse(raw) as Leaderboard;
		if (!parsed || typeof parsed !== 'object') {
			return {};
		}
		return parsed;
	} catch {
		return {};
	}
}

export function saveLeaderboard(leaderboard: Leaderboard): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(leaderboard));
}

export function addRoundScore(leaderboard: Leaderboard, playerName: string, score: number): Leaderboard {
	leaderboard[playerName] = (leaderboard[playerName] || 0) + score;
	return leaderboard;
}

export function topPlayers(leaderboard: Leaderboard, limit = 5): Array<[string, number]> {
	return Object.entries(leaderboard)
		.sort((a, b) => b[1] - a[1])
		.slice(0, limit);
}
