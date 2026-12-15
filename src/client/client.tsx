require('../shared/sass/style.scss');

// Promise polyfill
import * as e6p from 'es6-promise';
(e6p as any).polyfill();
import 'isomorphic-fetch';

import startup = require('./startup');
import React = require('react');
import ReactDOM = require('react-dom');
import Header from '../shared/ts/component/Header';
import { DEFAULTS } from '../shared/ts/nav/state';

// Router deps
import RouterSetup from '../shared/ts/router/redux/RouterSetup';
import StatelessRouterSetup from '../shared/ts/router/redux/StatelessRouterSetup';
import registerRoutes from '../shared/ts/router/routes';
import { prefetchData, createStore } from '../shared/ts/app/state';

const paymentHeader = document.getElementById('payment-result-header');
if (paymentHeader) {
	const router = new StatelessRouterSetup();
	registerRoutes(router);
	ReactDOM.hydrate(
		<Header
			nav={DEFAULTS}
			router={router}
			data={{
				description: paymentHeader.getAttribute('data-description'),
			}}
		/>,
		paymentHeader
	);
} else {
	const router = new RouterSetup();
	registerRoutes(router);

	// Get initial store state from url path
	const urlLocation = RouterSetup.getHistory().location.pathname;

	// Load the base level of data
	prefetchData().then((initialState) => {
		// load additional data based on route
		router
			.loadAndDecodeHrefToState(initialState, urlLocation as any)
			.then((initialState) => {
				// Create Redux store with initial state and router
				const store = createStore(router, initialState);

				// Initialize the router
				router.setStore(store as any).init();

				// Get the party started
				startup(store, router);
			});
	});
}
