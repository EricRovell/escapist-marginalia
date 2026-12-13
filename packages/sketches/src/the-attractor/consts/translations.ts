const tEn = {
	ATTRACTORS: "Attractors",
	COUNT: "Count",
	FIELD: "Field",
	LIFETIME: "Lifetime",
	PARAMETERS: "The Attractor parameters",
	PARTICLES: "Particles",
	RESET: "Reset",
	TITLE: "The Attractor"
} as const;

const tRu = {
	ATTRACTORS: "Аттракторы",
	COUNT: "Количество",
	FIELD: "Поле",
	LIFETIME: "Время жизни",
	PARAMETERS: "Параметры аттрактора",
	PARTICLES: "Частицы",
	RESET: "Сбросить",
	TITLE: "Аттрактор"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
