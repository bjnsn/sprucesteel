import AppConfig from '../AppConfig';
import domready = require('domready');
import LowestCommonAncestor from '../shared/ts/app/View';
import ReactDOM = require('react-dom');
import React = require('react');
import { Provider } from 'react-redux';
import StatelessRouterSetup from '../shared/ts/router/redux/StatelessRouterSetup';

function success(store, router: StatelessRouterSetup<any>) {
	// Setup the view
	ReactDOM.render(
		<Provider store={store}>
			<LowestCommonAncestor store={store} router={router} />
		</Provider>,
		document.getElementById(AppConfig.containerId)
	);
}

function failure() {
	// Doesn't have the necessary support
}

function hasSupport() {
	// Change this to whatever technology support tests are necessary for app
	return true;
}

function startup(store, router) {
	// Fire callback when document is ready
	domready(function() {
		if (hasSupport()) {
			success(store, router);
		} else {
			failure();
		}
	});
}

export = startup;
