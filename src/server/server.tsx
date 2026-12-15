// currently unused
// import AppConfig from '../AppConfig';

// loading of environment variables
require('dotenv').config();

// Promise polyfill
import * as e6p from 'es6-promise';
(e6p as any).polyfill();
import 'isomorphic-fetch';

// Server Deps
const express = require('express');
const path = require('path');
const compression = require('compression');

// CMS
import Prismic from 'prismic-javascript';
import PrismicConfig from '../shared/ts/app/PrismicConfig';

// DOM deps
import renderHTML, { renderPaymentResult } from './html';
import paymentRoute, { getPaymentResult, PaymentResult } from './paymentRoute';
import { createPaymentRateLimiter } from './paymentRateLimit';
import payLinkRouter from './payLinkRoute';
import type { Response } from 'express';

// Store and Router deps
import StatelessRouterSetup from '../shared/ts/router/redux/StatelessRouterSetup';
import registerRoutes from '../shared/ts/router/routes';
import { prefetchData } from '../shared/ts/app/state';

// Create router and register routes
const router = new StatelessRouterSetup();
registerRoutes(router);

// Create Express server and pile on the middleware
const app = express();
// The production service binds here for the local Nginx proxy.
if (process.env.HOST === '127.0.0.1') {
	app.set('trust proxy', '127.0.0.1');
}
app.use(compression());
// Make public assets available
app.use('/public', express.static(path.join(__dirname, 'public')));

async function sendPaymentResult(
	res: Response,
	result: PaymentResult | Promise<PaymentResult>,
	status = 200
) {
	res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
	const [details, state] = await Promise.all([
		result,
		prefetchData().catch(() => null),
	]);
	res.status(status).send(
		renderPaymentResult(router, details, state?.data?.header, status >= 400)
	);
}

// Signed invoice payment links
app.get('/pay', createPaymentRateLimiter(), (req, res, next) =>
	paymentRoute(req, res, (status, message, errorCode) =>
		sendPaymentResult(res, { message, errorCode }, status)
	).catch(next)
);
app.use('/signpaylink', payLinkRouter);

app.get('/pay/success', (req, res, next) =>
	sendPaymentResult(res, getPaymentResult(req.query.session_id)).catch(next)
);
app.get('/pay/cancelled', (_req, res, next) =>
	sendPaymentResult(res, { message: 'Your payment was cancelled.' }).catch(
		next
	)
);

app.get('/preview', function (req, res) {
	const token = req.query.token;

	Prismic.getApi(PrismicConfig.apiEndpoint, { req })
		.then((api) =>
			api.previewSession(token, PrismicConfig.linkResolver, '/')
		)
		.then((url) => {
			res.redirect(302, url);
		});
});

// Catch everything else now
app.get('*', (req, res) => {
	// Load the base level of data
	prefetchData().then((initialState) => {
		// load additional data based on route
		router
			.loadAndDecodeHrefToState(initialState, req.originalUrl.slice(1))
			.then((initialState) => {
				// Render the HTML template, passing in the store for the DOM tree
				let html = renderHTML('', router, initialState);
				res.status(200).send(html);
			});
	});
});

// Listen
app.listen(process.env.PORT || 8080, process.env.HOST || 'localhost', (err) => {
	if (err) {
		console.error(err);
	} else {
		console.info(
			`SERVER :: Listening at http://${process.env.HOST || 'localhost'}:${
				process.env.PORT || 8080
			}`
		);
	}
});
