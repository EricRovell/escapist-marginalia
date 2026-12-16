const tEn = {
	APERTURE_NUMBER: "Aperture number",
	DIAPHRAGM_ANGLE: "Diaphragm blade angle",
	F_NUMBER: "f-number",
	F_STOP: "f-stop",
	NEXT_F_STOP: "Next f-stop",
	PREV_F_STOP: "Previous f-stop",
	PROGRESSION: "Progression",
	STEP: "Step",
	TITLE_DIAPHRAGM: "The diaphragm",
	TITLE_DIAPHRAGM_F_STOP: "The f-stop effect on the diaphragm",
	TITLE_F_STOPS: "f-stops scale",
	TITLE_F_STOPS_STEPS: "Intermediate f-stops",
	VALUE: "Value"
} as const;

const tRu = {
	APERTURE_NUMBER: "Диафрагменное число",
	DIAPHRAGM_ANGLE: "Угол поворота лепестка",
	F_NUMBER: "f-число",
	F_STOP: "f-стоп",
	NEXT_F_STOP: "Следующий f-стоп",
	PREV_F_STOP: "Предыдущий f-стоп",
	PROGRESSION: "Прогрессия",
	STEP: "Шаг",
	TITLE_DIAPHRAGM: "Механизм диафрагмы",
	TITLE_DIAPHRAGM_F_STOP: "F-стоп на примере диафрагмы",
	TITLE_F_STOPS: "Шкала f-стоп",
	TITLE_F_STOPS_STEPS: "Промежуточные значения шкалы f-стоп",
	VALUE: "Значение"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
