import _ = require('lodash');
import RouteConfig from './RouteConfig';
// this usage of 'history' is based on https://github.com/mjackson/history
// v.4.4.1
import { History, Location as HistoryLocation } from 'history';
import createBrowserHistory from 'history/createBrowserHistory';
import createMemoryHistory from 'history/createMemoryHistory';
import createHashHistory from 'history/createHashHistory';
import {
	parsePath,
	createPath,
	stripLeadingSlash,
	stripPrefix,
	addLeadingSlash
} from 'history/PathUtils';
import { Store, Action } from 'redux';

import { OtherAction, composeReducers, IReducer } from './typed';
export type SET = 'ROUTE/SET';
export const SET: SET = 'ROUTE/SET';
export type SetAction = {
	type: SET;
	val: string;
};

// union of applicable action types
export type RouteStateAction = OtherAction | SetAction;

/**
 * Syncs URL properties to redux store and back.
 *
 * @author Brett Johnson, brett@periscopic.com
 *
 * Example
 *
 	import {createTypedStore} from 'periscopic/lib/redux/typed';
 	import RouterSetup from 'periscopic/lib/redux/RouterSetup';
 	import RouteConfig from 'periscopic/lib/redux/RouteConfig';


 	// given an app level reducer which has state of child reducer
 	// in field 'nav' and values 'firstName' and 'lastName' that are strings
 	// and a value 'age' that is a number.

	const DEFAULTS = {firstName: 'John', lastName: 'Doe', age: 35};

	const rc = new RouteConfig<{nav: NavState}, NavState>(
			DEFAULTS,
			{reducerKey: 'nav'}
		)
		.addLayer('firstName')
		.addLayer('lastName')
		.addIntProperty('age');

	const router = new RouterSetup();
	router.addConfig(rc);

	// add the router to the store by wrapping the primary reducer
 	const store = createTypedStore(
		router.wrapReducer(appReducer)
	);

	// initialize the router
	router.setStore(store)
		.init();
 */

export default class RouterSetup<StoreStateT> {
	private static _instance: RouterSetup<any>;

	private routeConfigs: RouteConfig<StoreStateT, any>[] = [];
	private isSyncingToRoute: boolean = false;
	private isSyncingToState: boolean = false;
	private inited: boolean = false;
	private prevRoute: string = '';
	public history: History;
	private store: Store<StoreStateT>;
	private hasReduxInited = false;
	private env: string;

	static createInstance(env = 'browser') {
		if (RouterSetup._instance) {
			throw 'RouterSetup already created';
		}

		return (RouterSetup._instance = new RouterSetup(env));
	}

	static get instance() {
		if (!RouterSetup._instance) {
			throw 'RouterSetup has not been created';
		}

		return RouterSetup._instance;
	}

	constructor(env = 'browser') {
		this.env = env;

		if (env === 'browser') {
			this.history = createBrowserHistory({
				forceRefresh: false
			});
		} else if (env === 'hash') {
			this.history = createHashHistory({
				basename: '',
				hashType: 'noslash'
			});
		} else {
			this.history = createMemoryHistory();
		}
	}

	public wrapReducer(reducer: IReducer<StoreStateT, any>) {
		// piggy backs the router reducer on top of an existing reducer
		// so that RouterSetup can adjust state when the route changes
		return composeReducers(reducer, this.reducer);
	}

	public setStore(store: Store<StoreStateT>) {
		this.store = store;
		return this;
	}

	public init() {
		if (this.inited) {
			throw 'RouterSetup already initialized';
		}

		if (!this.store) {
			throw 'RouterSetup must have a `store` when `init` is called';
		}

		this.inited = true;
		// Setup
		this.history.listen(this.handleHistoryLocation);
		this.handleHistoryLocation(this.history.location);

		return this;
	}

	public addConfig(config: RouteConfig<StoreStateT, any>) {
		this.routeConfigs.push(config);
		return this;
	}

	public navigate(route: string) {
		route = '/' + this.trimPrefix(route);

		if (this.prevRoute !== '/' + route) {
			this.history.push(route);
		}
	}

	/**
	* Create a click handler that will navigate to the route,
	* preventing an href from being fired.
	**/
	public onClickPartial(route: string) {
		return (e: any) => {
			this.navigate(route);
			e.preventDefault();
		};
	}

