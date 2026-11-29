import { CollectionRule, LegacyCollectionRule, RuleMap } from './types';

// Deliberately unchanged across two renames of the plugin: this key is the only
// thing tying a user to the rules they already saved, so it stays whatever the
// very first release wrote, whatever the plugin ends up being called.
const STORAGE_KEY = 'collection-filter-rules';

function asIdList(value: unknown): string[] {
	if (!Array.isArray(value)) return [];
	return value.filter((id): id is string => typeof id === 'string' && id.length > 0);
}

/**
 * Rules used to hold a single `mode` with one list of sources, so picking a
 * collection in one bucket silently discarded whatever the other held. They now
 * hold both lists at once; anything written by an older version is converted on
 * read, and rewritten in the new shape the next time a rule is saved.
 */
function normalise(value: unknown): CollectionRule | null {
	if (!value || typeof value !== 'object') return null;

	const legacy = value as Partial<LegacyCollectionRule>;
	if (typeof legacy.mode === 'string' && Array.isArray(legacy.sourceIds)) {
		const sources = asIdList(legacy.sourceIds);
		if (sources.length === 0) return null;
		return legacy.mode === 'include' ? { include: sources, exclude: [] } : { include: [], exclude: sources };
	}

	const current = value as Partial<CollectionRule>;
	const rule: CollectionRule = { include: asIdList(current.include), exclude: asIdList(current.exclude) };
	return rule.include.length || rule.exclude.length ? rule : null;
}

export function loadRules(): RuleMap {
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return {};
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed !== 'object') return {};

		const rules: RuleMap = {};
		for (const [collectionId, value] of Object.entries(parsed)) {
			const rule = normalise(value);
			if (rule) rules[collectionId] = rule;
		}
		return rules;
	} catch (error) {
		console.error('[Advanced sorting] Failed to load rules:', error);
		return {};
	}
}

export function saveRules(rules: RuleMap): void {
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
	} catch (error) {
		console.error('[Advanced sorting] Failed to save rules:', error);
	}
}
