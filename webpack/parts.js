const path = require('path');
const webpack = require('webpack');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const assert = require('assert');
const { WebpackManifestPlugin } = require('webpack-manifest-plugin');

const PATHS = {
	rootDir: path.join(__dirname, '..'),
	publicDir: path.join(__dirname, '..', 'public'),
	nodeModulesDir: path.join(__dirname, '..', 'node_modules'),
	tsDir: path.join(__dirname, '..', 'src', 'shared', 'ts'),
	scriptEntryWithStyle: path.join(
		__dirname,
		'..',
		'src',
		'client',
		'client.tsx'
	),
	styleDir: path.join(__dirname, '..', 'src', 'shared', 'sass'),
	styleSheet: path.join(
		__dirname,
		'..',
		'src',
		'shared',
		'sass',
		'style.scss'
	),
	buildDir: path.join(__dirname, '..', 'dist'),
	handlebarsHelpersDir: path.join(
		__dirname,
		'..',
		'src',
		'shared',
		'handlebars_helpers'
	),
	indexTemplate: path.join(__dirname, '..', 'src', 'shared', 'index.hbs')
};

exports.PATHS = PATHS;

exports.commonResolution = {
	resolve: {
		extensions: ['.webpack.js', '.web.js', '.ts', '.tsx', '.js', '.svg'],
		alias: {
			underscore: 'lodash'
		}
	}
};

exports.nodeEnvs = {
	production: 'production',
	test: 'test',
	development: 'development'
};

exports.virtualMachines = {
	node: 'node',
	browser: 'browser'
};

exports.commonEntry = {
	entry: {
		app: PATHS.scriptEntryWithStyle
	}
};

exports.serverEntry = {
	entry: path.join(__dirname, '..', 'src', 'server', 'server.tsx')
};

exports.commonOutput = {
	output: {
		path: path.join(PATHS.buildDir, 'public'),
		filename: '[name].[chunkhash].js',
		sourceMapFilename: '[file].map',
		chunkFilename: '[chunkhash].js',
		clean: true
	}
};

exports.clientOutput = {
	output: {
		path: path.join(PATHS.buildDir, 'public'),
		publicPath: '/',
		filename: '[name].[chunkhash].js',
		sourceMapFilename: '[file].map',
		chunkFilename: '[chunkhash].js',
		clean: true
	}
};

exports.serverOutput = {
	output: {
		path: path.resolve('./dist/public/'),
		filename: '../server.js',
		publicPath: '/',
		libraryTarget: 'commonjs2'
	}
};

exports.commonLoaders = {
	module: {
		rules: [
			{
				test: /\.hbs$/,
				use: [
					{
						loader: 'handlebars-loader',
						options: {
							helperDirs: PATHS.handlebarsHelpersDir
						}
					}
				]
			},
			{
				test: /\.svg$/,
				issuer: /\.(ts|tsx|js|jsx)$/,
				use: [
					{
						loader: 'svg-sprite-loader',
						options: {
							symbolId: '[name]_[hash:8]',
							extract: false
						}
					}
				],
				exclude: /static/
			},
			{
				test: /\.svg$/,
				issuer: /\.(s?css|hbs)$/,
				type: 'asset/resource',
				generator: {
					filename: '[path][name].[contenthash][ext]'
				},
				exclude: /static/
			},
			{
				test: /\.(json|jpg|jpeg|png|gif|csv|eot|ttf|woff|woff2)$/,
				type: 'asset/resource',
				generator: {
					filename: '[path][name][ext]'
				},
				include: /static/
			},
			{
				test: /\.(jpg|jpeg|png|gif|csv|eot|ttf|woff|woff2)$/,
				type: 'asset/resource',
				generator: {
					filename: '[path][name].[contenthash][ext]'
				},
				exclude: /static/
			},
			{
				test: /\.(ts|tsx)$/,
				use: [
					{
						loader: 'ts-loader',
						options: {
							transpileOnly: true
						}
					}
				]
			}
		]
	}
};

exports.serverLoaders = {
	module: {
		rules: [
			{
				test: /\.hbs$/,
				use: [
					{
						loader: 'handlebars-loader',
						options: {
							helperDirs: PATHS.handlebarsHelpersDir
						}
					}
				]
			},
			{
				test: /\.svg$/,
				use: [
					{
						loader: 'svg-sprite-loader',
						options: {
							symbolId: '[name]_[hash:8]',
							extract: false
						}
					}
				],
				exclude: /static/
			},
			{
				test: /\.(ts|tsx)$/,
				use: [
					{
						loader: 'ts-loader',
						options: {
							transpileOnly: true
						}
					}
				]
			}
		]
	}
};

exports.commonPlugins = function(NODE_ENV) {
	return {
		plugins: [
			new HtmlWebpackPlugin({
				title: 'Development',
				template: PATHS.indexTemplate,
				chunks: ['app'],
				NODE_ENV
			}),
			new WebpackManifestPlugin({ publicPath: '' })
		]
	};
};

exports.serverPlugins = {
	plugins: [new WebpackManifestPlugin({ publicPath: '' })]
};

exports.devServer = function(options) {
	return {
		devServer: {
			historyApiFallback: true,
			host: options.host,
			port: options.port
		}
	};
};

exports.setFreeVariable = function(key, value) {
	const env = {};
	env[key] = JSON.stringify(value);

	return {
		plugins: [new webpack.DefinePlugin(env)]
	};
};

// `hashMethod` can either be 'hash' for dev or 'chunkhash` for // production.
exports.extractSASS = function(paths, hashMethod, shouldMapSource) {
	assert(
		hashMethod === 'hash' || hashMethod === 'chunkhash',
		'Invalid value for hashMethod'
	);

	return {
		ignoreWarnings: [{ module: /sass-loader/ }],
		module: {
			rules: [
				{
					test: /\.scss$/,
					use: [
						MiniCssExtractPlugin.loader,
						{
							loader: 'css-loader',
							options: { sourceMap: !!shouldMapSource }
						},
						{
							loader: 'sass-loader',
							options: {
								sourceMap: !!shouldMapSource,
								sassOptions: {
									quietDeps: true,
									silenceDeprecations: [
										'legacy-js-api',
										'import',
										'slash-div',
										'global-builtin',
										'mixed-decls',
										'if-function'
									]
								}
							}
						}
					],
					include: paths
				}
			]
		},
		plugins: [
			new MiniCssExtractPlugin({
				filename: '[name].[' + hashMethod + '].css'
			})
		]
	};
};

exports.serverNodeSettings = {
	node: {
		__filename: false,
		__dirname: false
	}
};
