import { World } from '@releaseband/ecs';

export function spawnEntity(world: World, components: unknown[]): number {
	const entity = world.createEntity();
	for (const component of components) {
		world.addComponent(entity, component);
	}
	return entity;
}
