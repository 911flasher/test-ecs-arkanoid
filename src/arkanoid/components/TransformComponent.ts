export class TransformComponent {
	x: number;
	y: number;
	width: number;
	height: number;
	vx: number;
	vy: number;

	constructor(props: {
		x: number;
		y: number;
		width?: number;
		height?: number;
		vx?: number;
		vy?: number;
	}) {
		this.x = props.x;
		this.y = props.y;
		this.width = props.width ?? 0;
		this.height = props.height ?? 0;
		this.vx = props.vx ?? 0;
		this.vy = props.vy ?? 0;
	}
}
