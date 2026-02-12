import { World } from '@releaseband/ecs';
import * as PIXI from 'pixi.js';
import { BallComponent } from './components/BallComponent';
import { BlockComponent } from './components/BlockComponent';
import { DisplayComponent } from './components/DisplayComponent';
import { PaddleComponent } from './components/PaddleComponent';
import { TagBall } from './components/TagBall';
import { TransformComponent } from './components/TransformComponent';
import {
	BLOCK_COLS,
	BLOCK_GAP,
	BLOCK_ROWS,
	BLOCK_SIDE_PADDING,
	BLOCK_TOP,
	BLOCK_TYPES,
	COLORS,
	GAME_HEIGHT,
	GAME_WIDTH,
} from './constants';
import { addRoundScore, Leaderboard, loadLeaderboard, saveLeaderboard, topPlayers } from './storage/leaderboard';
import { BallPhysicsSystem } from './systems/BallPhysicsSystem';
import { InputSystem } from './systems/InputSystem';
import { PaddleMovementSystem } from './systems/PaddleMovementSystem';
import { RenderSystem } from './systems/RenderSystem';
import { spawnEntity } from './spawnEntity';
import { RoundState } from './types/RoundState';

type UiRefs = {
	overlay: HTMLElement;
	startCard: HTMLElement;
	resultCard: HTMLElement;
	nameInput: HTMLInputElement;
	startBtn: HTMLButtonElement;
	newRoundBtn: HTMLButtonElement;
	playerName: HTMLElement;
	roundScore: HTMLElement;
	resultScore: HTMLElement;
	resultTitle: HTMLElement;
	topList: HTMLOListElement;
	gameRoot: HTMLElement;
};

export class Game {
	app: PIXI.Application;
	frameLayer: PIXI.Container;
	gameLayer: PIXI.Container;
	ui: UiRefs;
	leaderboard: Leaderboard;
	world: World | null = null;
	round: RoundState | null = null;
	inputSystem: InputSystem | null = null;
	lastTimestamp = 16;
	currentPlayer = '';

	constructor() {
		this.ui = this.resolveUi();
		this.app = new PIXI.Application({ width: GAME_WIDTH, height: GAME_HEIGHT, backgroundColor: COLORS.background });
		this.ui.gameRoot.appendChild(this.app.view as HTMLCanvasElement);

		this.frameLayer = new PIXI.Container();
		this.gameLayer = new PIXI.Container();
		this.app.stage.addChild(this.frameLayer);
		this.app.stage.addChild(this.gameLayer);
		this.drawFrame();

		this.leaderboard = loadLeaderboard();
		this.bindUi();
		this.setOverlay(true, false);
		this.ui.nameInput.focus();
	}

	resolveUi(): UiRefs {
		const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
		return {
			overlay: byId<HTMLElement>('overlay'),
			startCard: byId<HTMLElement>('startCard'),
			resultCard: byId<HTMLElement>('resultCard'),
			nameInput: byId<HTMLInputElement>('nameInput'),
			startBtn: byId<HTMLButtonElement>('startBtn'),
			newRoundBtn: byId<HTMLButtonElement>('newRoundBtn'),
			playerName: byId<HTMLElement>('playerName'),
			roundScore: byId<HTMLElement>('roundScore'),
			resultScore: byId<HTMLElement>('resultScore'),
			resultTitle: byId<HTMLElement>('resultTitle'),
			topList: byId<HTMLOListElement>('topList'),
			gameRoot: byId<HTMLElement>('gameRoot'),
		};
	}

	drawFrame(): void {
		const bg = new PIXI.Graphics();
		bg.beginFill(COLORS.background);
		bg.drawRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
		bg.endFill();

		const frame = new PIXI.Graphics();
		frame.lineStyle(2, COLORS.frame);
		frame.drawRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

		this.frameLayer.addChild(bg);
		this.frameLayer.addChild(frame);
	}

	bindUi(): void {
		this.ui.startBtn.addEventListener('click', () => this.startRound(this.ui.nameInput.value));
		this.ui.nameInput.addEventListener('keydown', (e: KeyboardEvent) => {
			if (e.key === 'Enter') {
				this.startRound(this.ui.nameInput.value);
			}
		});
		this.ui.newRoundBtn.addEventListener('click', () => {
			this.ui.nameInput.value = this.currentPlayer;
			this.setOverlay(true, false);
			this.ui.nameInput.focus();
		});
	}

	setOverlay(showStart: boolean, showResult: boolean): void {
		this.ui.overlay.classList.add('visible');
		this.ui.startCard.classList.toggle('hidden', !showStart);
		this.ui.resultCard.classList.toggle('hidden', !showResult);
	}

	hideOverlay(): void {
		this.ui.overlay.classList.remove('visible');
	}

	startRound(rawName: string): void {
		const playerName = rawName.trim();
		if (!playerName) {
			this.ui.nameInput.focus();
			return;
		}

		this.disposeRound();
		this.currentPlayer = playerName;
		this.round = { phase: 'playing', score: 0, playerName, finished: false };
		this.ui.playerName.textContent = playerName;
		this.ui.roundScore.textContent = '0';

		this.world = this.createWorld();
		this.populateRound(this.world);
		this.hideOverlay();
	}

