
/**
* Utilities for operators missing in Typescript / Javascipt.
* @author brett@periscopic.com
*/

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
	static elvis<T1>(p1: T1): T1 ;
	static elvis<T1, T2>(p1: T1, p2: (a: T1) => T2): T2 ;
	static elvis<T1, T2, T3>(p1: T1, p2: (a: T1) => T2, p3: (a: T2) => T3): T3 ;
	static elvis<T1, T2, T3, T4>(p1: T1, p2: (a: T1) => T2, p3: (a: T2) => T3, p4: (a: T3) => T4): T4 ;
	static elvis<T1, T2, T3, T4, T5>(p1: T1, p2: (a: T1) => T2, p3: (a: T2) => T3, p4: (a: T3) => T4, p5: (a: T4) => T5): T5 ;
	static elvis(val, ...rest) {
		return rest.reduce((memo, fn) => {
			return (
				(memo === undefined || memo === null)
				? memo
				: fn(memo)
			);
		}, val);
	}
}
