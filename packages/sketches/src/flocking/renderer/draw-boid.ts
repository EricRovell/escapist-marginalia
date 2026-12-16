import type { Boid } from "../lib";

export function drawBoid(context: CanvasRenderingContext2D, boid: Boid, perception = 0) {
	if (perception > 0) {
		context.beginPath();
		context.strokeStyle = "rgb(200 200 200 / 0.2)";
		context.lineWidth = 0.5;
		context.arc(boid.position.x, boid.position.y, perception, 0, 2 * Math.PI, false);
		context.closePath();
		context.stroke();
	}

	const phi = boid.speed.getPhi() + Math.PI / 2;

	context.fillStyle = "rgb(127 127 127)";
	context.strokeStyle = "rgb(200 200 200)";
	context.lineWidth = 1;

	context.save();
	context.translate(boid.position.x, boid.position.y);
	context.rotate(phi);
	context.beginPath();
	context.moveTo(0, -boid.scale * 2);
	context.lineTo(-boid.scale, boid.scale * 2);
	context.lineTo(boid.scale, boid.scale * 2);
	context.closePath();
	context.restore();
	context.fill();
	context.stroke();
}
