import Transcode from '../Transcode';
import AsapPromise from '../AsapPromise';
import RouteUtils from './RouteUtils';
import _ = require('lodash');
//import { identity, pick, isEqual, defaults as _defaults } from 'lodash-es';
// import { Thenable } from '../es6-promise/shared';
// import AsapPromise from '../es6-promise/Asap';
// import RouteUtils from './RouteUtils';
// import Ops from '../../utils/Ops';

export type Diff<
	T extends string | number | symbol,
	U extends string | number | symbol
> = ({ [P in T]: P } & { [P in U]: never } & { [x: string]: never })[T];
export type Omit<T, K extends keyof T> = Pick<T, Diff<keyof T, K>>;

function omit<T extends Object, K extends keyof T>(
	source: T,
	...cull: K[]
): Omit<T, K> {
	return cull.reduce(
		(o, x) => {
			delete o[x];
			return o;
		},
		{ ...(source as any) }
	);
}

const identityMount = <T>(val: any, storeState: T) => storeState;

type RouteEncoder<ValT, StoreStateT> = {
	(val: ValT, state?: StoreStateT): string;
};
type RouteDecoder<ValT, StoreStateT, ConfigStateT> = {
	(
		s: string,
		state?: StoreStateT,
		nextConfigState?: Partial<ConfigStateT>
	): ValT;
};
type RouteMounter<ValT, StoreStateT> = {
	(val: ValT, state?: StoreStateT): StoreStateT | Thenable<StoreStateT>;
};
type RouteStoreSetterFn<Data> = { (data: Data): void };
type RouteStoreGetterFn<StoreState extends Object, Data> = {
	(storeState: StoreState): Data;
};

interface BaseRouteConfigNodeOpts<ValT, StoreStateT> {
	autoEscapeURI?: boolean;
	mountDecoded?: RouteMounter<ValT, StoreStateT>;
}

interface CodeRouteConfigNodeOpts<ValT, StoreStateT, ConfigStateT> {
	encode?: RouteEncoder<ValT, StoreStateT>;
	decode?: RouteDecoder<ValT, StoreStateT, ConfigStateT>;
}

interface RouteConfigNodeOpts<ValT, StoreStateT, ConfigStateT>
	extends BaseRouteConfigNodeOpts<ValT, StoreStateT>,
		CodeRouteConfigNodeOpts<ValT, StoreStateT, ConfigStateT> {}

class RouteConfigNode<ValT, StoreStateT, ConfigStateT> {
	public encode: RouteEncoder<ValT, StoreStateT>;
	public decode: RouteDecoder<ValT, StoreStateT, ConfigStateT>;
	public mountDecoded: RouteMounter<ValT, StoreStateT>;

	constructor(
		public fieldKey: string,
		opts: RouteConfigNodeOpts<ValT, StoreStateT, ConfigStateT>
	) {
		this.mountDecoded = opts.mountDecoded || identityMount;

		let encode =
			opts.encode || (_.identity as RouteEncoder<ValT, StoreStateT>);

		let decode =
			opts.decode ||
			(_.identity as RouteDecoder<ValT, StoreStateT, ConfigStateT>);

		// should this be wrapped to encodeURIComponent
		// or will collision with '&/=' characters be handled within encode/decode
		if (opts.autoEscapeURI !== false) {
			this.encode = (t: ValT, state: StoreStateT): string => {
				const s = encode(t, state);
				// uri encode unless falsey and not a string
				// this allows exclusion of values from route
				// by pass `null` or `undefined`
				return s || s === '' ? encodeURIComponent(s) : s;
			};

			this.decode = (
				s: string,
				state: StoreStateT,
				nextConfigState: ConfigStateT
			): ValT => {
				return decode(decodeURIComponent(s), state, nextConfigState);
			};
		} else {
			//
			this.encode = encode;
			this.decode = decode;
		}
	}
}

interface BasePropRouteConfigNodeOpts<ValT, StoreStateT>
	extends BaseRouteConfigNodeOpts<ValT, StoreStateT> {
	urlKey?: string;
}

interface PropRouteConfigNodeOpts<ValT, StoreStateT, ConfigStateT>
	extends BasePropRouteConfigNodeOpts<ValT, StoreStateT>,
		CodeRouteConfigNodeOpts<ValT, StoreStateT, ConfigStateT> {}

