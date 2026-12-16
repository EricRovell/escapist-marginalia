const tEn = {
	ADD_100: "100 random points",
	ADD_HINT: "Touch to add points, or use the arrow keys and Enter",
	ALL_OBJECTS: "Comparing one object with all eight others",
	BOUNDARY: "Boundary type",
	CELLS: "Cells",
	CIRCLE: "Circle",
	COMPARE_CLOSEST: "Compare closest",
	DEPTH: "Depth",
	HEIGHT: "Height",
	MATCHES: "Points in range",
	MOVE_HINT: "Drag the area or use the arrow keys to move it",
	NEAR_OBJECTS: "Comparing one object with the four objects inside the circle",
	POINTS: "Points",
	RADIUS: "Radius",
	RECT: "Rectangle",
	RESET: "Reset",
	STRUCTURE: "A root with four quadrants, one of which is subdivided into four more",
	TITLE_DEPTH: "Decomposing the space with quadtree depth",
	TITLE_QUERY: "Querying the quadtree",
	TITLE_VIZ: "Dynamic visualization of the Quadtree",
	TOUCH_TO_ADD: "Touch to add points",
	WIDTH: "Width"
} as const;

const tRu = {
	ADD_100: "100 случайных точек",
	ADD_HINT: "Коснитесь поля, чтобы добавить точки, или используйте стрелки и Enter",
	ALL_OBJECTS: "Сравнение одного объекта со всеми восемью остальными",
	BOUNDARY: "Тип границы",
	CELLS: "Ячейки",
	CIRCLE: "Окружность",
	COMPARE_CLOSEST: "Сравнить ближайших",
	DEPTH: "Глубина",
	HEIGHT: "Высота",
	MATCHES: "Точки в области",
	MOVE_HINT: "Перетащите область или переместите её стрелками",
	NEAR_OBJECTS: "Сравнение одного объекта с четырьмя объектами внутри окружности",
	POINTS: "Точки",
	RADIUS: "Радиус",
	RECT: "Прямоугольник",
	RESET: "Сбросить",
	STRUCTURE: "У корня четыре квадранта, один из которых разделён ещё на четыре",
	TITLE_DEPTH: "Глубина дерева и разбивка плоскости",
	TITLE_QUERY: "Запрос данных дерева из области",
	TITLE_VIZ: "Построение квадратичного дерева",
	TOUCH_TO_ADD: "Коснитесь, чтобы добавить точки",
	WIDTH: "Ширина"
} as const satisfies Record<keyof typeof tEn, string>;

export const translations = {
	en: tEn,
	ru: tRu
};
