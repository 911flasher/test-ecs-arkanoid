import { Query, System, World } from '@releaseband/ecs';
import { BallComponent } from '../components/BallComponent';
import { PaddleComponent } from '../components/PaddleComponent';
import { TagBall } from '../components/TagBall';
import { TransformComponent } from '../components/TransformComponent';
import { GAME_WIDTH } from '../constants';

export class PaddleMovementSystem implements System {
	world: World;
	paddles: Query;
	balls: Query;

	constructor(world: World) {
		this.world = world;
		this.paddles = world.createQuery([PaddleComponent, TransformComponent]);
		this.balls = world.createQuery([BallComponent, TagBall, TransformComponent]);
	}

	update(dt: number): void {
		const dtSec = dt / 1000;
		for (const entity of this.paddles.entities) {
			const paddleTransform = this.world.getComponent(entity, TransformComponent);
			paddleTransform.x += paddleTransform.vx * dtSec;

			if (paddleTransform.x < 0) {
				paddleTransform.x = 0;
			}
			if (paddleTransform.x + paddleTransform.width > GAME_WIDTH) {
				paddleTransform.x = GAME_WIDTH - paddleTransform.width;
			}

			for (const ballEntity of this.balls.entities) {
				const ball = this.world.getComponent(ballEntity, BallComponent);
				if (ball.launched) {
					continue;
				}
				const ballTransform = this.world.getComponent(ballEntity, TransformComponent);
				ballTransform.x = paddleTransform.x + paddleTransform.width / 2;
				ballTransform.y = paddleTransform.y - ball.radius - 2;
			}
		}
	}
}
