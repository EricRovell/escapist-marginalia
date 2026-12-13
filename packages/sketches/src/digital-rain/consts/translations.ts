const tEn = {
	BACKGROUND: "Background",
	BEHAVIOR: "Behavior",
	COLOR: "Color",
	DEPTH: "Depth",
	DIGITS: "Digits",
	DISTRIBUTED: "Distributed",
	GENERAL: "General",
	KATAKANA: "Katakana",
	MATH: "Math symbols",
	PARAMETERS: "Digital Rain parameters",
	RANDOM_COLORS: "Random Colors",
	RESET: "Reset",
	SCALE: "Scale",
	SYMBOLS: "Symbols",
	TITLE: "Digital Rain",
	UPPERCASE: "Uppercase Letters"
} as const;

const tRu = {
	BACKGROUND: "Фон",
	BEHAVIOR: "Поведение",
	COLOR: "Цвет",
	DEPTH: "Глубина",
	DIGITS: "Цифры",
	DISTRIBUTED: "Распределённость",
	GENERAL: "Общее",
	KATAKANA: "Катакана",
	MATH: "Математические обозначения",
	PARAMETERS: "Параметры цифрового дождя",
	RANDOM_COLORS: "Случайные цвета",
	RESET: "Сбросить",
	SCALE: "Масштаб",
	SYMBOLS: "Символы",
	TITLE: "Цифровой дождь",
	UPPERCASE: "Заглавные буквы"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
