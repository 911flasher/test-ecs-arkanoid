export class BallComponent {
	radius: number;
	launched: boolean;

	constructor(radius = 8, launched = false) {
		this.radius = radius;
		this.launched = launched;
	}
}
