import { Query, System, World } from '@releaseband/ecs';
import { DisplayComponent } from '../components/DisplayComponent';
import { TransformComponent } from '../components/TransformComponent';

export class RenderSystem implements System {
	world: World;
	query: Query;

	constructor(world: World) {
		this.world = world;
		this.query = world.createQuery([TransformComponent, DisplayComponent]);
	}

	update(): void {
		for (const entity of this.query.entities) {
			const transform = this.world.getComponent(entity, TransformComponent);
			const display = this.world.getComponent(entity, DisplayComponent);
			display.display.x = transform.x;
			display.display.y = transform.y;
		}
	}
}
