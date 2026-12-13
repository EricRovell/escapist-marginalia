const tEn = {
	BACKGROUND: "Background color",
	FIELD: "Field",
	GAP_FREQUENCY: "Frequency",
	GAPS: "Gaps",
	PARAMETERS: "Geometric Hive parameters",
	PARTICLE_GAP: "Gap size",
	PARTICLE_SIZE: "Size",
	PARTICLE_SPEED_BASE: "Base speed",
	PARTICLES: "Particles",
	RESET: "Reset",
	TITLE: "Geometric Hive"
} as const;

const tRu = {
	BACKGROUND: "Цвет фона",
	FIELD: "Поле",
	GAP_FREQUENCY: "Частота",
	GAPS: "Пустоты",
	PARAMETERS: "Параметры геометрического улья",
	PARTICLE_GAP: "Интервал",
	PARTICLE_SIZE: "Размер",
	PARTICLE_SPEED_BASE: "Пороговая скорость",
	PARTICLES: "Частицы",
	RESET: "Сбросить",
	TITLE: "Геометрический улей"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
