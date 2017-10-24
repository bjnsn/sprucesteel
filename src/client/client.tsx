require('../shared/sass/style.scss');

import startup, { prefetchData } from './startup';

// Router deps
import RouterSetup from '../shared/ts/router/redux/RouterSetup';
import registerRoutes from '../shared/ts/router/routes';

// Create router and register routes
const router = RouterSetup.createInstance(process.env.router);
registerRoutes(router);

// Get initial store state from url path
const urlLocation = router.history.location.pathname;
const initialState = router.decodeHrefToState({}, urlLocation as any);

// Create Redux store with initial state and router
import { StoreVault } from '../shared/ts/app/state';

prefetchData(initialState, transformedState => {
	StoreVault.initStore(router, transformedState);
	const store = StoreVault.getStore();

	/*
	const unsubscribe = store.subscribe(() => {
		console.log('subscription to store: ', store.getState());
	});
	*/

	// Initialize the router
	router.setStore(store).init();

	// Get the party started
	startup(store);
});
