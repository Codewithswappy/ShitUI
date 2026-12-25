import type { Catalog } from '../catalog';
import { search, summary, tips } from './search';
import { checkSetup } from './setup';
import { applyBrandAccentColor, colorProps } from './theme';
import * as schemas from '../schemas';

function result(value: object) {
  // Keep the original text payload for clients that ignore structuredContent.
  return { content: [{ type: 'text', text: JSON.stringify(value) }], structuredContent: value };
}
const fail = (text: string) => ({ content: [{ type: 'text', text }], isError: true });
const missing = 'Unknown ShitUI component. Use search_components to find its registry name.';

export async function callTool(name: string, args: unknown, catalog: Catalog) {
  switch (name) {
    case 'list_components': {
      const { category } = schemas.ListComponentsArgsSchema.parse(args);
      const { items } = await catalog.index();
      const components = (category ? search(items, category) : items).map(summary);
      return result({ count: components.length, components });
    }
    case 'search_components': {
      const { query, limit } = schemas.SearchComponentsArgsSchema.parse(args);
      const matches = search((await catalog.index()).items, query)
        .slice(0, limit)
        .map(summary);
      return result({ query, matches });
    }
    case 'get_component': {
      const input = schemas.GetComponentArgsSchema.parse(args);
      const item = await catalog.find(input.name);
      if (!item) return fail(missing);
      const component = await catalog.component(item.name);
      if (!component) return fail(missing);
      const adapted =
        input.accentColor && applyBrandAccentColor(component.files, input.accentColor);
      const suggestedProps = input.accentColor && colorProps(item.name, input.accentColor);
      const themeApplied = adapted
        ? {
            accentColor: input.accentColor!.toLowerCase(),
            replacements: adapted.replacements,
            applied: adapted.replacements > 0,
            suggestedProps,
            note: suggestedProps
              ? 'Use suggestedProps after installation. Check text contrast in both themes.'
              : adapted.replacements
                ? 'The returned files include these edits. Apply the diff after the CLI installs the original component.'
                : 'No supported accent tokens found. Source unchanged. Check the documented styling props.',
          }
        : undefined;
      return result({
        ...component,
        docsUrl: item.docsUrl,
        cliCommand: item.cliCommand,
        files: adapted ? adapted.files : component.files,
        themeApplied,
      });
    }
    case 'get_component_docs': {
      const input = schemas.GetComponentDocsArgsSchema.parse(args);
      const text = await catalog.docs(input.name);
      return text ? { content: [{ type: 'text', text }] } : fail(missing);
    }
    case 'recommend_stack': {
      const { goal, maxItems } = schemas.RecommendStackArgsSchema.parse(args);
      const recommended = search((await catalog.index()).items, goal, true)
        .slice(0, maxItems)
        .map(summary);
      return result({ goal, recommended, integrationNotes: tips(goal) });
    }
    case 'check_project_setup': {
      const input = schemas.CheckProjectSetupArgsSchema.parse(args);
      const item = input.name ? await catalog.find(input.name) : undefined;
      if (input.name && !item) return fail(missing);
      return result(
        checkSetup((await catalog.index()).items, item, input.dependencies, input.tailwindVersion)
      );
    }
    case 'whats_new': {
      const { limit } = schemas.WhatsNewArgsSchema.parse(args);
      const releases = (await catalog.changelog()).versions.slice(0, limit);
      return result({ changelogUrl: 'https://shitui.in/changelog', releases });
    }
    default:
      return fail('Unknown tool. Use tools/list to discover supported tools.');
  }
}
