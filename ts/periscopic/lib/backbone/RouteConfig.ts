import _ = require('underscore');
import Backbone = require('backbone');

type RouteEncoder<ValT, ContextT> = {(val: ValT, state?: ContextT): string};
type RouteDecoder<ValT, ContextT> = {(s: string, state?: ContextT): ValT};
type RouteModelSetterFn<T extends Backbone.Model> = {(model: T, data: {[idx: string]: any}): void};

interface RouteConfigNodeOpts {
	autoEscapeURI?: boolean
}


class RouteConfigNode<ValT, ContextT> {
	public encode: RouteEncoder<ValT, ContextT>;
	public decode: RouteDecoder<ValT, ContextT>;
	public urlKey: string;

	constructor(
		public modelKey,
		encode: RouteEncoder<ValT, ContextT> = _.identity,
		decode: RouteDecoder<ValT, ContextT> = _.identity,
		urlKey: string = null,
		opts: RouteConfigNodeOpts = {}
	) {
		this.urlKey = urlKey;


		// should this be wrapped to encodeURIComponent
		// or will collision with '&/=' characters be handled within encode/decode
		if (opts.autoEscapeURI !== false) {
			this.encode = (t: ValT): string => {
				return encodeURIComponent(encode(t));
			}

			this.decode = (s: string): ValT  => {
				return decode(decodeURIComponent(s));
			}
		} else {
			//
			this.encode = encode;
			this.decode = decode;
		}
	}
}

	/**
	 * Configures how a model is encoded-to/decoded-from the route url
	 *
	 * @param {Backbone.Model} model
	 * @param {string=''} [layersKey] Key used in URL for hierarchical values
	 * @param {string=''} [namespace] Prefix used in URL for properties data
	 *
	 * @constructor
	 * @class RouteConfig
	 * @namespace app.control
	 */


export default class RouteConfig<T extends Backbone.Model, ContextT> {
	private layers: RouteConfigNode<any, any>[] = [];
	private properties: RouteConfigNode<any, any>[] = [];
	private setter: RouteModelSetterFn<T>;
	private brancher: {(lastLayerVal: any): RouteConfig<any, any>};

	constructor(
		private model: T,
		private layersKey: string = '',
		private namespace: string = ''
	) {
		// Default setter
		this.setter = RouteConfig.defaultSetter;
	}

	private _getModelKeys() {
		return this.layers.concat(this.properties).map(l => l.modelKey);
	}

	/**
	 * Get the model this is watching.
	 *
	 * @return {Backbone.Model} [description]
	 */
	getModel() {
		return this.model;
	}

	/**
	 * Add a hierarchical layer to the configuration
	 *
	 * @param {string} key The key on the model for the property.
	 * @param {function(any):string} [encode] Takes the source value and encodes it to a string (such as an ID). If not included, this is is passthrough method  - this should only be used when the source value is a string.
	 * @param {function(string):any} [decode] Takes a string (such as an ID) and decodes it to its corresponding value. If not included this is a pass through method - this should only be used when the source value is a string.
	 *
	 * @return {app.control.RouteConfig} this
	 */
	addLayer<ValT>(key: string, encode?: RouteEncoder<ValT, ContextT>, decode?: RouteDecoder<ValT, ContextT>, opts?: RouteConfigNodeOpts){
		if (this.brancher) {
			throw 'RouteConfig layers already have been sealed by adding brancher';
		}

		this.layers.push(
			new RouteConfigNode(key, encode, decode, null, opts)
		);

		return this;
	}

	addBrancher(brancher: {(lastLayerVal: any): RouteConfig<any, any>}) {
		if (this.brancher) {
			throw 'RouteConfig layers already have been sealed by adding brancher';
		}
		this.brancher = brancher;
		return this;
	}

