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
import * as Prismic from 'prismic-javascript';
import PrismicConfig from '../shared/ts/app/PrismicConfig';

// DOM deps
import renderHTML from './html';

// Store and Router deps
import StatelessRouterSetup from '../shared/ts/router/redux/StatelessRouterSetup';
import registerRoutes from '../shared/ts/router/routes';
import { prefetchData } from '../shared/ts/app/state';

// Create router and register routes
const router = new StatelessRouterSetup();
registerRoutes(router);

// Create Express server and pile on the middleware
const app = express();
app.use(compression());
// Make public assets available
app.use('/public', express.static(path.join(__dirname, 'public')));

app.get('/preview', function(req, res) {
	const token = req.query.token;

	Prismic.getApi(PrismicConfig.apiEndpoint, { req })
		.then(api => api.previewSession(token, PrismicConfig.linkResolver, '/'))
		.then(url => {
			res.redirect(302, url);
		});
});

// Catch everything else now
app.get('*', (req, res) => {
	// Load the base level of data
	prefetchData().then(initialState => {
		// load additional data based on route
		router
			.loadAndDecodeHrefToState(initialState, req.originalUrl.slice(1))
			.then(initialState => {
				// Render the HTML template, passing in the store for the DOM tree
				let html = renderHTML('', router, initialState);
				res.status(200).send(html);
			});
	});
});

// Listen
app.listen(process.env.PORT || 8080, process.env.HOST || 'localhost', err => {
	if (err) {
		console.error(err);
	} else {
		console.info(
			`SERVER :: Listening at http://${process.env.HOST ||
				'localhost'}:${process.env.PORT || 8080}`
		);
	}
});