	private trimPrefix(route: string) {
		let prefix = this.getRoutePrefix();

		if (route && route.charAt(0) === prefix) {
			route = route.substring(1);
		}

		return route;
	}

	private getRoutePrefix() {
		if (this.env === 'hash') {
			return '#';
		}

		return '/';
	}

	/**
	 * Get a route string for a specified state. Uses defaults where
	 *
	 * @param  {Object}} map
	 * @return {string} [description]
	 */
	public encodeAsHref(storeState: StoreStateT): string {
		return this.getRoutePrefix() + this.getRouteString(storeState);
	}

	/**
	 * Get a route string for a specified transformation of current state.
	 *
	 * @param  {Object}} map
	 * @return {string} [description]
	 */
	public encodeTransformHref(storeState: StoreStateT): string {
		storeState = _.merge({}, this.store.getState(), storeState);

		return this.getRoutePrefix() + this.getRouteString(storeState);
	}

	private getRouteString(store?: StoreStateT): string {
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

		for (key in params) {
			if (key === '') {
				// if it has an empty key, add to the beginning
				fragments.unshift(encodeValArray(params[key]));
			} else {
				str =
					encodeURIComponent(key) + '=' + encodeValArray(params[key]);
				fragments.push(str);
			}
		}

		return fragments.join('&');
	}

	private handleHistoryLocation = (location: HistoryLocation) => {
		this.handleRoute(location.pathname);
	};

	private handleRoute(str: string) {
		if (str === this.prevRoute) {
			return;
		}

		this.prevRoute = str;

		if (this.isSyncingToState) {
			return;
		}

		str = stripLeadingSlash(str);

		// flag that we're syncing, so related calls to
		// RouterSetup's reducer are handled appropriately
		this.isSyncingToRoute = true;

		// dispatch the route change to the redux store
		this.store.dispatch({ type: SET, val: str });

		this.isSyncingToRoute = false;
	}

	private reducer = (state: any, action: RouteStateAction = OtherAction) => {
		// there are 3 types of actions which we need to distinguish
		// 1) Redux generated actions (INIT)
		// 2) Router actions (parses URL down to state)
		// 3) Other actions (parses state to URL)
		// 4) Feedback actions (when a URL changes, state should be synced, and when state changes URL should synced)

		if (!this.hasReduxInited) {
			if ((action.type as any) === '@@redux/INIT') {
				this.hasReduxInited = true;
				return state;
			} else {
				throw 'expected initial redux init call';
			}
		}

		if (action.type === SET) {
			if (!this.isSyncingToState) {
				// adjust state based on decoding href
				state = this.decodeHrefToState(state, action.val);

				// sync state back to href (prevents invalid values,
				// such as misspelled enums from hanging out in url)
				this.syncToState(state);

				// now submit
				return state;
			}
		} else if (!this.isSyncingToRoute) {
			this.syncToState(state);
		}

		return state;
	};

	private syncToState(state: any) {
		// Encode state to url
		const url = addLeadingSlash(this.getRouteString(state));

		if (this.history.location.pathname !== url) {
			// flag that we're handling state change
			// so route handling is suppressed
			this.isSyncingToState = true;

			// add route to history
			this.history.push(url);

			this.isSyncingToState = false;
		}
	}

	public decodeHrefToState(state: any, path: string): any {
		// Decode url to state

		function decodeValArray(inStr) {
			return inStr.split('/');
		}

		let urlProps = {};
		const configs = this.routeConfigs;
		var keyValPair, fragments, fragment, i, l, config;

		// break up URL keyed chunks
		fragments = path.split('&');

		for (i = 0, l = fragments.length; i < l; ++i) {
			let fragment = fragments[i];
			keyValPair = fragment.split('=');

			if (keyValPair.length === 2) {
				urlProps[decodeURIComponent(keyValPair[0])] = decodeValArray(
					keyValPair[1]
				);
			} else if (keyValPair.length === 1) {
				urlProps[''] = decodeValArray(keyValPair[0]);
			}
		}

		// successively allow the configurations to
		// reduce the state based on the url props
		for (i = 0, l = configs.length; i < l; ++i) {
			let config = configs[i];
			state = (config.decode(urlProps, state) as any) as any;
		}

		return state;
	}
}
