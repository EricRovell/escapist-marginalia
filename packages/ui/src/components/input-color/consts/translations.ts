const tEn = {
	BRIGHTNESS: "Brightness",
	CANCEL: "Cancel",
	COLOR_AREA: "Saturation and brightness",
	CURRENT_COLOR: "Current color",
	HEADER: "Choose a color",
	HUE: "Hue",
	NEW_COLOR: "New color",
	OPACITY: "Opacity",
	SATURATION: "Saturation",
	SELECT: "Select"
} as const;

const tRu = {
	BRIGHTNESS: "Яркость",
	CANCEL: "Отмена",
	COLOR_AREA: "Насыщенность и яркость",
	CURRENT_COLOR: "Текущий цвет",
	HEADER: "Выберите цвет",
	HUE: "Оттенок",
	NEW_COLOR: "Новый цвет",
	OPACITY: "Непрозрачность",
	SATURATION: "Насыщенность",
	SELECT: "Выбрать"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
