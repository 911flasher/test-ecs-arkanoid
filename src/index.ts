import './index.css';
import { Game } from './arkanoid/Game';

function run(): void {
	const game = new Game();
	game.run();
}

run();
