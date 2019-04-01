require('../shared/sass/style.scss');

// Promise polyfill
import * as e6p from 'es6-promise';
(e6p as any).polyfill();
import 'isomorphic-fetch';

import startup = require('./startup');

// Router deps
import RouterSetup from '../shared/ts/router/redux/RouterSetup';
import registerRoutes from '../shared/ts/router/routes';
import { StoreVault, prefetchData } from '../shared/ts/app/state';

// Create router and register routes
const router = RouterSetup.createInstance();
registerRoutes(router);

// Get initial store state from url path
const urlLocation = RouterSetup.getHistory().location.pathname;

// Load the base level of data
prefetchData().then(initialState => {
	// load additional data based on route
	router
		.loadAndDecodeHrefToState(initialState, urlLocation as any)
		.then(initialState => {
			// Create Redux store with initial state and router
			StoreVault.initStore(router, initialState);
			const store = StoreVault.getStore();

			// Initialize the router
			router.setStore(store).init();

			// Get the party started
			startup(store);
		});
});
