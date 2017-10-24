import { combineReducers } from 'redux';
import {
	createTypedStore,
	OtherAction,
	IReducer,
	composeReducers
} from '../router/redux/typed';

import { nav, NavStateAction, NavState } from '../nav/state';
import { ISiteData } from '../interfaces';

// union of applicable action types
export type AppStateAction = OtherAction | NavStateAction;

export interface IAppState {
	nav?: NavState;
	data?: ISiteData;
}

export const appReducer = combineReducers({
	nav,
	data: s => s || 'data uninitialized' // identity (only bootstrapped data)
}) as IReducer<IAppState, AppStateAction>;

export class StoreVault {
	private static _store: any;

	static initStore(
		router: any,
		preloadedState: any,
		server: boolean = false
	) {
		if (this._store && !server) {
			throw 'StoreVault has already been initialized once';
		}
		this._store = createTypedStore(
			router.wrapReducer(appReducer),
			preloadedState
		);
	}
	static getStore() {
		if (!this._store) {
			throw 'StoreVault has not been initialized';
		}
		return this._store;
	}
}
