import { World } from '@releaseband/ecs';

type EcsComponent = object & { call?: never };

export function spawnEntity(world: World, components: ReadonlyArray<EcsComponent>): number {
	const entity = world.createEntity();
	for (const component of components) {
		world.addComponent(entity, component);
	}
	return entity;
}
