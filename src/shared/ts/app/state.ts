import { combineReducers } from 'redux';
import {
	createTypedStore,
	OtherAction,
	IReducer,
	composeReducers,
} from '../router/redux/typed';

import { nav, NavStateAction, NavState } from '../nav/state';
import { ISiteData } from '../interfaces';
import PrismicConfig from '../app/PrismicConfig';
import Prismic from 'prismic-javascript';
import _ = require('lodash');
import Ops from '../utils/Ops';
import { IFooter, IHeader } from './interfaces';

// union of applicable action types
export type AppStateAction = OtherAction | NavStateAction;

export interface IAppState {
	nav?: NavState;
	data?: ISiteData;
}

export const appReducer = combineReducers({
	nav,
	data: (s) => s || 'data uninitialized', // identity (only bootstrapped data)
}) as IReducer<IAppState, AppStateAction>;

let hasCreatedStore = false;

export function createStore(
	router: any,
	preloadedState: any,
	server: boolean = false
) {
	if (hasCreatedStore && !server) {
		throw 'Store has already been created';
	}

	hasCreatedStore = true;

	return createTypedStore(
		(router.wrapReducer || _.identity)(appReducer),
		preloadedState
	);
}

export function prefetchData(initialState: any = {}): Promise<any> {
	return Prismic.getApi(PrismicConfig.apiEndpoint, {
		accessToken: PrismicConfig.accessToken,
	})
		.then((api) => {
			return api
				.query('', {
					//ref: api.ref('Initial-Release'),
					pageSize: 100,
				} as any)
				.then((resp) => {
					function getProject(id: string) {
						const { data } = itemsById[id];
						return {
							...data,
							gallery: data.gallery.map((item) => item.image),
						};
					}

					const itemsById = _.keyBy(resp.results, (r) => r.id);

					const homepage = Ops.elvis(
						_.find(resp.results, (r) => r.type === 'homepage'),
						(r) => r.data
					);

					const header = Ops.elvis(
						_.find(resp.results, (r) => r.type === 'header'),
						(r) => r.data
					) as IHeader | undefined;
					const footer = Ops.elvis(
						_.find(resp.results, (r) => r.type === 'footer'),
						(r) => r.data
					) as IFooter | undefined;

					const companypage = Ops.elvis(
						_.find(resp.results, (r) => r.type === 'companypage'),
						(r) => r.data
					);

					const servicespage = Ops.elvis(
						_.find(resp.results, (r) => r.type === 'servicespage'),
						(r) => r.data
					);

					const clientsPageList = Ops.elvis(
						_.find(resp.results, (r) => r.type === 'clientspage'),
						(r) => r.data,
						(d) => d.clients,
						(c) => c || []
					);

					const tempClients = resp.results
						.filter((r) => r.type === 'client')
						.map((c) => {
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
										attribution: data.quote_attribution,
									},
									projects: data.projects
										.filter(
											(p) => p.project.type === 'project'
										)

										.map((p) => getProject(p.project.id)),
								},
							};
						});

					const clients = _.sortBy(tempClients, (c) =>
						c.clientsPageIndex >= 0
							? c.clientsPageIndex
							: Number.POSITIVE_INFINITY
					).map((c) => ({
						...c.data,
						includeInClientsPage: c.clientsPageIndex >= 0,
					}));

					return {
						homepage,
						servicespage,
						companypage,
						clients,
						header,
						footer,
					};
				});
			// api.query('', {}).then(resp => {
			// 	debugger;
			// });
		})
		.then((data) => {
			return {
				...initialState,
				data,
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
