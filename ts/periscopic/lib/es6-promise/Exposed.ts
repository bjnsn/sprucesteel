import {Promise} from 'es6-promise';

/**
 * A Class that exposes the resolve/reject methods of a promise
 */
export default class ExposedPromise<T> {
	public promise: Promise<T>;
	public resolve: {(val?: T): void};
	public reject: {(val?: any): void};

	constructor() {
		this.promise = new Promise((resolve, reject) => {
			this.resolve = resolve;
			this.reject = reject;
		});
	}
}
