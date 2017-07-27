
export default class Strings {

	/**
	 * Pluralize
	 */
	static pluralize(count: number, singular: string, plural?: string): string {
		const isPlural = count !== 1;

		if (isPlural && !plural) {
			const idx = Math.max(0, singular.length - 2);
			const parts = [singular.slice(0, idx), singular.slice(idx)];
        	plural = parts[1] == 'y' ? parts[0] + 'ies' : singular + 's';
     	}

     	return (isPlural ? plural : singular);
	}
}
