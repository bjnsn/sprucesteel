const webpack = require('webpack');
const pgk = require('../package.json');
const merge = require('webpack-merge');
const parts = require('./parts');
const path = require('path');
const PATHS = parts.PATHS;
const nodeEnvs = parts.nodeEnvs;
const NODE_ENV = nodeEnvs.development;
const VM_ENV = parts.virtualMachines.browser;

// off by default for performance
const SCSS_SOURCE_MAP = false;

const config = function(env) {
	const output =
		env.router === 'hash' ? parts.commonOutput : parts.clientOutput;

	return merge(
		{
			devtool: SCSS_SOURCE_MAP
				? 'source-map'
				: 'cheap-module-eval-source-map'
		},
		parts.commonEntry,
		output,
		parts.commonResolution,
		parts.commonPlugins(NODE_ENV),
		parts.commonLoaders,
		parts.clean(PATHS.buildDir),
		parts.setFreeVariable('process.env.NODE_ENV', NODE_ENV),
		parts.setFreeVariable('process.env.VM_ENV', VM_ENV),
		parts.setFreeVariable('process.env.router', env.router),
		parts.extractSASS(PATHS.styleDir, 'chunkhash', SCSS_SOURCE_MAP),
		parts.devServer({
			host: process.env.HOST,
			port: process.env.PORT
		})
	);
};

module.exports = config;
