import * as PIXI from 'pixi.js';

export class DisplayComponent {
	display: PIXI.Graphics;

	constructor(display: PIXI.Graphics) {
		this.display = display;
	}
}
