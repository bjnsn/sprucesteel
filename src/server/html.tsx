import * as React from 'react';
import * as ReactDOMServer from 'react-dom/server';
import { Provider } from 'react-redux';
import { createStore } from '../shared/ts/app/state';

const template = require('../shared/index.hbs');
const manifest = require('../../dist/public/manifest.json');

import LowestCommonAncestor from '../shared/ts/app/View';
import StatelessRouterSetup from '../shared/ts/router/redux/StatelessRouterSetup';

interface IHtmlProps {
	store?: any;
	router: StatelessRouterSetup<any>;
}

class Html extends React.Component<IHtmlProps, {}> {
	public render() {
		const { router, store } = this.props;
		return (
			<Provider store={store}>
				<LowestCommonAncestor store={store} router={router} />
			</Provider>
		);
	}
}

export default function renderHTML(
	markup: string,
	router: any,
	initialState: any
) {
	const store = createStore(router, initialState, true);

	// Save off the current store state for handoff to client
	initialState = store.getState();

	// Render the DOM tree, passing in the store
	const html = ReactDOMServer.renderToString(
		<Html store={store} router={router} />
	);

	// config options for handlebars index.html template
	const appJS = `<script src="/public/${manifest['app.js']}"></script>`;
	const appCSS = `<link rel="stylesheet" type="text/css" href="/public/${manifest['app.css']}"/>`;
	const templateConfigObject = { html, appJS, appCSS };

	// Return the Index HTML with the DOM Tree string rendered by ReactDOMServer
	return template(templateConfigObject);
}
