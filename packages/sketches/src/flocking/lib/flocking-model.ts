import { createModelContext } from "sketch";

import { DEFAULT_MODEL } from "../consts";

export const { ModelProvider, useModel } = createModelContext(DEFAULT_MODEL);
