import _ = require('lodash');
import Transcode from '../Transcode';


type RouteEncoder<ValT, StoreStateT> = { (val: ValT, state?: StoreStateT): string };
type RouteDecoder<ValT, StoreStateT> = { (s: string, state?: StoreStateT): ValT };
type RouteStoreSetterFn<Data> = { (data: Data): void };
type RouteStoreGetterFn<StoreState extends Object, Data> = { (storeState: StoreState): Data };


interface BaseRouteConfigNodeOpts {
	autoEscapeURI?: boolean;
}

interface CodeRouteConfigNodeOpts<ValT, StoreStateT> {
	encode?: RouteEncoder<ValT, StoreStateT>;
	decode?: RouteDecoder<ValT, StoreStateT>;
}

interface RouteConfigNodeOpts<ValT, StoreStateT> extends BaseRouteConfigNodeOpts, CodeRouteConfigNodeOpts<ValT, StoreStateT> {
}

class RouteConfigNode<ValT, StoreStateT> {
	public encode: RouteEncoder<ValT, StoreStateT>;
	public decode: RouteDecoder<ValT, StoreStateT>;

	constructor(
		public fieldKey: string,
		opts: RouteConfigNodeOpts<ValT, StoreStateT>
	) {
		let encode = opts.encode || (_.identity as RouteEncoder<ValT, StoreStateT>);

		let decode = opts.decode || (_.identity as RouteDecoder<ValT, StoreStateT>);

		// should this be wrapped to encodeURIComponent
		// or will collision with '&/=' characters be handled within encode/decode
		if (opts.autoEscapeURI !== false) {
			this.encode = (t: ValT): string => {
				return encodeURIComponent(encode(t));
			}

			this.decode = (s: string): ValT => {
				return decode(decodeURIComponent(s));
			}
		} else {
			//
			this.encode = encode;
			this.decode = decode;
		}
	}
}


interface BasePropRouteConfigNodeOpts extends BaseRouteConfigNodeOpts {
	urlKey?: string;
}

interface PropRouteConfigNodeOpts<ValT, StoreStateT> extends BasePropRouteConfigNodeOpts, CodeRouteConfigNodeOpts<ValT, StoreStateT> {
}


class PropRouteConfigNode<ValT, StoreStateT> extends RouteConfigNode<ValT, StoreStateT> {
	public nsUrlKey: string;

	constructor(
		fieldKey: string,
		opts: PropRouteConfigNodeOpts<ValT, StoreStateT>,
		namespace: string
	) {
		super(fieldKey, opts);
		this.nsUrlKey = (namespace && namespace.length ? namespace + '-' : '') + (opts.urlKey || fieldKey);
	}
}


/**
 * Configures how a model is encoded-to/decoded-from the route url
 *
 * @param {state}
 * @param {string=''} [layersKey] Key used in URL for hierarchical values
 * @param {string=''} [namespace] Prefix used in URL for properties data
 *
 * @constructor
 * @class RouteConfig
 */


interface IEncodedProps {
	[key: string]: string[];
}


//projection from storeState to data
//encoding to route string
//decoding from route string
//projection from data onto storeState
//getting of defaults

export interface RouteConfigOpts<StoreStateT, DataT> {
	//project?: {(storeState: StoreStateT): DataT},
	//unproject?: {(storeState: StoreStateT, data: DataT): StoreStateT}
	reducerKey?: string,
	urlNamespace?: string,

	// notes if any default values should actually be rendered
	// to url
	explicitDefaults?: { [key: string]: boolean }
}

export default class RouteConfig<StoreStateT, DataT> {
	private layers: RouteConfigNode<any, any>[] = [];
	private properties: PropRouteConfigNode<any, any>[] = [];
	private brancher: { (lastLayerVal: any): RouteConfig<any, any> };
	private project: { (storeState: StoreStateT): DataT };
	private unproject: { (storeState: StoreStateT, data: DataT): StoreStateT };
	private namespace: string;
	private explicitDefaults: { [key: string]: boolean };


	constructor(
		private defaults: DataT,
		opts: RouteConfigOpts<StoreStateT, DataT> = {}
	) {

		this.namespace = opts.urlNamespace || '';
		this.explicitDefaults = opts.explicitDefaults || {};


		if (!!opts.reducerKey) {
			// for a composite reducer
			// storing in a field on the store state
			this.project = (s: StoreStateT): DataT => {
				return (s as any)[opts.reducerKey] as DataT;
			};


			this.unproject = (s: StoreStateT, d: DataT) => {
				let o = {} as any;
				o[opts.reducerKey] = d;
				return { ...(s as any), ...(o as any) } as StoreStateT;
			};

		} else {
			// defaults, appropriate for store with single, non-composite reducer
			this.project = (s: StoreStateT): DataT => s as any as DataT;
			this.unproject = (s: StoreStateT, d: DataT): StoreStateT => ({ ...(s as any), ...(d as any) });

		}
	}

