const webpack = require('webpack');
const { merge } = require('webpack-merge');
const parts = require('./parts');
const CompressionPlugin = require('compression-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const path = require('path');

const PATHS = parts.PATHS;
const nodeEnvs = parts.nodeEnvs;

const NODE_ENV = nodeEnvs.production;
const VM_ENV = parts.virtualMachines.browser;

const config = function(env) {
	return merge(
		{ mode: 'production' },
		parts.commonEntry,
		parts.commonOutput,
		parts.commonResolution,
		parts.commonPlugins(NODE_ENV),
		parts.commonLoaders,
		{
			plugins: [
				new CopyWebpackPlugin({
					patterns: [
						{
							from: path.join(PATHS.rootDir, '.htaccess'),
							noErrorOnMissing: true
						}
					]
				}),
				new CompressionPlugin({
					filename: '[path][base].gz[query]',
					algorithm: 'gzip',
					test: /\.js$|\.json|\.css|\.csv$/,
					threshold: 10240,
					minRatio: 0.8
				})
			]
		},
		parts.setFreeVariable('process.env.NODE_ENV', NODE_ENV),
		parts.setFreeVariable('process.env.VM_ENV', VM_ENV),
		parts.setFreeVariable('process.env.router', env.router),
		parts.extractSASS(PATHS.styleDir, 'chunkhash', false)
	);
};

module.exports = config;
