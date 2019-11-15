import RouteConfig from './RouteConfig';
import RouteUtils from './RouteUtils';
import AsapPromise from '../AsapPromise';
//import { extend } from 'lodash-es';
import _ = require('lodash');

function calcRoutePrefix() {
	return process.env.router === 'hash' ? '#' : '/';
}

function calcRouteInfix() {
	return process.env.router === 'hash' ? '&' : '?';
}

export default class StatelessRouterSetup<StoreStateT> {
	private routeConfigs: RouteConfig<StoreStateT, any>[] = [];
	static readonly prefix = calcRoutePrefix();
	static readonly infix = calcRouteInfix();

	public addConfig(config: RouteConfig<StoreStateT, any>) {
		this.routeConfigs.push(config);
		return this;
	}

	/**
	 * Get a route string for a specified state. Uses defaults where
	 *
	 * @param  {Object}} map
	 * @return {string} [description]
	 */
	public encodeAsHref(storeState: StoreStateT): string {
		return StatelessRouterSetup.prefix + this.getRouteString(storeState);
	}

	protected getRouteString(store?: StoreStateT): string {
		store = store || ({} as StoreStateT);
		var params = {},
			key,
			str;

		let fragments: string[] = [];
		let configs = this.routeConfigs;

		function encodeValArray(vals) {
			return vals.join('/');
		}

		for (let i = 0, l = configs.length; i < l; ++i) {
			params = _.extend(params, configs[i].encode(store));
		}

		let leadChunk = '';

		for (key in params) {
			if (key === '') {
				// if it has an empty key, add to the beginning
				leadChunk = encodeValArray(params[key]);
			} else {
				str =
					encodeURIComponent(key) + '=' + encodeValArray(params[key]);
				fragments.push(str);
			}
		}

		let chunks = [leadChunk];

		if (fragments.length) {
			chunks.push(fragments.join('&'));
		}

		return chunks.join(StatelessRouterSetup.infix);
	}

	protected decodeHrefToState(state: any, path: string): any {
		// prepare `false` causes this process to complete synchronously
		return this._decodeHref(state, path, { prepare: false }).getResultNow();
	}

	loadAndDecodeHrefToState(state: any, path: string): any {
		return this._decodeHref(state, path, { prepare: true });
	}

	private _decodeHref(
		state: any,
		path: string,
		opts: { prepare: boolean }
	): AsapPromise<any> {
		// Decode url to state
		const configs = this.routeConfigs;
		const urlProps = StatelessRouterSetup.urlPropsFromPath(path);

		return RouteUtils.reduce(
			configs,
			(memo, config) => {
				return config.decode(urlProps, memo, opts);
			},
			state
		);
	}

	private static urlPropsFromPath(path: string) {
		function decodeValArray(inStr) {
			// trim initial slash, then split
			return inStr.replace(/^\//, '').split('/');
		}

		// break up URL keyed chunks
		const fragments = path.split(/\?|&/g);

		return fragments.reduce((memo, fragment) => {
			let keyValPair = fragment.split('=');

			if (keyValPair.length === 2) {
				memo[decodeURIComponent(keyValPair[0])] = decodeValArray(
					keyValPair[1]
				);
			} else if (keyValPair.length === 1) {
				memo[''] = decodeValArray(keyValPair[0]);
			}

			return memo;
		}, {});
	}
}
