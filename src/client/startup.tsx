import AppConfig from '../AppConfig';
import domready = require('domready');
import LowestCommonAncestor from '../shared/ts/app/View';
import ReactDOM = require('react-dom');
import React = require('react');
import { Provider } from 'react-redux';

function success(store) {
	// Setup the view
	ReactDOM.render(
		<Provider store={store}>
			<LowestCommonAncestor store={store} />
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

function startup(store) {
	// Fire callback when document is ready
	domready(function () {
		if (hasSupport()) {
			success(store);
		} else {
			failure();
		}
	});
}

export = startup;
