import Backbone = require('backbone');
import _ = require('lodash');
import RouteConfig from './RouteConfig';
import EventedClass = require('./EventedClass');

/**
 * Syncs URL properties to backbone model properties, and back.
 *
 * Example
 *
	 // create routeable model
	class MyModel extends Backbone.Model {
	 	defaults() {
			return {
				key: 1
			}
	 	}
		getRouteConfig() {
			return new RouteConfig(this, 'app')
	            .addLayer(
	                'key',
	                RouteConfig.encodeInt,
	                RouteConfig.decodeInt
	            );
		}
	}

	const myModel = new MyModel();
	const mySetup = new RouterSetup();
	mySetup
		.addModel(myModel)
		.init();
 */


	/**
	 * Backbone Router setup
	 * @class RouterSetup
	 * @namespace app.control
	 * @constructor
	 */

interface IRouteableModel<ContextT> extends Backbone.Model {
	getRouteConfig?(): RouteConfig<any, ContextT>|RouteConfig<any, ContextT>[]|IRouteableModel<ContextT>|IRouteableModel<ContextT>[];
}

function isRouteableModel<ContextT>(item: RouteConfig<any, ContextT>|IRouteableModel<ContextT>): item is IRouteableModel<ContextT> {

	return item instanceof Backbone.Model;
}


export default class RouterSetup<ContextT> extends EventedClass {

	private routeConfigs: RouteConfig<any, ContextT>[] = [];
	private handlingRoute: boolean = false;
	private router: Backbone.Router;
	private models: IRouteableModel<ContextT>[] = [];
	private state: ContextT;
	private inited: boolean = false;
	private prevRoute: string = '';

	constructor() {
		super();
		this.router = new Backbone.Router();
	}

	public init() {
		if (this.inited) {
			throw 'RouterSetup already initialized';
		}

		this.inited = true;

		// Setup
		this.setupRouteConfigs();
		this.router.route(/(.*)/, 'all', this.handleRoute);

		// Startup of history
		Backbone.history.start()


		// // Use this instead if you want to use browser pushState, after importing model/AppConfig
		// if(!_.isUndefined(AppConfig.lteIE9)) {
		// 	Backbone.history.start();
		// }
		// else {
		// 	Backbone.history.start({pushState: true, root: AppConfig.baseUrl});
		// }

		return this;
	}

	public navigate(href: string, options) {
		this.router.navigate(href, options);
	}

	public setContext(context: ContextT) {
		this.state = context;
		return this;
	}

	public addModel(model: IRouteableModel<ContextT>) {
		if (this.models.indexOf(model) < 0) {
			this.models.push(model);

			if (this.inited) {
				this.setupOneRouteConfig(model);
			}
		}

		return this;
	}

	private setupRouteConfigs() {
		// Setup the configs
		for (let i = 0, l = this.models.length; i < l; ++i) {
			this.setupOneRouteConfig(this.models[i]);
		}
	}

	private setupOneRouteConfig(model) {
		if (model.getRouteConfig) {
			let config = model.getRouteConfig();
			let arrConfig: (RouteConfig<any, ContextT>|IRouteableModel<ContextT>)[] = _.isArray(config) ? config : [config];

			if (arrConfig && arrConfig.length) {
				if (!_.every(arrConfig, isRouteableModel)) {
					// some attached directly to this
					model.on('change', this.renderRoute);
				}

				arrConfig.forEach((item) => {
					if (isRouteableModel(item)) {
						this.addModel(item);
					} else {
						this.routeConfigs.push(item);
					}
				});
			}
		}
	}

	/**
	 * Get a route string for a specified state. Uses defaults where
	 *
	 * @param  {Object}} map
	 * @return {string} [description]
	 */
	encodeAsHref(map: {[key:string]:Object}): string {
		function project(m: Backbone.Model, layersKey: string) {
			return _.defaults(
				{},
				map[layersKey],
				_.result(m, 'defaults')
			);
		}

		return '#' + this.getRouteString({project});
	}

	/**
	 * Get a route string for a specified transformation of current state.
	 *
	 * @param  {Object}} map
	 * @return {string} [description]
	 */
	encodeTransformHref(map: {[key:string]: Object}): string {
		function project(m: Backbone.Model, layersKey: string) {
			return _.defaults(
				{},
				map[layersKey],
				m.attributes,
				_.result(m, 'defaults')
			);
		}

		return '#' + this.getRouteString({project});
	}

	getRouteString(opts:{project?: {(m: Backbone.Model, layersKey: string):Object}} = {}) {
		var params = {},
			key, str;

		let fragments: string[] = [];
		let configs = this.routeConfigs;

		function encodeValArray(vals) {
			return vals.join('/');
		}

		for (let i = 0, l = configs.length; i < l; ++i) {
			params = _.extend(params, configs[i].encode(this.state, opts));
		}

		for (key in params) {
			if (key === '') {
				// if it has an empty key, add to the beginning
				fragments.unshift(encodeValArray(params[key]));
			} else {
				str = encodeURIComponent(key) + '=' + encodeValArray(params[key]);
				fragments.push(str);
			}
		}

		return fragments.join('&');
	}

	private renderRoute = () => {
		if (this.handlingRoute) {
			// don't render when handling a route, since that will
			// cause multiple browser history entries for one navigation
			return;
		}

		const routeStr = this.getRouteString();

		// prevent duplicate history entries
		if (this.prevRoute !== routeStr) {
			this.prevRoute = routeStr;
			this.router.navigate(routeStr);
		}
	}

	private handleRoute = (str) => {
		var urlProps = {};
		const configs = this.routeConfigs;
		var keyValPair, fragments, fragment, i, l, config;

		function decodeValArray(inStr) {
			return inStr.split('/');
		}

		str = str || '';

		if (str === this.prevRoute) {
			return;
		}

		this.prevRoute = str;
		fragments = str.split('&');

		this.trigger(RouterSetup.START_ROUTE_PROCESS);

		this.handlingRoute = true;

		for (i = 0, l = fragments.length; i < l; ++i) {
			fragment = fragments[i];
			keyValPair = fragment.split('=');

			if (keyValPair.length === 2) {
				urlProps[decodeURIComponent(keyValPair[0])] = decodeValArray(keyValPair[1]);
			} else if (keyValPair.length === 1) {
				urlProps[''] = decodeValArray(keyValPair[0]);
			}
		}

		for (i = 0, l = configs.length; i < l; ++i) {
			let config = configs[i];
			let configVals = config.decode(urlProps, this.state);

			configVals.forEach((cv) => {
				cv.config.setData(cv.vals);
			});
		}

		this.handlingRoute = false;
		this.trigger(RouterSetup.FINISH_ROUTE_PROCESS);
	}

	static START_ROUTE_PROCESS = 'start-route-process';
	static FINISH_ROUTE_PROCESS = 'finish-route-process';
}
