import * as React from 'react';
import * as ReactDOMServer from 'react-dom/server';
import { Provider } from 'react-redux';
import { StoreVault } from '../shared/ts/app/state';

const template = require('../shared/index.hbs');
const manifest = require('../../dist/public/manifest.json');

import LowestCommonAncestor from '../shared/ts/app/View';

interface IHtmlProps {
	store?: any;
}

class Html extends React.Component<IHtmlProps, {}> {
	public render() {
		return (
			<Provider store={this.props.store}>
				<LowestCommonAncestor store={this.props.store} />
			</Provider>
		);
	}
}

export function prefetchData(
	initialState: any,
	callback: { (data: any): void }
) {
	let LCA: any = LowestCommonAncestor;

	if (LCA.prefetchData) {
		LCA.prefetchData(initialState, callback);
	} else {
		callback(initialState);
	}
}

export default function renderHTML(
	markup: string,
	router: any,
	initialState: any
) {
	StoreVault.initStore(router, initialState, true);
	const store = StoreVault.getStore();

	// Save off the current store state for handoff to client
	initialState = store.getState();

	// Render the DOM tree, passing in the store
	const html = ReactDOMServer.renderToString(<Html store={store} />);

	// config options for handlebars index.html template
	const appJS = `<script src="/public/${manifest['app.js']}"></script>`;
	const appCSS = `<link rel="stylesheet" type="text/css" href="/public/${manifest[
		'app.css'
	]}"/>`;
	const templateConfigObject = { html, appJS, appCSS };

	// Return the Index HTML with the DOM Tree string rendered by ReactDOMServer
	return template(templateConfigObject);
}
