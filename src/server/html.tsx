import * as React from 'react';
import * as ReactDOMServer from 'react-dom/server';
import { Provider } from 'react-redux';
import { IHeader } from '../shared/ts/app/interfaces';
import { createStore } from '../shared/ts/app/state';
import Header from '../shared/ts/component/Header';
import { DEFAULTS } from '../shared/ts/nav/state';
import type { PaymentResult } from './paymentRoute';

const template = require('../shared/index.hbs');
const manifest = require('../../dist/public/manifest.json');
const appJS = `<script src="/public/${manifest['app.js']}"></script>`;
const appCSS = `<link rel="stylesheet" type="text/css" href="/public/${manifest['app.css']}"/>`;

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

	// Return the Index HTML with the DOM Tree string rendered by ReactDOMServer
	return template({ html, appJS, appCSS });
}

export function renderPaymentResult(
	router: StatelessRouterSetup<any>,
	result: PaymentResult,
	header?: IHeader,
	isError = false
) {
	const contentClass = isError
		? 'payment-result payment-result--error'
		: 'payment-result';
	const html = ReactDOMServer.renderToString(
		<div className="payment-result-page">
			<div
				id="payment-result-header"
				data-description={header?.description}
			>
				<Header nav={DEFAULTS} router={router} data={header} />
			</div>
			<main className={contentClass}>
				<h1>{result.message}</h1>
				{result.errorCode && (
					<p className="payment-error-code">{result.errorCode}</p>
				)}
				{result.reference && (
					<p className="payment-reference">
						Payment reference <strong>{result.reference}</strong>
					</p>
				)}
			</main>
		</div>
	);
	return template({ html, appJS, appCSS, paymentPage: true });
}
