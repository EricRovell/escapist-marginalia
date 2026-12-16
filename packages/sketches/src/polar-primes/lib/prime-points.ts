export interface PrimePoint {
	prime: number;
	x: number;
	y: number;
}

export function createPrimePoints(count: number) {
	// For n >= 6, n(log n + log log n) bounds the nth prime from above.
	const limit = count < 6 ? 11 : Math.ceil(count * (Math.log(count) + Math.log(Math.log(count))));
	const composite = new Uint8Array(limit + 1);
	const points: PrimePoint[] = [];

	for (let p = 2; p <= limit && points.length < count; p++) {
		if (composite[p]) {
			continue;
		}

		for (let multiple = p * p; multiple <= limit; multiple += p) {
			composite[multiple] = 1;
		}

		points.push({
			prime: p,
			x: p * Math.cos(p),
			y: p * Math.sin(p)
		});
	}

	return points;
}