	private _getModelKeys() {
		return this.layers.concat(this.properties).map(l => l.fieldKey);
	}

	/**
	 * Add a hierarchical layer to the configuration
	 *
	 * NOTE: If you need to encode an empty string (i.e. ''),
	 * that must be done using a `property`, not a `layer` since
	 * an empty string is ambiguous with the default value in layers.
	 */
	addLayer<ValT>(
		key: string,
		opts: RouteConfigNodeOpts<ValT, any> = {}
	) {
		if (this.brancher) {
			throw 'RouteConfig layers already have been sealed by adding brancher';
		}

		this.layers.push(
			new RouteConfigNode(key, opts)
		);

		return this;
	}

	addStringLayer(
		key: string,
		opts: BaseRouteConfigNodeOpts = {}
	) {
		return this.addLayer(
			key,
			{
				...opts,
				encode: Transcode.encodeString,
				decode: Transcode.decodeString
			}
		);
	}

	addBoolLayer(
		key: string,
		opts: BaseRouteConfigNodeOpts = {}
	) {
		return this.addLayer(
			key,
			{
				...opts,
				encode: Transcode.encodeBoolean,
				decode: Transcode.decodeBoolean
			}
		);
	}

	addIntLayer(
		key: string,
		opts: BaseRouteConfigNodeOpts = {}
	) {
		return this.addLayer(
			key,
			{
				...opts,
				encode: Transcode.encodeInt,
				decode: Transcode.decodeInt
			}
		);
	}

	addEnumStringLayer<ENM>(
		anEnum: any,
		key: string,
		opts: BaseRouteConfigNodeOpts = {}
	) {
		return this.addLayer(
			key,
			{
				...opts,
				encode: Transcode.createEnumStringEncoder<ENM>(anEnum),
				decode: Transcode.createEnumStringDecoder<ENM>(anEnum)
			}
		);
	}


	addEnumIntLayer<ENM>(
		anEnum: any,
		key: string,
		opts: BaseRouteConfigNodeOpts = {}
	) {
		return this.addLayer(
			key,
			{
				...opts,
				encode: Transcode.createEnumIntEncoder<ENM>(anEnum),
				decode: Transcode.createEnumIntDecoder<ENM>(anEnum)
			}
		);
	}


