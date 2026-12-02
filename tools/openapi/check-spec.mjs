// Spec check for `make generate-api`: openapi.yaml  →  warnings about the parts openapi-typescript silently drops from src/Global/API.ts
// openapi-typescript 7 ignores some JSON Schema keywords: the generated type loses fields or requirements, or becomes `unknown`, without any message. This check lists every such place so the type is fixed by hand in the scope types; it only warns and never fails the generation.
// Usage:
//   node tools/openapi/check-spec.mjs openapi.yaml

import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

/** Keywords openapi-typescript drops, with what the generated type loses. Checked against openapi-typescript 7.13.0: recheck this list and REQUIRED_ONLY when it is updated (7.10.0 added patternProperties, for example). */
const DROPPED = {
  if: 'if/then/else is ignored: the fields and requirements of the then/else branches are missing from the type',
  dependentSchemas: 'dependentSchemas is ignored: the fields it adds are missing from the type',
  dependentRequired: 'dependentRequired is ignored: the fields it makes required stay optional in the type',
  not: 'not is ignored: the excluded shape is still allowed by the type, and a schema with nothing but `not` becomes unknown'
};

/** oneOf/anyOf branches with nothing but `required`, with what the generated type loses. */
const REQUIRED_ONLY = {
  oneOf: 'oneOf has branches with only `required`: they become unknown, so the type loses which fields are required together',
  anyOf: 'anyOf has branches with only `required`: they become unknown, and the whole type collapses to unknown'
};

/** Places already fixed by hand: path in the spec → where the hand-written type lives. Remove an entry once the spec no longer needs it. */
const HANDLED = {
  'components.schemas.AppQueueRequestOperation': 'AppQueueRequestOperation in src/BusyBar/scopes/apps/types.ts',
  'components.schemas.AppQueueResponseItem': 'AppQueueAddResultItem in src/BusyBar/scopes/apps/types.ts',
  'components.schemas.AppQueueCancelRequest': 'AppsQueueCancelParams in src/BusyBar/scopes/apps/types.ts',
  'components.schemas.AppQueueClearRequest': 'AppsQueueCancelParams in src/BusyBar/scopes/apps/types.ts'
};

/** Keys whose values map names to schemas: the names there are data, not keywords. */
const NAME_MAPS = new Set([
  'properties',
  'patternProperties',
  'dependentSchemas',
  '$defs',
  'definitions',
  'schemas',
  'responses',
  'parameters',
  'requestBodies',
  'headers',
  'paths',
  'pathItems',
  'content'
]);

/** Keys holding sample data, which is never a schema. */
const DATA = new Set(['example', 'examples', 'default', 'const', 'enum']);

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/** A oneOf/anyOf branch that only lists required fields, without a type, properties or a reference of its own. */
const isRequiredOnly = (branch) => isObject(branch) && Object.keys(branch).every((key) => key === 'required' || key === 'description');

/**
 * Walks the spec and collects every place with a keyword openapi-typescript drops.
 * @param {unknown} node - The current spec node.
 * @param {string[]} path - Keys from the root to the node.
 * @param {Map<string, string[]>} found - Collected reasons, by the path of the schema they belong to.
 * @param {boolean} [names] - Whether the keys of the node are names (of properties, schemas, media types) rather than keywords.
 */
function walk(node, path, found, names = false) {
  if (Array.isArray(node)) {
    node.forEach((item, index) => walk(item, [...path, String(index)], found));
    return;
  }
  if (!isObject(node)) return;

  const add = (reason) => {
    const key = path.join('.');
    found.set(key, [...(found.get(key) ?? []), reason]);
  };

  for (const [key, value] of Object.entries(node)) {
    if (names) {
      walk(value, [...path, key], found);
      continue;
    }
    if (DATA.has(key)) continue;
    if (key in DROPPED) add(DROPPED[key]);
    if ((key === 'oneOf' || key === 'anyOf') && Array.isArray(value) && value.some(isRequiredOnly)) add(REQUIRED_ONLY[key]);

    walk(value, [...path, key], found, NAME_MAPS.has(key));
  }
}

const file = process.argv[2];
if (!file) {
  console.error('Usage: node tools/openapi/check-spec.mjs <openapi.yaml>');
  process.exit(1);
}

const found = new Map();
walk(parse(readFileSync(file, 'utf8')), [], found);

const unhandled = [...found].filter(([path]) => !(path in HANDLED));
const handled = [...found].filter(([path]) => path in HANDLED);
const stale = Object.keys(HANDLED).filter((path) => !found.has(path));

if (unhandled.length > 0) {
  console.warn(
    `\n⚠️  openapi-typescript drops parts of ${unhandled.length} schema(s) from src/Global/API.ts. Write these types by hand in the scope types, then add them to HANDLED in tools/openapi/check-spec.mjs:`
  );
  for (const [path, reasons] of unhandled) {
    console.warn(`  ${path}`);
    for (const reason of reasons) console.warn(`    - ${reason}`);
  }
}

if (handled.length > 0) {
  console.log(`\nHandled by hand (${handled.length}):`);
  for (const [path] of handled) console.log(`  ${path} → ${HANDLED[path]}`);
}

if (stale.length > 0) {
  console.warn(
    `\n⚠️  These schemas no longer need a hand-written type: check whether it can go back to the generated one, then remove them from HANDLED in tools/openapi/check-spec.mjs:`
  );
  for (const path of stale) console.warn(`  ${path} → ${HANDLED[path]}`);
}
