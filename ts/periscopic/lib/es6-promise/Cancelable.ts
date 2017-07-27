import {Promise} from 'es6-promise';


// from es6-promise typing
interface Thenable<T> {
    then<U>(onFulfilled?: (value: T) => U | Thenable<U>, onRejected?: (error: any) => U | Thenable<U>): Thenable<U>;
    then<U>(onFulfilled?: (value: T) => U | Thenable<U>, onRejected?: (error: any) => void): Thenable<U>;
}

interface TResolve<T> {
	(value?: T | Thenable<T>): void;
}

interface TReject {
	(error?: any); void;
}

interface TCallback<T> {
	(resolve: TResolve<T>, reject: TReject): void;
}


// typeguard
function isPromise<T>(targ: Promise<T> | TCallback<T>): targ is Promise<T> {
	const p = targ as Promise<T>;
	return p && Boolean(p.then) && Boolean(p.catch);
}


/**
 * A promise that is cancelable. Takes either
 * an existing promise or same arguments as a normal promise.
 */
export default class CancelablePromise<T> extends Promise<T> {
	private canceled: boolean = false;
	private prevPromise: CancelablePromise<any>;

	constructor(targ:  TCallback<T> | Promise<T>) {
		super((resolve, reject) => {
			// raw promise
			let promise: Promise<T>;

			if (isPromise<T>(targ)) {
				promise = targ;
			} else {
				promise = new Promise(targ);
			}

			// wrap the promise
			promise.then((val) => {
				this.prevPromise = null;
				this.canceled ? reject({isCanceled: true}) : resolve(val)
			});

			promise.catch((error) => {
				this.prevPromise = null;
				this.canceled ? reject({isCanceled: true}) : reject(error)
			});
		});
	}

	/**
	 * Cancels this promise.
	 * Conditionally propagate cancelation to promise(s) that generated this promise via then() chaining.
	 */
	cancel(shouldPropagate: boolean | {(cp: CancelablePromise<any>): boolean} = true) {
		this.canceled = true;

		if (this.prevPromise) {
			let propagate: boolean;

			if (typeof shouldPropagate === 'function') {
				propagate = shouldPropagate(this.prevPromise)
			} else {
				propagate = shouldPropagate;
			}

			if (propagate) {
				this.prevPromise.cancel(shouldPropagate);
				this.prevPromise = null;
			}
		}
	}

	then<U>(onFulfilled?: (value: T) => U | Thenable<U>, onRejected?: (error: any) => U | Thenable<U>): CancelablePromise<U> {

		const p = CancelablePromise.toCancelable(
			super.then(onFulfilled, onRejected)
		);

		p.prevPromise = this;
		return p;
	}


	static resolve<T1>(value?: T1 | Thenable<T1>): CancelablePromise<T1> {
		return new CancelablePromise(Promise.resolve(value));
	}

	static reject(error: any): CancelablePromise<any>;
	static reject<T1>(error: T1): CancelablePromise<T1>;

	static reject(error) {
		return new CancelablePromise(Promise.reject(error));
	}

	static all<T1, T2, T3, T4, T5, T6, T7, T8, T9, T10>(values: [T1 | Thenable<T1>, T2 | Thenable<T2>, T3 | Thenable<T3>, T4 | Thenable <T4>, T5 | Thenable<T5>, T6 | Thenable<T6>, T7 | Thenable<T7>, T8 | Thenable<T8>, T9 | Thenable<T9>, T10 | Thenable<T10>]): CancelablePromise<[T1, T2, T3, T4, T5, T6, T7, T8, T9, T10]>;
	static all<T1, T2, T3, T4, T5, T6, T7, T8, T9>(values: [T1 | Thenable<T1>, T2 | Thenable<T2>, T3 | Thenable<T3>, T4 | Thenable <T4>, T5 | Thenable<T5>, T6 | Thenable<T6>, T7 | Thenable<T7>, T8 | Thenable<T8>, T9 | Thenable<T9>]): CancelablePromise<[T1, T2, T3, T4, T5, T6, T7, T8, T9]>;
    static all<T1, T2, T3, T4, T5, T6, T7, T8>(values: [T1 | Thenable<T1>, T2 | Thenable<T2>, T3 | Thenable<T3>, T4 | Thenable <T4>, T5 | Thenable<T5>, T6 | Thenable<T6>, T7 | Thenable<T7>, T8 | Thenable<T8>]): CancelablePromise<[T1, T2, T3, T4, T5, T6, T7, T8]>;
    static all<T1, T2, T3, T4, T5, T6, T7>(values: [T1 | Thenable<T1>, T2 | Thenable<T2>, T3 | Thenable<T3>, T4 | Thenable <T4>, T5 | Thenable<T5>, T6 | Thenable<T6>, T7 | Thenable<T7>]): CancelablePromise<[T1, T2, T3, T4, T5, T6, T7]>;
    static all<T1, T2, T3, T4, T5, T6>(values: [T1 | Thenable<T1>, T2 | Thenable<T2>, T3 | Thenable<T3>, T4 | Thenable <T4>, T5 | Thenable<T5>, T6 | Thenable<T6>]): CancelablePromise<[T1, T2, T3, T4, T5, T6]>;
    static all<T1, T2, T3, T4, T5>(values: [T1 | Thenable<T1>, T2 | Thenable<T2>, T3 | Thenable<T3>, T4 | Thenable <T4>, T5 | Thenable<T5>]): CancelablePromise<[T1, T2, T3, T4, T5]>;
    static all<T1, T2, T3, T4>(values: [T1 | Thenable<T1>, T2 | Thenable<T2>, T3 | Thenable<T3>, T4 | Thenable <T4>]): CancelablePromise<[T1, T2, T3, T4]>;
    static all<T1, T2, T3>(values: [T1 | Thenable<T1>, T2 | Thenable<T2>, T3 | Thenable<T3>]): CancelablePromise<[T1, T2, T3]>;
    static all<T1, T2>(values: [T1 | Thenable<T1>, T2 | Thenable<T2>]): CancelablePromise<[T1, T2]>;
    static all<T1>(values: (T1 | Thenable<T1>)[]): CancelablePromise<T1[]>;

	static all(values) {
		return new CancelablePromise(Promise.all(values));
	}

	static race<T1>(promises: (T1 | Thenable<T1>)[]): CancelablePromise<T1> {
		return new CancelablePromise(Promise.race(promises));
	}

	/**
	 * Wrap promise as a cancelable promise if not already one.
	 */
	static toCancelable<U>(p: Promise<U>): CancelablePromise<U> {
		if (p instanceof CancelablePromise) {
			return p;
		}

		return new CancelablePromise(p);
	}
}
