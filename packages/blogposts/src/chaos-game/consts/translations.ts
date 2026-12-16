const tEn = {
	CHAOS_GAME: "Chaos Game",
	GENERATE: "Generate",
	LAST: "Forbidden offsets from the last vertex",
	MAKE_MOVE: "Make a move",
	MAKE_MOVE_100: "Make 100 moves",
	NEXT: "Next page",
	NUMBER_OF_SIDES: "Number of sides",
	PAGE: "Page",
	PENULTIMATE: "Forbidden offsets from the penultimate vertex",
	PREVIOUS: "Previous page",
	RESET: "Reset",
	RULES: [
		"Vertex cannot be chosen twice.",
		"Vertex cannot be the preceding neighbor.",
		"Vertex cannot be at the same diagonal."
	],
	SHOW_PATHS: "Show paths",
	SHOW_POINTS: "Show points",
	STEP_COUNT: "Step count",
	STEP_FACTOR: "Step factor",
	STEP_VALUE: "Step value",
	TITLE_DENSITY: "Random points density map towards polygon vertices",
	TITLE_RANDOM: "Randomly Restricted Chaos Game Generator",
	TITLE_RULES: "Chaos Game step-by-step rules demonstration",
	TITLE_SQUARE: "Square Chaos Game vertex restrictions",
	TITLE_STEPS: "The step value Chaos Game rule effect",
	TITLE_SUBSETS: "Restricted Chaos Game Results"
} as const;

const tRu = {
	CHAOS_GAME: "Игра Хаоса",
	GENERATE: "Генерировать",
	LAST: "Запрещённые расстояния от последней вершины",
	MAKE_MOVE: "Сделать ход",
	MAKE_MOVE_100: "Сделать 100 ходов",
	NEXT: "Следующая страница",
	NUMBER_OF_SIDES: "Количество сторон многоугольника",
	PAGE: "Страница",
	PENULTIMATE: "Запрещённые расстояния от предпоследней вершины",
	PREVIOUS: "Предыдущая страница",
	RESET: "Сбросить",
	RULES: [
		"Вершина не может быть выбрана два раза подряд.",
		"Нельзя выбрать предыдущую по порядку соседнюю вершину.",
		"Следующая вершина не может быть на той же диагонали."
	],
	SHOW_PATHS: "Показать путь",
	SHOW_POINTS: "Показать точки",
	STEP_COUNT: "Число шагов",
	STEP_FACTOR: "Фактор шага",
	STEP_VALUE: "Величина шага",
	TITLE_DENSITY: "Области плотности случайных точек для различных вершин многоугольника",
	TITLE_RANDOM: "Генератор случайных ограничений Игры Хаоса",
	TITLE_RULES: "Пошаговая демонстрация правил Игры Хаоса",
	TITLE_SQUARE: "Ограничения в случайном выборе вершин квадрата в Игре Хаоса",
	TITLE_STEPS: "Влияние величины шага на Игру Хаоса",
	TITLE_SUBSETS: "Ограниченная Игра Хаоса в выборе случайных вершин"
} as const satisfies { [Key in keyof typeof tEn]: Key extends "RULES" ? readonly string[] : string };

export const translations = {
	en: tEn,
	ru: tRu
};
