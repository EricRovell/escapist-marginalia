import type { Model, View } from "../types";

interface ProjectionOptions {
	height: number;
	model: Model;
	view: View;
	width: number;
}

interface Plane {
	corners: { x: number; y: number }[];
	index: number;
	z: number;
}

export class Projection {
	readonly planes: Plane[];
	readonly scale: number;
	readonly x: number;
	readonly y: number;
	private readonly cosX: number;
	private readonly cosY: number;
	private readonly distance: number;
	private readonly sinX: number;
	private readonly sinY: number;

	constructor({ height, model, view, width }: ProjectionOptions) {
		this.sinX = Math.sin(view.pitch);
		this.cosX = Math.cos(view.pitch);
		this.sinY = Math.sin(view.yaw);
		this.cosY = Math.cos(view.yaw);

		const halfDepth = (model.layers - 1) * model.spacing / 2;
		// The original 800-unit camera is 260 units from the tenth square (800 - 9 * 60).
		this.distance = halfDepth + 260;
		this.planes = this.createPlanes(model, halfDepth);

		const { bottom, left, right, top } = this.getBounds();
		this.scale = view.zoom * 0.94 * Math.min(width, height, width / (right - left), height / (bottom - top));
		this.x = (width - (left + right) * this.scale) / 2 + view.panX * width;
		this.y = (height - (top + bottom) * this.scale) / 2 + view.panY * height;
	}

	project(x: number, y: number, z: number) {
		// Rotate each square by 45 degrees, then orbit around the midpoint of the stack.
		const u = (x - y) * Math.SQRT1_2;
		const v = (x + y) * Math.SQRT1_2;
		const depth = z * this.cosY - u * this.sinY;
		const scale = 1 / (this.distance - depth * this.cosX + v * this.sinX);

		return {
			x: (u * this.cosY + z * this.sinY) * scale,
			y: (v * this.cosX + depth * this.sinX) * scale
		};
	}

	private createPlanes({ layers, size, spacing }: Model, halfDepth: number): Plane[] {
		const half = size / 2;
		const reverse = this.cosX * this.cosY < 0;

		return Array.from({ length: layers }, (_, i) => {
			const index = reverse ? layers - i - 1 : i;
			const z = index * spacing - halfDepth;

			return {
				corners: [
					this.project(-half, -half, z),
					this.project(half, -half, z),
					this.project(half, half, z),
					this.project(-half, half, z)
				],
				index,
				z
			};
		});
	}

	private getBounds() {
		// Only the two outer squares can define the projected bounds.
		const corners = [ ...this.planes[0].corners, ...this.planes[this.planes.length - 1].corners ];
		const xs = corners.map(point => point.x);
		const ys = corners.map(point => point.y);

		return {
			bottom: Math.max(...ys),
			left: Math.min(...xs),
			right: Math.max(...xs),
			top: Math.min(...ys)
		};
	}
}