class PropRouteConfigNode<
	ValT,
	StoreStateT,
	ConfigStateT
> extends RouteConfigNode<ValT, StoreStateT, ConfigStateT> {
	public nsUrlKey: string;

	constructor(
		fieldKey: string,
		opts: PropRouteConfigNodeOpts<ValT, StoreStateT, ConfigStateT>,
		namespace: string
	) {
		super(fieldKey, opts);
		this.nsUrlKey =
			(namespace && namespace.length ? namespace + '-' : '') +
			(opts.urlKey || fieldKey);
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

interface IDecodeOpts {
	prepare: boolean;
}

//projection from storeState to data
//encoding to route string
//decoding from route string
//projection from data onto storeState
//getting of defaults

export interface RouteConfigOpts<StoreStateT, DataT> {
	//project?: {(storeState: StoreStateT): DataT},
	//unproject?: {(storeState: StoreStateT, data: DataT): StoreStateT}
	reducerKey?: string;
	urlNamespace?: string;

	// notes if any default values should actually be rendered
	// to url
	explicitDefaults?: { [key: string]: boolean };
}

export default class RouteConfig<StoreStateT, DataT> {
	private layers: RouteConfigNode<any, any, DataT>[] = [];
	private properties: PropRouteConfigNode<any, any, DataT>[] = [];
	private brancher: { (lastLayerVal: any): RouteConfig<any, any> };
	private project: { (storeState: StoreStateT): DataT };
	private unproject: { (storeState: StoreStateT, data: DataT): StoreStateT };
	private namespace: string;
	private explicitDefaults: { [key: string]: boolean };
	private _applicableDefaults: any;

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
				o[opts.reducerKey] = { ...s[opts.reducerKey], ...(d as any) };
				return { ...(s as any), ...(o as any) } as StoreStateT;
			};
		} else {
			// defaults, appropriate for store with single, non-composite reducer
			this.project = (s: StoreStateT): DataT => (s as any) as DataT;
			this.unproject = (s: StoreStateT, d: DataT): StoreStateT => ({
				...(s as any),
				...(d as any)
			});
		}
	}

	/**
	 * Set the defaults used by this config. Useful if the defaults
	 * need to change, for example because has loaded.
	 **/
	setDefaults(defaults: DataT) {
		this.defaults = defaults;
		// invalidate
		this._applicableDefaults = null;
	}

	getDefaults() {
		return this.defaults;
	}

	private getApplicableDefaults() {
		return (this._applicableDefaults =
			this._applicableDefaults ||
			_.pick(this.defaults, this._getModelKeys()));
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
		opts: RouteConfigNodeOpts<ValT, any, DataT> = {}
	) {
		if (this.brancher) {
			throw 'RouteConfig layers already have been sealed by adding brancher';
		}

		this.layers.push(new RouteConfigNode(key, opts));

		// invalidate
		this._applicableDefaults = null;

		return this;
	}

	addStringLayer(
		key: string,
		opts: BaseRouteConfigNodeOpts<string, StoreStateT> = {}
	) {
		return this.addLayer(key, {
			...opts,
			encode: Transcode.encodeString,
			decode: Transcode.decodeString
		});
	}

	addBoolLayer(
		key: string,
		opts: BaseRouteConfigNodeOpts<boolean, StoreStateT> = {}
	) {
		return this.addLayer(key, {
			...opts,
			encode: Transcode.encodeBoolean,
			decode: Transcode.decodeBoolean
		});
	}

	addIntLayer(
		key: string,
		opts: BaseRouteConfigNodeOpts<number, StoreStateT> = {}
	) {
		return this.addLayer(key, {
			...opts,
			encode: Transcode.encodeInt,
			decode: Transcode.decodeInt
		});
	}

	addEnumStringLayer<ENM>(
		anEnum: any,
		key: string,
		opts: BaseRouteConfigNodeOpts<ENM, StoreStateT> = {}
	) {
		return this.addLayer(key, {
			...opts,
			encode: Transcode.createEnumStringEncoder<ENM>(anEnum),
			decode: Transcode.createEnumStringDecoder<ENM>(anEnum)
		});
	}

	addEnumIntLayer<ENM>(
		anEnum: any,
		key: string,
		opts: BaseRouteConfigNodeOpts<ENM, StoreStateT> = {}
	) {
		return this.addLayer(key, {
			...opts,
			encode: Transcode.createEnumIntEncoder<ENM>(anEnum),
			decode: Transcode.createEnumIntDecoder<ENM>(anEnum)
		});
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
		opts: PropRouteConfigNodeOpts<ValT, any, DataT> = {}
	) {
		this.properties.push(
			new PropRouteConfigNode(key, opts, this.namespace)
		);

		// invalidate
		this._applicableDefaults = null;

		return this;
	}

	addStringProperty(
		key: string,
		opts: PropRouteConfigNodeOpts<string, any, DataT> = {}
	) {
		return this.addProperty<string>(key, {
			...opts,
			encode: Transcode.encodeString,
			decode: Transcode.decodeString
		});
	}

	addBoolProperty(
		key: string,
		opts: PropRouteConfigNodeOpts<boolean, any, DataT> = {}
	) {
		return this.addProperty<boolean>(key, {
			...opts,
			encode: Transcode.encodeBoolean,
			decode: Transcode.decodeBoolean
		});
	}

	addIntProperty(
		key: string,
		opts: PropRouteConfigNodeOpts<number, any, DataT> = {}
	) {
		return this.addProperty<number>(key, {
			...opts,
			encode: Transcode.encodeInt,
			decode: Transcode.decodeInt
		});
	}

	addEnumStringProperty<ENM>(
		anEnum: any,
		key: string,
		opts: PropRouteConfigNodeOpts<ENM, any, DataT> = {}
	) {
		return this.addProperty(key, {
			...opts,
			encode: Transcode.createEnumStringEncoder<ENM>(anEnum),
			decode: Transcode.createEnumStringDecoder<ENM>(anEnum)
		});
	}

	addEnumIntProperty<ENM>(
		anEnum: any,
		key: string,
		opts: PropRouteConfigNodeOpts<ENM, any, DataT> = {}
	) {
		return this.addProperty(key, {
			...opts,
			encode: Transcode.createEnumIntEncoder<ENM>(anEnum),
			decode: Transcode.createEnumIntDecoder<ENM>(anEnum)
		});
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
		layersData: { vals: string[]; tempVals: string[] },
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
		layersData: { vals: string[]; tempVals: string[] },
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
							config.projectAndRecursiveEncode(
								storeState,
								layersData,
								propVals,
								true
							);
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
	decode = (
		urlProps: IEncodedProps,
		storeState: StoreStateT,
		opts: IDecodeOpts
	) => {
		return this.recursiveDecode(
			urlProps[this.namespace],
			urlProps,
			storeState,
			opts
		);
	};

	private decodeNodeValue<ValT>(
		value: string,
		node: RouteConfigNode<ValT, StoreStateT, DataT>,
		storeState: StoreStateT,
		configState: DataT,
		opts: IDecodeOpts
	): AsapPromise<{ storeState: StoreStateT; value: ValT }> {
		let result: ValT;

		if (value !== undefined) {
			result = node.decode(value, storeState, configState);

			// if we are preparing, mount the value
			if (
				opts.prepare &&
				node.mountDecoded &&
				node.mountDecoded !== identityMount
			) {
				return AsapPromise.resolve(
					node.mountDecoded(result, storeState)
				).then(
					storeState => {
						return { storeState, value: result };
					},
					err => {
						console.log(err);
						return null;
					}
				);
			}
		}

		return AsapPromise.resolve({ storeState, value: result });
	}

	private decodeProperties(
		propVals: IEncodedProps,
		storeState: StoreStateT,
		opts: IDecodeOpts
	): AsapPromise<{ storeState: StoreStateT; data: DataT }> {
		const properties = this.properties;
		return RouteUtils.reduce(
			properties,
			(memo, node) => {
				const { data, storeState } = memo;
				const vals = propVals[node.nsUrlKey];
				return this.decodeNodeValue(
					vals && vals[0],
					node,
					storeState,
					data,
					opts
				).then(({ storeState, value }) => {
					data[node.fieldKey] = value;
					return { storeState, data };
				});
			},
			{ storeState, data: {} as DataT }
		);
	}

	private decodeLayers(
		data: DataT,
		layerVals: string[],
		storeState: StoreStateT,
		opts: IDecodeOpts
	): AsapPromise<{
		storeState: StoreStateT;
		data: DataT;
		lastLayerResult: any;
	}> {
		// Decode hierarchical values back to model properties

		layerVals = layerVals || [];
		let layers = this.layers || [];

		if (layers.length > layerVals.length) {
			layers = layers.slice(0, layerVals.length);
		}

		return RouteUtils.reduce(
			layers,
			(memo, node, index) => {
				if (memo.shouldBreak) {
					// just skip this step
					return AsapPromise.resolve(memo);
				} else {
					let {
						shouldBreak,
						storeState,
						data,
						lastLayerResult
					} = memo;
					const value = layerVals[index];

					return this.decodeNodeValue(
						value,
						node,
						storeState,
						data,
						opts
					).then(({ storeState, value }) => {
						// handle/record the value
						if (value === undefined) {
							shouldBreak = true;
						} else {
							lastLayerResult = data[node.fieldKey] = value;
						}

						// the updated state of the processing
						return {
							storeState,
							data,
							lastLayerResult,
							shouldBreak
						};
					});
				}
			},
			{ storeState, data, lastLayerResult: null, shouldBreak: false }
		).then(memo => omit(memo, 'shouldBreak'));
	}

	private decodeBranch(
		layerVals: string[],
		propVals: IEncodedProps,
		storeState: StoreStateT,
		lastLayerResult: any,
		opts: IDecodeOpts
	) {
		// enter into branch if we have any
		if (this.brancher) {
			const layers = this.layers;

			const remLayers = (layerVals || []).slice(layers.length);

			// if we don't have a final layer value
			// from decoding, get the default final layer value
			if (lastLayerResult === undefined && layers.length) {
				// get the default branch
				const lastLayerNode = layers[layers.length - 1];
				lastLayerResult = this.defaults[lastLayerNode.fieldKey];
			}

			const branch = this.brancher(lastLayerResult);

			if (branch) {
				return (
					branch
						// apply branch config to store state
						.recursiveDecode(remLayers, propVals, storeState, opts)
						.then(nextStoreState => {
							// if the branch and this share a common projection,
							// save for merging
							const branchProjection = branch.project(
								nextStoreState
							);
							const branchSharedProjection =
								branchProjection ===
								this.project(nextStoreState)
									? branchProjection
									: null;

							return { nextStoreState, branchSharedProjection };
						})
				);
			}
		}

		return AsapPromise.resolve({
			nextStoreState: storeState,
			branchSharedProjection: null
		});
	}

	private applyDecode(
		input: DataT,
		branchSharedProjection: any,
		storeState: StoreStateT
	): StoreStateT {
		// use _defaults here rather than Object.assign
		// because the latter allows `undefined` to clobber defaults
		// which would break the expected behavior: `undefined`  returned
		// from a decode function results in the default value
		const d = _.defaults(
			input,
			branchSharedProjection,
			this.getApplicableDefaults()
		) as DataT;

		return this.unproject(storeState, d);
	}

	protected recursiveDecode(
		layerVals: string[],
		propVals: IEncodedProps,
		storeState: StoreStateT,
		opts: IDecodeOpts
	): AsapPromise<StoreStateT> {
		return (
			this
				// decode the properties
				.decodeProperties(propVals, storeState, opts)
				// decode the layers
				.then(({ storeState, data }) => {
					return this.decodeLayers(data, layerVals, storeState, opts);
				})
				// decode the branches
				.then(({ storeState, data, lastLayerResult }) => {
					return this.decodeBranch(
						layerVals,
						propVals,
						storeState,
						lastLayerResult,
						opts
					).then(({ nextStoreState, branchSharedProjection }) => {
						return {
							data,
							branchSharedProjection,
							nextStoreState
						};
					});
				})
				// apply the decoding to the next store state
				.then(({ data, branchSharedProjection, nextStoreState }) => {
					return this.applyDecode(
						data,
						branchSharedProjection,
						nextStoreState
					);
				})
		);
	}
}