	/**
	 * Add a property to the configuration
	 *
	 * @param {string} key The key on the model for the property
	 * @param {function(any):string} [encode] Takes the source value and encodes it to a string (such as an ID). If not included, this is is passthrough method  - this should only be used when the source value is a string.
	 * @param {function(string):any} [decode] Takes a string (such as an ID) and decodes it to its corresponding value. If not included this is a pass through method - this should only be used when the source value is a string.
	 * @param {string} [urlKey] The key in the url corresponding to this property. If not included, it will be the same as `key`.
	 * @return {app.control.RouteConfig} this
	 */
	addProperty<ValT>(key: string, encode?: RouteEncoder<ValT, ContextT>, decode?: RouteDecoder<ValT, ContextT>, urlKey?: string, opts?: RouteConfigNodeOpts) {
		urlKey = this.namespace + (urlKey || key);

		this.properties.push(
			new RouteConfigNode(key, encode, decode, urlKey, opts)
		);

		return this;
	}

	/**
	 * Defines a method for setting the properties on the model. If not called, the default setter is a wrapper around Backbone.Model.set
	 *
	 * @param  {function(Backbone.Model, Object<string, any>)} fn A function which accepts the model itself and an object with key/value pairs.
	 * @return {app.control.RouteConfig} this
	 */
	defineSetter(fn: RouteModelSetterFn<T>) {
		this.setter = fn;

		return this;
	}

	/**
	 * Encode the corresponding model
	 *
	 * @return {Object<string, Array<string>>}
	 */
	encode(state, opts:{project?: {(m: Backbone.Model, layersKey: string):Object}} = {}) {
		return this.recursiveEncode(
			state,
			opts,
			{vals: [], tempVals: []},
			{},
			false
		);
	}

	protected recursiveEncode(
		state,
		opts:{project?: {(m: Backbone.Model, layersKey: string):Object}},
		layersData: {vals: string[], tempVals: string[]},
		propVals: {[key: string]: string[]},
		isBranch: boolean
	) {

		let i: number;
		let l: number;

		const model = this.model;
		const layers = this.layers;
		const defaults = _.result(model, 'defaults');
		const projectFn = opts.project || RouteConfig.defaultProject;
		const attr = projectFn(model, this.layersKey);

		if (layers && layers.length) {
			// layers should only be attached if root

			let layerVals = layersData.vals;
			let val: any;


			for (i = 0, l = layers.length; i < l; ++i) {
				let node = layers[i];
				val = attr[node.modelKey];

				let strVal = node.encode(val, state);
				layersData.tempVals.push(strVal);

				// Since these are hierarchical, stop adding once
				// they one doesn't return a truthy value
				if (strVal) {
					// if last value so far isn't default, add all currently on the stack
					if (!_.isEqual(val, defaults[node.modelKey])) {
						layersData.vals.push(... layersData.tempVals);
						layersData.tempVals = [];
					}
				} else {
					break;
				}
			}

			if (this.brancher) {
				const config = this.brancher(val);

				if (config) {
					config.recursiveEncode(state, opts, layersData, propVals, true);
				}
			}

			// Add hierarchical if necessary
			if (!isBranch && layersData.vals.length) {
				propVals[this.layersKey] = layersData.vals;
			}
		}

		const properties = this.properties;


		// Add properties
		for (i = 0, l = properties.length; i < l; ++i) {
			let node = properties[i];
			let val = attr[node.modelKey];

			if (val === defaults[node.modelKey]) {
				// Don't note in URL if it is the default
				continue;
			}

			let strVal = node.encode(val, state);

			if (strVal) {
				propVals[node.urlKey] = [strVal];
			}
		}

		return propVals;
	}

	/**
	 * Decode an object with key/values corresponding to the URL into model properties, using the current state as context.
	 *
	 * @param  {Object<string, Array<string>>} urlProps
	 * @param  {app.model.AppState} state
	 * @return {Object<any>}
	 */
	decode(urlProps, state) {
		return this.recursiveDecode(
			urlProps[this.layersKey],
			urlProps,
			state,
			[]
		);
	}

