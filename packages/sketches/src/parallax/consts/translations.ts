const tEn = {
	BACKGROUND: "Background and dots",
	COLOR: "Layer color",
	COLORS: "Colors",
	COUNT: "Layer count",
	DIAMETER: "Diameter",
	DOTS: "Dots",
	LAYERS: "Layers",
	ORBIT: "Drag or use the arrow keys to orbit. Right-drag to pan. Scroll, pinch or press +/− to zoom. Press Home to reset the view.",
	PARAMETERS: "Parallax parameters",
	PER_LAYER: "Dots per layer",
	RESET: "Reset",
	SIZE: "Square size",
	SPACING: "Spacing",
	SPEED: "Speed",
	TITLE: "Parallax"
} as const;

const tRu = {
	BACKGROUND: "Фон и точки",
	COLOR: "Цвет слоёв",
	COLORS: "Цвета",
	COUNT: "Количество слоёв",
	DIAMETER: "Диаметр",
	DOTS: "Точки",
	LAYERS: "Слои",
	ORBIT: "Вращайте мышью или стрелками. Для сдвига удерживайте правую кнопку мыши. Меняйте масштаб колёсиком, двумя пальцами или клавишами +/−. Home возвращает исходный вид.",
	PARAMETERS: "Параметры параллакса",
	PER_LAYER: "Точек на слое",
	RESET: "Сбросить",
	SIZE: "Размер квадрата",
	SPACING: "Расстояние между слоями",
	SPEED: "Скорость",
	TITLE: "Параллакс"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
