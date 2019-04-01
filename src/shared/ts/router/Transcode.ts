export default class Transcode {
	/**
	 * An encoder that converts a boolean value to a string.
	 *
	 * @param  {boolean} val
	 * @param  {Object} state Context
	 * @return {string}
	 */
	static encodeBoolean(val: boolean /*, state?: any*/) {
		return val ? '1' : '0';
	}

	/**
	 * An decoder that converts a string back to a boolean value.
	 *
	 * @param  {string} val
	 * @param  {Object} state Context
	 * @return {boolean}
	 */
	static decodeBoolean(val: string /*, state?: any*/) {
		return val === '1';
	}

	static decodeInt(val: string /*, state?: any*/): number {
		let num = parseInt(val, 10);

		if (!isNaN(num)) {
			return num;
		}

		// default
		return undefined;
	}

	static encodeInt(val: number /*, state?: any*/): string {
		if (val === undefined || val === null) {
			return '';
		}
		return val.toString();
	}

	static decodeString(val: string): string {
		return val;
	}

	static encodeString(val: string): string {
		if (val === undefined || val === null) {
			return '';
		}
		return val;
	}

	// TODO: figure out type constraints for enums
	// see: https://github.com/Microsoft/TypeScript/issues/2491
	static createEnumStringEncoder<ENM>(anEnum: any) {
		return function(val: any /*, state?: any*/): string {
			return anEnum[val] || '';
		};
	}

	static createEnumStringDecoder<ENM>(anEnum: any) {
		return function(val: string /*, state?: any*/): ENM {
			let num = anEnum[val];
			if (!isNaN(num) && anEnum[num] !== undefined) {
				return (num as any) as ENM;
			}

			// default
			return undefined;
		};
	}

	static createEnumIntEncoder<ENM>(anEnum: any) {
		return function(val: ENM /*, state?: any*/): string {
			if (val === undefined || val === null) {
				return '';
			}
			return ((val as any) as number).toString();
		};
	}

	static createEnumIntDecoder<ENM>(anEnum: any) {
		return function(val: string /*, state?: any*/): ENM {
			let num = Transcode.decodeInt(val /*, state*/);

			if (anEnum[num] !== undefined) {
				return (num as any) as ENM;
			}

			// default
			return undefined;
		};
	}
}
