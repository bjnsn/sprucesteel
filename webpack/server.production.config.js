// NOT PRODUCTION SAFE

console.log('BUILDING SERVER.TSX');

const webpack = require('webpack');
const { merge } = require('webpack-merge');
const parts = require('./parts');

const path = require('path');
const fs = require('fs');

const PATHS = parts.PATHS;
const nodeEnvs = parts.nodeEnvs;

const NODE_ENV = nodeEnvs.development;
const VM_ENV = parts.virtualMachines.node;

const nodeModules = {};
fs.readdirSync('node_modules')
	.filter(function(x) {
		return ['.bin'].indexOf(x) === -1;
	})
	.forEach(function(mod) {
		nodeModules[mod] = 'commonjs ' + mod;
	});

const config = merge(
	{
		mode: 'production',
		target: 'node',
		externalsPresets: { node: true },
		externals: nodeModules
	},
	parts.serverEntry,
	parts.serverOutput,
	parts.commonResolution,
	parts.serverLoaders,
	parts.serverPlugins,
	parts.serverNodeSettings,
	parts.setFreeVariable('process.env.NODE_ENV', NODE_ENV),
	parts.setFreeVariable('process.env.VM_ENV', VM_ENV)
);

module.exports = config;
