import { combineReducers } from 'redux';
import {
	createTypedStore,
	OtherAction,
	IReducer,
	composeReducers
} from '../router/redux/typed';

import { nav, NavStateAction, NavState } from '../nav/state';
import { ISiteData } from '../interfaces';
import PrismicConfig from '../app/PrismicConfig';
import Prismic = require('prismic-javascript');
import _ = require('lodash');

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
			(router.wrapReducer || _.identity)(appReducer),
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

export function prefetchData(initialState: any = {}): Promise<any> {
	return Prismic.api(PrismicConfig.apiEndpoint, {
		accessToken: PrismicConfig.accessToken
	})
		.then(api => {
			return api
				.query('', {
					//ref: api.ref('Initial-Release'),
					pageSize: 100
				} as any)
				.then(resp => {
					function getProject(id: string) {
						const { data } = itemsById[id];
						return {
							...data,
							gallery: data.gallery.map(item => item.image)
						};
					}

					const itemsById = _.keyBy(resp.results, r => r.id);

					const homepage = _.find(
						resp.results,
						r => r.type === 'homepage'
					).data;

					const clientsPageList = _.find(
						resp.results,
						r => r.type === 'clientspage'
					).data.clients;

					const tempClients = resp.results
						.filter(r => r.type === 'client')
						.map(c => {
							const data = c.data;
							const clientsPageIndex = _.findIndex(
								clientsPageList,
								(cp: any) => cp.client.id === c.id
							);

							return {
								clientsPageIndex,
								data: {
									id: c.uid,

									shortName: data.shortname,
									name: data.name,
									highlight: data.highlight_image,
									quote: {
										text: data.quote_text,
										attribution: data.quote_attribution
									},
									projects: data.projects.map(p =>
										getProject(p.project.id)
									)
								}
							};
						});

					const clients = _.sortBy(tempClients, c =>
						c.clientsPageIndex >= 0
							? c.clientsPageIndex
							: Number.POSITIVE_INFINITY
					).map(c => ({
						...c.data,
						includeInClientsPage: c.clientsPageIndex >= 0
					}));

					return {
						homepage,
						clients
					};
				});
			// api.query('', {}).then(resp => {
			// 	debugger;
			// });
		})
		.then(data => {
			return {
				...initialState,
				data
			};
		});

	// loadRootRelative('/public/siteData.json').then((text: string) => {
	// 	let data = JSON.parse(text);
	// 	callback({
	// 		...initialState,
	// 		data
	// 	});
	// });
}
