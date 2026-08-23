export type FilterMode = 'include' | 'exclude';

/**
 * A rule attached to one target (dynamic) collection.
 *
 * Both lists apply at once: a game is kept when it belongs to at least one of
 * the included collections, unless it also belongs to an excluded one. An empty
 * `include` means "start from everything the collection's own filter matched"
 * rather than "keep nothing", so exclusions work on their own.
 */
export interface CollectionRule {
	include: string[];
	exclude: string[];
}

/** The shape written by versions up to 1.1.2, still read for migration. */
export interface LegacyCollectionRule {
	mode: FilterMode;
	sourceIds: string[];
}

/** All rules, keyed by the id of the collection they apply to. */
export type RuleMap = Record<string, CollectionRule>;

export interface CollectionInfo {
	id: string;
	name: string;
	isDynamic: boolean;
}

export function emptyRule(): CollectionRule {
	return { include: [], exclude: [] };
}

export function ruleIsEmpty(rule: CollectionRule | undefined): boolean {
	return !rule || (rule.include.length === 0 && rule.exclude.length === 0);
}
