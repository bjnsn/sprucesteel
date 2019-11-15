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
import RouteUtils from './RouteUtils';
import AsapPromise from '../AsapPromise';
export type SET = 'ROUTE/SET';
export const SET: SET = 'ROUTE/SET';
export type SetAction = {
	type: SET;
	val: string;
};

import StatelessRouterSetup from './StatelessRouterSetup';
//import { merge } from 'lodash-es';
import _ = require('lodash');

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

export default class RouterSetup<StoreStateT> extends StatelessRouterSetup<
	StoreStateT
> {
	private static _instance: RouterSetup<any>;

	//private routeConfigs: RouteConfig<StoreStateT, any>[] = [];
	private isSyncingToRoute: boolean = false;
	private isSyncingToState: boolean = false;
	private initialized: boolean = false;
	private inboundRoute: string = '';
	private outboundRoute: string = '/';
	private store: Store<StoreStateT>;
	private hasReduxInitialized = false;

	private static _history: History;

	static createInstance(env = 'browser') {
		if (RouterSetup._instance) {
			throw 'RouterSetup already created';
		}

		return (RouterSetup._instance = new RouterSetup());
	}

	static get instance() {
		if (!RouterSetup._instance) {
			throw 'RouterSetup has not been created';
		}

		return RouterSetup._instance;
	}

	public wrapReducer<R extends IReducer<StoreStateT, any>>(reducer: R): R {
		// piggy backs the router reducer on top of an existing reducer
		// so that RouterSetup can adjust state when the route changes
		return composeReducers(reducer, this.reducer) as R;
	}

	public setStore(store: Store<StoreStateT>) {
		this.store = store;
		return this;
	}

	public init() {
		if (this.initialized) {
			throw 'RouterSetup already initialized';
		}

		if (!this.store) {
			throw 'RouterSetup must have a `store` when `init` is called';
		}

		this.initialized = true;
		// Setup
		const history = RouterSetup.getHistory();
		history.listen(this.handleHistoryLocation);
		this.handleHistoryLocation(history.location);

		return this;
	}

	/**
	 * Get a route string for a specified transformation of current state.
	 *
	 * @param  {Object}} map
	 * @return {string} [description]
	 */
	public encodeTransformHref(storeState: StoreStateT): string {
		storeState = _.merge({}, this.store.getState(), storeState);
		return this.encodeAsHref(storeState);
	}

	private handleHistoryLocation = (location: HistoryLocation) => {
		this.handleRoute(location.pathname + location.search);
	};

	private handleRoute(route: string) {
		if (route === this.inboundRoute) {
			return;
		}

		this.inboundRoute = route;

		if (this.isSyncingToState) {
			return;
		}

		const cleanRoute = stripLeadingSlash(route);

		// load data necessary for route decoding
		// and decode it
		this.loadAndDecodeHrefToState(this.store.getState(), cleanRoute).then(
			() => {
				// if route is still valid after loading of data,
				// apply it
				if (route === this.inboundRoute) {
					// flag that we're syncing, so related calls to
					// RouterSetup's reducer are handled appropriately
					this.isSyncingToRoute = true;

					// dispatch the route change to the redux store
					this.store.dispatch({ type: SET, val: cleanRoute });

					this.isSyncingToRoute = false;
				}
			},
			err => console.log(err)
		);
	}

	private reducer = (state: any, action: RouteStateAction = OtherAction) => {
		// there are several types of actions which we need to distinguish
		// 1) Redux generated actions (INIT)
		// 2) Router actions (parses URL down to state)
		// 3) Other actions (parses state to URL)
		// 4) Feedback actions (when a URL changes, state should be synced, and when state changes URL should synced)

		if (!this.hasReduxInitialized) {
			if ((action.type as string).indexOf('@@redux/INIT') >= 0) {
				this.hasReduxInitialized = true;
				return state;
			} else {
				throw 'expected initial redux init call';
			}
		}

		if (!this.initialized) {
			// handles case reducer has been added to redux, but router not yet initialized (for example when data needs to be preloaded before route can be handled).
			return state;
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
		const route = addLeadingSlash(this.getRouteString(state));

		if (route !== this.outboundRoute) {
			this.outboundRoute = route;

			if (route !== this.inboundRoute) {
				// flag that we're handling state change
				// so route handling is suppressed
				this.isSyncingToState = true;

				// add route to history
				RouterSetup.getHistory().push(route);

				this.isSyncingToState = false;
			}
		}
	}

	/**
	 * Create a click handler that will navigate to the route,
	 * preventing an href from being fired.
	 **/
	public onClickPartial(route: string) {
		return (e: any) => {
			RouterSetup.navigate(route);
			e.preventDefault();
		};
	}

	/**
	 * A generic click handler for an anchor element that pulls data from its default attributes
	 */
	static onAnchorClick(e: React.MouseEvent<HTMLAnchorElement> | MouseEvent) {
		if (
			!(
				// don't intercept command/alt clicks
				// or right button clicks
				(
					e.metaKey === true ||
					e.button !== 0 ||
					// attempt routing
					RouterSetup.routeToLocation(
						e.currentTarget as HTMLAnchorElement
					)
				)
			)
		) {
			// if routed, prevent default behavior
			e.preventDefault();
			return false;
		}
		return true;
	}

	/**
	 * A generic click handler for a non-anchor element that pulls data from it a 'data-href' attribute.
	 * Generally should be used where element has a related anchor element that has an 'href' value, but
	 * should a larger hit-area is preferred.
	 */
	static onHitAreaClick(e: React.MouseEvent<HTMLElement> | MouseEvent) {
		const currentTarget = e.currentTarget as HTMLElement;
		if (
			!(
				// don't intercept command/alt clicks
				// or right button clicks
				(
					e.metaKey === true ||
					e.button !== 0 ||
					// attempt routing
					RouterSetup.routeToLocation(
						currentTarget.getAttribute('data-href')
					)
				)
			)
		) {
			// if routed, prevent default behavior
			e.preventDefault();
			return false;
		}
		return true;
	}

	private static routeToLocation(location: HTMLAnchorElement | string) {
		let a: HTMLAnchorElement;

		if (typeof location === 'string') {
			a = document.createElement('a');
			a.href = location;
		} else {
			a = location;
		}

		// TODO: make sure hostname and any path
		// that precedes app are shared
		if (a && (a.host === '' || a.host === window.location.host)) {
			// remove any trailing slash from path
			let route = (a.pathname || '').replace(/\/$/, '');

			if (a.hash && a.hash.length > 1) {
				route += a.hash;
			}

			if (RouterSetup.navigate(route)) {
				return false;
			}
		}
		return true;
	}

	static navigate(route: string) {
		let url = '/' + RouterSetup.trimPrefix(route);
		const history = RouterSetup.getHistory();

		if (history && history.push) {
			history.push(url);
			return true;
		}

		return false;
	}

	private static trimPrefix(route: string) {
		if (route && route.charAt(0) === StatelessRouterSetup.prefix) {
			route = route.substring(1);
		}

		return route;
	}

	private static createHistory() {
		const env = process.env.router || 'browser';

		if (env === 'browser') {
			return createBrowserHistory({
				forceRefresh: false
			});
		} else if (env === 'hash') {
			return createHashHistory({
				basename: '',
				hashType: 'noslash'
			});
		} else {
			return createMemoryHistory();
		}
	}
	static getHistory() {
		return (RouterSetup._history =
			RouterSetup._history || RouterSetup.createHistory());
	}
}
