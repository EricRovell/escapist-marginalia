import { createContext, createStore, type ParentProps, reconcile, useContext } from "solid-js";

// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- Exclude functions to match Solid's plain createStore overload.
export function createModelContext<Model extends object>(defaultModel: Exclude<Model, Function>) {
	function getDefaultModel() {
		return structuredClone(defaultModel);
	}

	function createState() {
		const [ model, setModel ] = createStore<Model>(getDefaultModel());

		function resetModel() {
			setModel(reconcile(getDefaultModel()));
		}

		return {
			model,
			resetModel,
			setModel
		};
	}

	const ModelContext = createContext<ReturnType<typeof createState>>();

	function ModelProvider(props: ParentProps) {
		const state = createState();

		return (
			<ModelContext value={state}>
				{props.children}
			</ModelContext>
		);
	}

	function useModel() {
		return useContext(ModelContext);
	}

	return {
		ModelProvider,
		useModel
	};
}
