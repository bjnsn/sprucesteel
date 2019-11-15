const webpack = require('webpack');
const pgk = require('../package.json');
const merge = require('webpack-merge');
const parts = require('./parts');
var CompressionPlugin = require('compression-webpack-plugin');
var CopyWebpackPlugin = require('copy-webpack-plugin');
const path = require('path');

const PATHS = parts.PATHS;
const nodeEnvs = parts.nodeEnvs;

const NODE_ENV = nodeEnvs.production;
const VM_ENV = parts.virtualMachines.browser;

const config = function(env) {
	return merge(
		{
			module: {
				/*noParse: [
        // see: https://github.com/webpack/webpack/issues/198#issuecomment-104688430
        //  /moment.js/,
      ]*/
			}
		},
		parts.commonEntry,
		parts.commonOutput,
		parts.commonResolution,
		parts.commonPlugins(NODE_ENV),
		parts.commonLoaders,
		{
			plugins: [
				new CopyWebpackPlugin([
					{ from: path.join(PATHS.rootDir, '.htaccess') },
					{ from: PATHS.publicDir }
				]),
				new CompressionPlugin({
					asset: '[path].gz[query]',
					algorithm: 'gzip',
					test: /\.js$|\.json|\.css|\.csv$/,
					threshold: 10240,
					minRatio: 0.8
				})
			]
		},
		parts.clean(PATHS.buildDir),
		parts.setFreeVariable('process.env.NODE_ENV', NODE_ENV),
		parts.setFreeVariable('process.env.VM_ENV', VM_ENV),
		parts.setFreeVariable('process.env.router', env.router),
		parts.extractSASS(PATHS.styleDir, 'chunkhash', false)
	);
};

module.exports = config;
