const tEn = {
	CIRCLES: "Circles",
	COLOR: "Color",
	GROWTH: "Growth (ms)",
	LIGHTNESS: "Lightness (%)",
	LIMIT: "Maximum circles",
	MAX_DIAMETER: "Max diameter (%)",
	MIN_DIAMETER: "Min diameter (%)",
	OPACITY: "Final opacity (%)",
	PAINT: "Tap or drag to paint, even while paused. Set circles per second to zero to paint by hand.",
	PARAMETERS: "Perlin Paint parameters",
	RATE: "Circles per second",
	RESET: "Reset",
	SATURATION: "Saturation (%)",
	SCALE: "Noise scale",
	SPEED: "Color drift",
	TITLE: "Perlin Paint"
} as const;

const tRu = {
	CIRCLES: "Круги",
	COLOR: "Цвет",
	GROWTH: "Время роста (мс)",
	LIGHTNESS: "Светлота (%)",
	LIMIT: "Максимум кругов",
	MAX_DIAMETER: "Макс. диаметр (%)",
	MIN_DIAMETER: "Мин. диаметр (%)",
	OPACITY: "Непрозрачность (%)",
	PAINT: "Рисуйте касанием или движением пальца даже на паузе. Чтобы рисовать только вручную, задайте ноль кругов в секунду.",
	PARAMETERS: "Параметры рисунка",
	RATE: "Кругов в секунду",
	RESET: "Сбросить",
	SATURATION: "Насыщенность (%)",
	SCALE: "Масштаб шума",
	SPEED: "Скорость смены цвета",
	TITLE: "Краски Перлина"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
