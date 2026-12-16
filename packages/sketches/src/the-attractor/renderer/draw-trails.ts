import type { AttractorField } from "../lib";

export function drawTrails(context: CanvasRenderingContext2D, field: AttractorField, hueShift: number) {
	for (const { particle, x, y } of field.trails) {
		const speed = Math.hypot(x - particle.x, y - particle.y);
		const hue = (Math.min(speed * 100, 300) + hueShift) % 360;
		const color = `hsl(${hue}, ${particle.saturation}%, ${particle.lightness}%)`;

		// Show the initial particle positions even when starting paused.
		if (speed === 0) {
			context.fillStyle = color;
			context.fillRect(x, y, 1, 1);
			continue;
		}

		context.beginPath();
		context.moveTo(x, y);
		context.lineTo(particle.x, particle.y);
		context.strokeStyle = color;
		context.stroke();
	}
}
