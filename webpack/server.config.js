console.log('BUILDING SERVER.TSX');

const webpack = require('webpack');
const { merge } = require('webpack-merge');
const parts = require('./parts');

const path = require('path');

const PATHS = parts.PATHS;
const nodeEnvs = parts.nodeEnvs;

const NODE_ENV = nodeEnvs.development;
const VM_ENV = parts.virtualMachines.node;

// Externalize every bare import (including subpaths like "react-dom/server").
// The server runs in node_modules next to server.js, installed by deploy.sh.
// Relative paths starting with "./" or "/" stay bundled.
const externals = [
	({ request }, callback) => {
		if (/^[a-zA-Z@]/.test(request)) {
			return callback(null, 'commonjs ' + request);
		}
		callback();
	}
];

const config = merge(
	{
		mode: 'development',
		target: 'node',
		externalsPresets: { node: true },
		externals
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
