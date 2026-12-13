const tEn = {
	CANCEL: "Cancel",
	HEADER: "Choose a color",
	HUE: "Hue",
	LIGHTNESS: "Lightness",
	OPACITY: "Opacity",
	SATURATION: "Saturation",
	SELECT: "Select"
} as const;

const tRu = {
	CANCEL: "Отмена",
	HEADER: "Выберите цвет",
	HUE: "Оттенок",
	LIGHTNESS: "Светлость",
	OPACITY: "Прозрачность",
	SATURATION: "Насыщенность",
	SELECT: "Выбрать"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
