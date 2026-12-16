const tEn = {
	BACKGROUND: "Background",
	COLOR: "Point color",
	COLORS: "Colors",
	COUNT: "Number of primes",
	DESCRIPTION: "Drag or use the arrow keys to pan. Scroll, pinch or press +/− to zoom. Press Home to reset the view.",
	PARAMETERS: "Polar plot settings",
	PLOT: "Plot",
	POINT_SIZE: "Point size (%)",
	RESET: "Reset",
	TITLE: "Prime Numbers in Polar Coordinates"
} as const;

const tRu = {
	BACKGROUND: "Фон",
	COLOR: "Цвет точек",
	COLORS: "Цвета",
	COUNT: "Количество простых чисел",
	DESCRIPTION: "Перемещайте график мышью или стрелками. Меняйте масштаб колёсиком, двумя пальцами или клавишами +/−. Home возвращает исходный вид.",
	PARAMETERS: "Настройки полярного графика",
	PLOT: "График",
	POINT_SIZE: "Размер точки (%)",
	RESET: "Сбросить",
	TITLE: "Простые числа в полярных координатах"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