	protected recursiveDecode(layerVals: string[], propVals: {[key: string]: string[]}, state: any, out: {config: RouteConfig<any, any>, vals: any}[]): {config: RouteConfig<any, any>, vals: any}[] {

		const layers = this.layers;

		let i: number;
		let l: number;
		let outVals = {};

		// Decode hierarchical values back to model properties
		if (layerVals) {
			l = Math.min(layerVals.length, layers.length);
			let val: any;

			for (i = 0; i < l; ++i) {
				const node = layers[i];
				val = node.decode(layerVals[i], state);

				// Since these are hierarchical, stop adding once
				// one doesn't return an explicit value
				if (val === undefined) {
					break;
				} else {
					outVals[node.modelKey] = val;
				}
			}

			if (l >= layers.length && this.brancher) {
				const branch = this.brancher(val);

				if (branch) {
					branch.recursiveDecode(layerVals.slice(l), propVals, state, out);
				}
			}
		}

		const properties = this.properties;

		// Decode individual properties back to model properties
		for (i = 0, l = properties.length; i < l; ++i) {
			let node = properties[i];
			let vals = propVals[node.urlKey];

			// If there is a value
			if (vals && vals[0]) {
				let val = node.decode(vals[0], state);
				outVals[node.modelKey] = val;
			}
		}

		// Use defaults where props have an associated route node
		const defaults = _.pick(_.result(this.model, 'defaults'), this._getModelKeys());
		_.defaults(outVals, defaults);

		out.push({config: this, vals: outVals});

		return out;
	}

	/**
	 * Set data on the model using the method specified in defineSetter, or falls back to a wrapper for Backbone.Model.set
	 *
	 * @param {Object<string, any>} data
	 */
	setData(data) {
		this.setter(this.model, data);
	}

	/**
	 * The default function used to set data on the model; a wrapper around Backbone.Model.set
	 *
	 * @static
	 * @param  {Backbone.Model} model
	 * @param  {Object<string, any>} data
	 */
	static defaultSetter(model, data) {
		model.set(data);
	}

	static defaultProject(model: Backbone.Model, layersKey: string): Object {
		return model.toJSON();
	}

	/**
	 * An encoder that converts a boolean value to a string.
	 *
	 * @param  {boolean} val
	 * @param  {Object} state Context
	 * @return {string}
	 */
	static encodeBoolean(val: boolean, state?: any) {
		return val ? '1' : '0';
	}

	/**
	 * An decoder that converts a string back to a boolean value.
	 *
	 * @param  {string} val
	 * @param  {Object} state Context
	 * @return {boolean}
	 */
	static decodeBoolean(val: string, state?: any) {
		return val === '1';
	}

	static decodeInt(val: string, state?: any): number {
		let num = parseInt(val, 10);

		if (!isNaN(num)) {
			return num;
		}

		// default
		return undefined;
	}

	static encodeInt(val: number, state?: any): string {
		return val.toString();
	}

	// TODO: figure out type constraints for enums
	// see: https://github.com/Microsoft/TypeScript/issues/2491
	static createEnumStringEncoder<ENM>(anEnum: any) {
		return function(val: any, state?: any): string {
			return anEnum[val];
		};
	}

	static createEnumStringDecoder<ENM>(anEnum: any) {
		return function(val: string, state?: any): ENM {
			let num = anEnum[val];
			if (!isNaN(num) && anEnum[num] !== undefined) {
				return num as any as ENM;
			}

			// default
			return undefined;
		};
	}

	static createEnumIntEncoder<ENM>(anEnum: any) {
		return function(val: number, state?: any): string {
			return val.toString();
		};
	}

	static createEnumIntDecoder<ENM>(anEnum: any) {
		return function(val: string, state?: any): ENM {
			let num = RouteConfig.decodeInt(val, state);

			if (anEnum[num] !== undefined) {
				return num as any as ENM;
			}

			// default
			return undefined;
		};
	}
}
