

declare var window: any;

class ShallowImmutableArray{
	static createFrom<T>(arr: Array<T>): IShallowImmutableArray<T> {
		arr = arr.slice(0);
		if (!(window.Proxy && typeof window.Proxy === 'function')) {
			return arr;
		}

		function err() {
			throw 'Array should not be mutated';
		}

		let p = new window.Proxy(arr, {
			// this can't be caught by interface, so through an error
			set: err,

			// these should be caught by interface
			// if typing is maintained
			push: err,
			pop: err,
			reverse: err,
			shift: err,
			sort: err,
			splice: err,
			unshift: err
		});

		return p as IShallowImmutableArray<T>;
	}
}

export = ShallowImmutableArray;

