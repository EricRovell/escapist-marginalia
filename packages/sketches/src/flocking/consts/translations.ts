const tEn = {
	ALIGNMENT: "Alignment",
	APPEARANCE: "Appearance",
	BEHAVIOR: "Behavior",
	BOIDS: "Boids",
	BOUND: "Bound",
	COHESION: "Cohesion",
	PARAMETERS: "Flocking parameters",
	PERCEPTION: "Perception",
	PERCEPTION_APPEARANCE: "Show perception",
	QTREE: "Quad Tree",
	QTREE_APPEARANCE: "Show Quad Tree",
	QTREE_OPTIMIZATION: "Quad Tree optimization",
	RESET: "Reset",
	SCALE: "Scale",
	SEPARATION: "Separation"
} as const;

const tRu = {
	ALIGNMENT: "Выравнивание курса",
	APPEARANCE: "Внешний вид",
	BEHAVIOR: "Поведение",
	BOIDS: "Существа",
	BOUND: "Границы",
	COHESION: "Группировка",
	PARAMETERS: "Параметры стаи",
	PERCEPTION: "Чутьё",
	PERCEPTION_APPEARANCE: "Отображать чутьё",
	QTREE: "Quad Tree",
	QTREE_APPEARANCE: "Отображать Quad Tree",
	QTREE_OPTIMIZATION: "Quad Tree оптимизация",
	RESET: "Сбросить",
	SCALE: "Размер",
	SEPARATION: "Отталкивание"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
