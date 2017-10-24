// NOT PRODUCTION SAFE

console.log('BUILDING SERVER.TSX');

const webpack = require('webpack');
const pgk = require('../package.json');
const merge = require('webpack-merge');
const parts = require('./parts');

const path = require('path');
const fs = require('fs');

const PATHS = parts.PATHS;
const nodeEnvs = parts.nodeEnvs;

const NODE_ENV = nodeEnvs.development;
const VM_ENV = parts.virtualMachines.node;

// off by default for performance
//const SCSS_SOURCE_MAP = false;

//build a list of node modules
var nodeModules = {};
fs
	.readdirSync('node_modules')
	.filter(function(x) {
		return ['.bin'].indexOf(x) === -1;
	})
	.forEach(function(mod) {
		nodeModules[mod] = 'commonjs ' + mod;
	});

const config = merge(
	{ externals: nodeModules }, // do not bundle nodeModules
	{ target: 'node' },
	parts.serverEntry,
	parts.serverOutput,
	parts.commonResolution,
	parts.serverLoaders,
	parts.serverPlugins,
	parts.serverNodeSettings,
	//  parts.clean(PATHS.buildDir)
	parts.setFreeVariable('process.env.NODE_ENV', NODE_ENV),
	parts.setFreeVariable('process.env.VM_ENV', VM_ENV)
);

module.exports = config;
