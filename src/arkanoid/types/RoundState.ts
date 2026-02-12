export type RoundPhase = 'playing' | 'won' | 'lost';

export type RoundState = {
	phase: RoundPhase;
	score: number;
	playerName: string;
	finished: boolean;
};