	addBrancher(brancher: { (lastLayerVal: any): RouteConfig<any, any> }) {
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
	addProperty<ValT>(
		key: string,
		opts: PropRouteConfigNodeOpts<ValT, any> = {}
	) {

		this.properties.push(
			new PropRouteConfigNode(key, opts, this.namespace)
		);

		return this;
	}

	addBoolProperty(
		key: string,
		opts: BaseRouteConfigNodeOpts = {}
	) {
		return this.addProperty(
			key,
			{
				...opts,
				encode: Transcode.encodeBoolean,
				decode: Transcode.decodeBoolean
			}
		);
	}

	addIntProperty(
		key: string,
		opts: BaseRouteConfigNodeOpts = {}
	) {
		return this.addProperty(
			key,
			{
				...opts,
				encode: Transcode.encodeInt,
				decode: Transcode.decodeInt
			}
		);
	}

	addEnumStringProperty<ENM>(
		anEnum: any,
		key: string,
		opts: BaseRouteConfigNodeOpts = {}
	) {
		return this.addProperty(
			key,
			{
				...opts,
				encode: Transcode.createEnumStringEncoder<ENM>(anEnum),
				decode: Transcode.createEnumStringDecoder<ENM>(anEnum)
			}
		);
	}


	addEnumIntProperty<ENM>(
		anEnum: any,
		key: string,
		opts: BaseRouteConfigNodeOpts = {}
	) {
		return this.addProperty(
			key,
			{
				...opts,
				encode: Transcode.createEnumIntEncoder<ENM>(anEnum),
				decode: Transcode.createEnumIntDecoder<ENM>(anEnum)
			}
		);
	}


	/**
	 * Encode the corresponding model
	 *
	 * @return {Object<string, Array<string>>}
	 */
	encode(storeState: StoreStateT): IEncodedProps {
		return this.projectAndRecursiveEncode(
			storeState,
			{ vals: [], tempVals: [] },
			{},
			false
		);
	}

	protected projectAndRecursiveEncode(
		storeState: StoreStateT,
		layersData: { vals: string[], tempVals: string[] },
		propVals: IEncodedProps,
		isBranch: boolean
	): IEncodedProps {
		const data = this.project(storeState) || this.defaults;

		return this.recursiveEncode(
			storeState,
			data,
			layersData,
			propVals,
			isBranch
		);
	}

	protected recursiveEncode(
		storeState: StoreStateT,
		data: DataT,
		layersData: { vals: string[], tempVals: string[] },
		propVals: IEncodedProps,
		isBranch: boolean
	): IEncodedProps {

		let i: number;
		let l: number;


		const layers = this.layers;
		const defaults = this.defaults;
		const explicits = this.explicitDefaults;


		if (layers && layers.length) {
			// layers should only be attached if root

			let layerVals = layersData.vals;
			let val: any;


			for (i = 0, l = layers.length; i < l; ++i) {
				let node = layers[i];
				val = data[node.fieldKey];

				let strVal = node.encode(val, storeState);
				layersData.tempVals.push(strVal);

				// Since these are hierarchical, continue adding only if
				// a truthy value
				if (strVal) {
					// if last value so far isn't default, add all currently on the stack
					if (
						explicits[node.fieldKey] ||
						!_.isEqual(val, defaults[node.fieldKey])
					) {
						layersData.vals.push(...layersData.tempVals);
						layersData.tempVals = [];
					}

					// if at end of this configs layers and
					// has appropriate branch, enter it
					if (i === l - 1 && this.brancher) {
						const config = this.brancher(val);

						if (config) {
							config.projectAndRecursiveEncode(storeState, layersData, propVals, true);
						}
					}
				} else {
					break;
				}
			}

			// Add hierarchical if necessary
			if (!isBranch && layersData.vals.length) {
				propVals[this.namespace] = layersData.vals;
			}
		}

		const properties = this.properties;


		// Add properties
		for (i = 0, l = properties.length; i < l; ++i) {
			let node = properties[i];
			let val = data[node.fieldKey];

			if (val === defaults[node.fieldKey]) {
				// Don't note in URL if it is the default
				continue;
			}

			let strVal = node.encode(val, storeState);

			if (strVal || strVal === '') {
				propVals[node.nsUrlKey] = [strVal];
			}
		}

		return propVals;
	}

	/**
	 * Decode an object with key/values corresponding to the URL into model properties, using the current state as context.
	 */
	decode(urlProps: IEncodedProps, storeState: StoreStateT): StoreStateT {
		return this.recursiveDecode(
			urlProps[this.namespace],
			urlProps,
			storeState
		);
	}

	protected recursiveDecode(layerVals: string[], propVals: IEncodedProps, storeState: StoreStateT): StoreStateT {

		const layers = this.layers;

		let i: number;
		let l: number;
		let outVals = {} as DataT;
		let branchSharedProjection: any;

		const properties = this.properties;

		// Decode individual properties back to model properties
		for (i = 0, l = properties.length; i < l; ++i) {
			let node = properties[i];
			let vals = propVals[node.nsUrlKey];

			// If there is a value
			if (vals && vals[0] !== undefined) {
				let val = node.decode(vals[0], storeState);
				outVals[node.fieldKey] = val;
			}
		}

		// Decode hierarchical values back to model properties
		let layerVal: any;

		if (layerVals) {
			l = Math.min(layerVals.length, layers.length);

			for (i = 0; i < l; ++i) {
				const node = layers[i];
				layerVal = node.decode(layerVals[i], storeState);

				// Since these are hierarchical, stop adding once
				// one doesn't return an explicit value
				if (layerVal === undefined) {
					break;
				} else {
					outVals[node.fieldKey] = layerVal;
				}
			}
		}

		// enter into branch if we have any

		if (this.brancher) {
			const remLayers = (layerVals || []).slice(layers.length);

			// if we don't have a final layer value
			// from decoding, get the default final layer value
			if (layerVal === undefined && layers.length) {
				// get the default branch
				const lastLayerNode = layers[layers.length - 1];
				layerVal = this.defaults[lastLayerNode.fieldKey];
			}

			const branch = this.brancher(layerVal);

			if (branch) {
				// apply branch config to store state
				storeState = branch.recursiveDecode(remLayers, propVals, storeState);

				// if the branch and this share a common projection,
				// save for merging
				const branchProjection = branch.project(storeState);

				if (branchProjection === this.project(storeState)) {
					branchSharedProjection = branchProjection;
				}
			}
		}


		// Use defaults where props have an associated route node
		const defaults = _.pick(this.defaults, this._getModelKeys());
		_.defaults(outVals, branchSharedProjection, defaults);

		//return outVals;

		// use _.defaults here rather than Object.assign
		// because the latter allows `undefined` to clobber defaults
		// which would break the expected behavior: `undefined`  returned
		// from a decode function results in the default value
		const d = _.defaults(
			outVals,
			this.defaults
		) as DataT;

		return this.unproject(storeState, d);

	}


}

