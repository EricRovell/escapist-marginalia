const tEn = {
	CAPTURED_IMAGE: "Captured image",
	COMPARABLE: "Sensor size",
	CROP_FACTOR: "Crop factor",
	CROP_FACTOR_EQ: "Crop factor equivalent",
	FOCAL_LENGTH: "Focal length",
	FOCAL_LENGTH_EQ: "Focal length equivalent",
	IMAGE_CIRCLE: "Lens projection",
	LENGTH_UNIT: "mm",
	PARAMETERS: "Parameters",
	PHOTO: "A brown cat with golden eyes",
	RAYS: "Light rays converging at the focal point and reaching the sensor",
	REFERENCE: "Reference sensor size",
	SIZE: "Sensor size",
	TITLE_CROP_FACTOR_COMPARISON: "Different manufactures common crop-factor comparison",
	TITLE_EQUIVALENT_FOCAL_LENGTH: "Equivalent Focal Length",
	TITLE_FIELD_OF_VIEW_COMPARISON: "Smaller sensor and resulting field of view",
	TITLE_SENSOR_PROJECTION: "Sensor projection"
} as const;

const tRu = {
	CAPTURED_IMAGE: "Снимок",
	COMPARABLE: "Размер сенсора",
	CROP_FACTOR: "Величина кроп-фактора",
	CROP_FACTOR_EQ: "Эквивалентное значение кроп-фактора",
	FOCAL_LENGTH: "Фокусное расстояние",
	FOCAL_LENGTH_EQ: "Эквивалентное фокусное расстояние",
	IMAGE_CIRCLE: "Проекция объектива",
	LENGTH_UNIT: "мм",
	PARAMETERS: "Параметры",
	PHOTO: "Коричневый кот с золотистыми глазами",
	RAYS: "Лучи света сходятся в фокусе и попадают на сенсор",
	REFERENCE: "Эталонный размер",
	SIZE: "Размер сенсора",
	TITLE_CROP_FACTOR_COMPARISON: "Сравнение кроп-факторов различных производителей",
	TITLE_EQUIVALENT_FOCAL_LENGTH: "Эквивалентное фокусное расстояние",
	TITLE_FIELD_OF_VIEW_COMPARISON: "Поле обзора при использовании сенсора меньших размеров",
	TITLE_SENSOR_PROJECTION: "Проекция света на сенсор"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
