/**
 * Utilities for operators missing in Typescript / Javascipt.
 * @author brett@periscopic.com
 */

export type Result<T> = T | { (): T };

function isResultFn<T>(r: Result<T>): r is { (): T } {
	return typeof r === 'function';
}

// http://ideasintosoftware.com/typescript-advanced-tricks/

export type Diff<
	T extends string | number | symbol,
	U extends string | number | symbol
> = ({ [P in T]: P } & { [P in U]: never } & { [x: string]: never })[T];

export type Omit<T, K extends keyof T> = Pick<T, Diff<keyof T, K>>;

export default class Ops {
	/**
	 * Standin for the existential 'elvis' operator
	 * until specificied by ES7 (hopefully) & implemented in
	 * typescript.
	 * See: https://github.com/Microsoft/TypeScript/issues/16
	 * Also: https://en.wikipedia.org/wiki/Elvis_operator
	 * example:
	 * // instead of
	 * // console.log(item?.y?.z)
	 * // where item or y could be undefined
	 * console.log(Ops.elvis(item, i=>i.y, i=>i.z));
	 */
	static elvis<T1>(p1: T1): T1;
	static elvis<T1, T2>(p1: T1, p2: (a: T1) => T2): T2;
	static elvis<T1, T2, T3>(p1: T1, p2: (a: T1) => T2, p3: (a: T2) => T3): T3;
	static elvis<T1, T2, T3, T4>(
		p1: T1,
		p2: (a: T1) => T2,
		p3: (a: T2) => T3,
		p4: (a: T3) => T4
	): T4;
	static elvis<T1, T2, T3, T4, T5>(
		p1: T1,
		p2: (a: T1) => T2,
		p3: (a: T2) => T3,
		p4: (a: T3) => T4,
		p5: (a: T4) => T5
	): T5;
	static elvis(val, ...rest) {
		for (let i = 0, l = rest.length; i < l; ++i) {
			if (val === undefined || val === null) {
				return undefined;
			} else {
				val = rest[i](val);
			}
		}

		return val;
	}

	/**
	 * Get the result of a value (executes if a function, otherwise returns value).
	 *
	 * example:
	 * var r1 = 'hello';
	 * var r2 = (() => 'world');
	 * console.log(Ops.result(r1)); // 'hello'
	 * console.log(Ops.result(r2)); // 'world'
	 */
	static result<T>(r: Result<T>): T {
		if (isResultFn(r)) {
			return r();
		}

		return r;
	}

	/**
	 * Remove properties from a copy of an object.
	 *
	 * example:
	 * const obj = { a: 1, b: 2, c: 'x', d: 'z', e: 5 };
	 * const obj2 = Ops.omit(obj, 'a', 'b', 'e'); // {c: 'x', d: 'z'}
	 */
	static omit<T extends Object, K extends keyof T>(
		source: T,
		...cull: K[]
	): Omit<T, K> {
		return cull.reduce(
			(o, x) => {
				delete o[x];
				return o;
			},
			{ ...(source as any) }
		);
	}

	static pick<T extends Object, K extends keyof T>(
		source: T,
		...picks: K[]
	): Pick<T, K> {
		return picks.reduce((o, x) => {
			o[x] = source[x];
			return o;
		}, {} as any);
	}

	/**
	 *
	 */
	static mapToDict<T, U>(
		arr: T[],
		getValue: { (val: T, index: number, array: T[]): U },
		getKey: { (val: T, index: number, array: T[]): string }
	) {
		return arr.reduce((memo, val, index) => {
			memo[getKey(val, index, arr)] = getValue(val, index, arr);
			return memo;
		}, {} as { [key: string]: U });
	}
}
