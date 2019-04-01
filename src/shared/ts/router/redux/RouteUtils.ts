import AsapPromise, { AsapThenable } from '../AsapPromise';
/**
 * Asynchronous functional utils.
 **/

export default class RouteUtils {
	static reduce<T, U>(
		arr: T[],
		iterator: {
			(
				accumulator: U,
				currentValue: T,
				currentIndex?: number,
				array?: T[]
			): U | AsapThenable<U>;
		},
		initialValue: U
	) {
		return new AsapPromise<U>((resolve, reject) => {
			let idx = 0;

			function step(accumulator: U) {
				if (idx < arr.length) {
					AsapPromise.resolve(
						iterator(accumulator, arr[idx], idx++, arr)
					).then(step, reject);
				} else {
					resolve(accumulator);
				}
			}

			step(initialValue);
		});
	}
}
