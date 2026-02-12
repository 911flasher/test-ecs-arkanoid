import { Query, System, World } from '@releaseband/ecs';
import { BallComponent } from '../components/BallComponent';
import { BlockComponent } from '../components/BlockComponent';
import { DisplayComponent } from '../components/DisplayComponent';
import { PaddleComponent } from '../components/PaddleComponent';
import { TagBall } from '../components/TagBall';
import { TransformComponent } from '../components/TransformComponent';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { RoundState } from '../types/RoundState';

function circleRectCollision(ballX: number, ballY: number, radius: number, rect: TransformComponent) {
	const nearestX = Math.max(rect.x, Math.min(ballX, rect.x + rect.width));
	const nearestY = Math.max(rect.y, Math.min(ballY, rect.y + rect.height));
	const dx = ballX - nearestX;
	const dy = ballY - nearestY;
	if (dx * dx + dy * dy > radius * radius) {
		return null;
	}
	return { dx, dy };
}

export class BallPhysicsSystem implements System {
	world: World;
	round: RoundState;
	balls: Query;
	paddles: Query;
	blocks: Query;

	constructor(world: World, round: RoundState) {
		this.world = world;
		this.round = round;
		this.balls = world.createQuery([BallComponent, TagBall, TransformComponent]);
		this.paddles = world.createQuery([PaddleComponent, TransformComponent]);
		this.blocks = world.createQuery([BlockComponent, TransformComponent]);
	}

	update(dt: number): void {
		if (this.round.phase !== 'playing') {
			return;
		}
		const dtSec = dt / 1000;

		for (const ballEntity of this.balls.entities) {
			const ball = this.world.getComponent(ballEntity, BallComponent);
			const ballTransform = this.world.getComponent(ballEntity, TransformComponent);
			if (!ball.launched) {
				continue;
			}

			ballTransform.x += ballTransform.vx * dtSec;
			ballTransform.y += ballTransform.vy * dtSec;

			if (ballTransform.x - ball.radius <= 0) {
				ballTransform.x = ball.radius;
				ballTransform.vx *= -1;
			}
			if (ballTransform.x + ball.radius >= GAME_WIDTH) {
				ballTransform.x = GAME_WIDTH - ball.radius;
				ballTransform.vx *= -1;
			}
			if (ballTransform.y - ball.radius <= 0) {
				ballTransform.y = ball.radius;
				ballTransform.vy *= -1;
			}

			if (ballTransform.y - ball.radius > GAME_HEIGHT) {
				this.round.phase = 'lost';
				return;
			}

			for (const paddleEntity of this.paddles.entities) {
				const paddleTransform = this.world.getComponent(paddleEntity, TransformComponent);
				const paddleHit = circleRectCollision(
					ballTransform.x,
					ballTransform.y,
					ball.radius,
					paddleTransform
				);
				if (paddleHit && ballTransform.vy > 0) {
					ballTransform.y = paddleTransform.y - ball.radius;
					ballTransform.vy = -Math.abs(ballTransform.vy);
					const center = paddleTransform.x + paddleTransform.width / 2;
					const offset = (ballTransform.x - center) / (paddleTransform.width / 2);
					ballTransform.vx = 340 * offset;
				}
			}

			let destroyedBlock = false;
			for (const blockEntity of this.blocks.entities) {
				const blockTransform = this.world.getComponent(blockEntity, TransformComponent);
				const block = this.world.getComponent(blockEntity, BlockComponent);
				const hit = circleRectCollision(
					ballTransform.x,
					ballTransform.y,
					ball.radius,
					blockTransform
				);
				if (!hit) {
					continue;
				}

				if (Math.abs(hit.dx) > Math.abs(hit.dy)) {
					ballTransform.vx *= -1;
				} else {
					ballTransform.vy *= -1;
				}

				const display = this.world.getComponent(blockEntity, DisplayComponent);
				display.display.destroy();
				this.world.removeEntity(blockEntity);
				this.round.score += block.points;
				destroyedBlock = true;
				break;
			}

			if (destroyedBlock && this.blocks.entities.size === 0) {
				this.round.phase = 'won';
				return;
			}
		}
	}
}