	createWorld(): World {
		const world = new World(256);
		world.registerComponent(TransformComponent);
		world.registerComponent(PaddleComponent);
		world.registerComponent(BallComponent);
		world.registerComponent(BlockComponent);
		world.registerComponent(DisplayComponent);
		world.registerComponent(TagBall);

		this.inputSystem = new InputSystem(world, this.app.stage);

		world.addSystem(this.inputSystem);
		world.addSystem(new PaddleMovementSystem(world));
		if (!this.round) {
			throw new Error('Round is not initialized');
		}
		world.addSystem(new BallPhysicsSystem(world, this.round));
		world.addSystem(new RenderSystem(world));
		return world;
	}

	populateRound(world: World): void {
		const paddleWidth = 120;
		const paddleHeight = 16;
		const paddleY = 560;

		const paddleGfx = new PIXI.Graphics();
		paddleGfx.beginFill(COLORS.paddle);
		paddleGfx.drawRoundedRect(0, 0, paddleWidth, paddleHeight, 8);
		paddleGfx.endFill();
		this.gameLayer.addChild(paddleGfx);

		const paddleEntity = spawnEntity(world, [
			new TransformComponent({
				x: GAME_WIDTH / 2 - paddleWidth / 2,
				y: paddleY,
				width: paddleWidth,
				height: paddleHeight,
			}),
			new PaddleComponent(520),
			new DisplayComponent(paddleGfx),
		]);

		const paddleTransform = world.getComponent(paddleEntity, TransformComponent);
		const ballRadius = 8;
		const ballGfx = new PIXI.Graphics();
		ballGfx.beginFill(COLORS.ball);
		ballGfx.drawCircle(0, 0, ballRadius);
		ballGfx.endFill();
		this.gameLayer.addChild(ballGfx);

		spawnEntity(world, [
			new TransformComponent({
				x: paddleTransform.x + paddleTransform.width / 2,
				y: paddleTransform.y - ballRadius - 2,
				vx: 240,
				vy: -260,
			}),
			new BallComponent(ballRadius, false),
			new TagBall(),
			new DisplayComponent(ballGfx),
		]);

		const totalGap = (BLOCK_COLS - 1) * BLOCK_GAP;
		const usableWidth = GAME_WIDTH - BLOCK_SIDE_PADDING * 2;
		const blockWidth = (usableWidth - totalGap) / BLOCK_COLS;
		const blockHeight = 24;

		for (let row = 0; row < BLOCK_ROWS; row += 1) {
			for (let col = 0; col < BLOCK_COLS; col += 1) {
				const type = BLOCK_TYPES[Math.floor(Math.random() * BLOCK_TYPES.length)];
				const blockGfx = new PIXI.Graphics();
				blockGfx.beginFill(type.color);
				blockGfx.drawRoundedRect(0, 0, blockWidth, blockHeight, 5);
				blockGfx.endFill();
				this.gameLayer.addChild(blockGfx);

				spawnEntity(world, [
					new TransformComponent({
						x: BLOCK_SIDE_PADDING + col * (blockWidth + BLOCK_GAP),
						y: BLOCK_TOP + row * (blockHeight + BLOCK_GAP),
						width: blockWidth,
						height: blockHeight,
					}),
					new BlockComponent(type.name, type.points),
					new DisplayComponent(blockGfx),
				]);
			}
		}
	}

	run(): void {
		const tick = (timestamp = 0) => {
			const dt = Math.min(timestamp - this.lastTimestamp, 33);
			this.lastTimestamp = timestamp;

			if (this.world && this.round && this.round.phase === 'playing') {
				this.world.update(dt);
				this.app.renderer.render(this.app.stage);
				this.ui.roundScore.textContent = String(this.round.score);
			}

			if (this.round && this.round.phase !== 'playing' && !this.round.finished) {
				this.finishRound();
			}

			requestAnimationFrame(tick);
		};
		tick();
	}

	finishRound(): void {
		if (!this.round || this.round.finished) {
			return;
		}
		this.round.finished = true;
		this.leaderboard = addRoundScore(this.leaderboard, this.round.playerName, this.round.score);
		saveLeaderboard(this.leaderboard);

		this.ui.resultTitle.textContent =
			this.round.phase === 'won' ? 'Победа! Все блоки уничтожены' : 'Поражение! Шарик потерян';
		this.ui.resultScore.textContent = String(this.round.score);
		this.renderTopList();
		this.setOverlay(false, true);
	}

	renderTopList(): void {
		this.ui.topList.innerHTML = '';
		const top = topPlayers(this.leaderboard, 5);
		if (!top.length) {
			this.ui.topList.innerHTML = '<li>Пока нет результатов</li>';
			return;
		}

		for (const [name, score] of top) {
			const li = document.createElement('li');
			li.textContent = `${name}: ${score}`;
			this.ui.topList.appendChild(li);
		}
	}

	disposeRound(): void {
		if (this.inputSystem) {
			this.inputSystem.destroy();
			this.inputSystem = null;
		}

		if (this.world) {
			this.world = null;
		}
		this.gameLayer.removeChildren().forEach((child) => child.destroy());
	}
}
