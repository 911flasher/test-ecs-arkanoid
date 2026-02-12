import { Query, System, World } from '@releaseband/ecs';
import * as PIXI from 'pixi.js';
import { PaddleComponent } from '../components/PaddleComponent';
import { TransformComponent } from '../components/TransformComponent';
import { BallComponent } from '../components/BallComponent';
import { TagBall } from '../components/TagBall';

export class InputSystem implements System {
	world: World;
	paddles: Query;
	balls: Query;
	left = false;
	right = false;
	targetX: number | null = null;
	pointerActive = false;
	stage: PIXI.Container;

	constructor(world: World, stage: PIXI.Container) {
		this.world = world;
		this.stage = stage;
		this.paddles = world.createQuery([PaddleComponent, TransformComponent]);
		this.balls = world.createQuery([BallComponent, TagBall]);

		window.addEventListener('keydown', this.onKeyDown);
		window.addEventListener('keyup', this.onKeyUp);

		(this.stage as PIXI.Container & { interactive?: boolean }).interactive = true;
		this.stage.on('pointerdown', this.onPointerDown);
		this.stage.on('pointermove', this.onPointerMove);
		this.stage.on('pointerup', this.onPointerUp);
		this.stage.on('pointerupoutside', this.onPointerUp);
	}

	onKeyDown = (e: KeyboardEvent): void => {
		if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
			this.left = true;
		}
		if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
			this.right = true;
		}
		if (e.key === ' ') {
			this.launchBall();
		}
	};

	onKeyUp = (e: KeyboardEvent): void => {
		if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
			this.left = false;
		}
		if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
			this.right = false;
		}
	};

	onPointerDown = (e: PIXI.InteractionEvent): void => {
		this.pointerActive = true;
		this.targetX = e.data.global.x;
		this.launchBall();
	};

	onPointerMove = (e: PIXI.InteractionEvent): void => {
		if (!this.pointerActive) {
			return;
		}
		this.targetX = e.data.global.x;
	};

	onPointerUp = (): void => {
		this.pointerActive = false;
		this.targetX = null;
	};

	launchBall(): void {
		for (const entity of this.balls.entities) {
			const ball = this.world.getComponent(entity, BallComponent);
			ball.launched = true;
		}
	}

	update(): void {
		for (const entity of this.paddles.entities) {
			const paddle = this.world.getComponent(entity, PaddleComponent);
			const transform = this.world.getComponent(entity, TransformComponent);

			let direction = 0;
			if (this.left) {
				direction -= 1;
			}
			if (this.right) {
				direction += 1;
			}

			if (this.targetX !== null) {
				const center = transform.x + transform.width / 2;
				if (Math.abs(this.targetX - center) < 6) {
					direction = 0;
				} else {
					direction = this.targetX > center ? 1 : -1;
				}
			}

			transform.vx = direction * paddle.speed;
		}
	}

	destroy(): void {
		window.removeEventListener('keydown', this.onKeyDown);
		window.removeEventListener('keyup', this.onKeyUp);
		this.stage.off('pointerdown', this.onPointerDown);
		this.stage.off('pointermove', this.onPointerMove);
		this.stage.off('pointerup', this.onPointerUp);
		this.stage.off('pointerupoutside', this.onPointerUp);
	}
}
