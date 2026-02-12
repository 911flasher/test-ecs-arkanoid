export class BlockComponent {
	colorName: 'blue' | 'red' | 'green';
	points: number;

	constructor(colorName: 'blue' | 'red' | 'green', points: number) {
		this.colorName = colorName;
		this.points = points;
	}
}
