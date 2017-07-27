import CancelablePromise from './Cancelable';

/**
 * Load a component into typescript allowing webpack breakpoints
 * Example

   constructor() {
	   super()
	   this.loader = new ComponentLoader<typeof MyComponent>(function(cb) {
				require.ensure(['../../MyComponent'], () => {
					cb(require('../../MyComponent'));
				}, 'ComponentName');
		});
	}

	componentDidMount() {
		this.loader.load().then(() => {
			this.setState({MyComponent: this.loader.get()}); // rerender
		});
	}

	componentWilUnmount() {
		this.loader.load().cancel();
	}

	render() {
		const = {MyComponent} = this.state;

		if (MyComponent) {
			return <MyComponent />;
		} else {
			return null;
		}
	}
 */




interface ICallbackMethod<T> {
	(value?: T): void;
}

interface ILoadMethod<T> {
	(cb: ICallbackMethod<T>): void;
}

export default class ComponentLoader<T> {
	private loaded: boolean = false;
	private module: T;
	private promise: CancelablePromise<T>;
	constructor(private loadIt: ILoadMethod<T>) {}

	isLoaded() {
		return this.loaded;
	}

	get() {
		return this.module;
	}

	load() {
		return this.promise = this.promise || new CancelablePromise<T>((resolve, reject) => {
			//load
			this.loadIt((val: T) => {
				//loaded
				this.module = val;
				this.loaded = true;
				resolve(this.module);
			});
		});
	}
}

