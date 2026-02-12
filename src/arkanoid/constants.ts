export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;

export const BLOCK_ROWS = 5;
export const BLOCK_COLS = 8;

export const BLOCK_TOP = 60;
export const BLOCK_GAP = 8;
export const BLOCK_SIDE_PADDING = 32;

export const STORAGE_KEY = 'arkanoid_players_v1';

export const COLORS = {
	background: 0x081426,
	frame: 0x2d4a69,
	paddle: 0xeef6ff,
	ball: 0xfff4c2,
	blue: 0x4aa0ff,
	red: 0xff5c73,
	green: 0x41d88c,
};

export type BlockType = {
	name: 'blue' | 'red' | 'green';
	color: number;
	points: number;
};

export const BLOCK_TYPES: BlockType[] = [
	{ name: 'blue', color: COLORS.blue, points: 1 },
	{ name: 'red', color: COLORS.red, points: 2 },
	{ name: 'green', color: COLORS.green, points: 3 },
];
