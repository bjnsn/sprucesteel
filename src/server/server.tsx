// environment variables
require('dotenv').config();

// currently unused
// import AppConfig from '../AppConfig';

// Promise polyfill
import * as e6p from 'es6-promise';
(e6p as any).polyfill();
import 'isomorphic-fetch';

// Server Deps
const express = require('express');
const path = require('path');
const compression = require('compression');

// DOM deps
import renderHTML, { prefetchData } from './html';

// Store and Router deps
import RouterSetup from '../shared/ts/router/redux/RouterSetup';
import registerRoutes from '../shared/ts/router/routes';

// Create router and register routes
const router = RouterSetup.createInstance('memory');
registerRoutes(router);

// Create Express server and pile on the middleware
const app = express();
app.use(compression());
// Make public assets available
app.use('/public', express.static(path.join(__dirname, 'public')));

// Catch everything else now
app.get('*', (req, res) => {
	// Use the url to initialize a redux store
	const stateFromUrl = router.decodeHrefToState({}, req.originalUrl.slice(1));

	prefetchData(stateFromUrl, (initialState: any) => {
		// Render the HTML template, passing in the store for the DOM tree
		res.status(200).send(renderHTML('', router, initialState));
	});
});

// Listen
app.listen(process.env.PORT || 8080, process.env.HOST || 'localhost', err => {
	if (err) {
		console.error(err);
	} else {
		console.info(
			`SERVER :: Listening at http://${process.env.PORT || 8080}:${process
				.env.HOST || 'localhost'}`
		);
	}
});
