import * as readModel from '../readModel';
import { defineTool, UNTRUSTED_TEXT_NOTICE } from './toolKit';

export const listCategories = defineTool({
  name: 'listCategories',
  title: 'List categories',
  description:
    'Every category of the household with its id, full name and type, including empty ones. An ' +
    'umbrella holds sub-categories; its own id stands for its "General" (כללי) part. Use an id or ' +
    'the full name when changing the category of an expense. Only categories of type Expense can ' +
    `take expenses; Savings and Income can't. ${UNTRUSTED_TEXT_NOTICE}`,
  inputSchema: {},
  run: async (_args, { workspaceId }) => {
    const entries = await readModel.listCategoryEntries(workspaceId);

    return {
      categories: entries.map(({ id, fullName, type, umbrella, isUmbrella }) => ({
        id,
        name: fullName,
        type,
        umbrella,
        isUmbrella,
      })),
    };
  },
});
