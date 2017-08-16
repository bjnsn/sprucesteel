const path = require('path');
const webpack = require('webpack');
const CleanWebpackPlugin = require('clean-webpack-plugin');
const ExtractTextPlugin = require('extract-text-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const assert = require('assert');
const { CheckerPlugin } = require('awesome-typescript-loader');
const ManifestPlugin = require('webpack-manifest-plugin');

const PATHS = {
  rootDir: path.join(__dirname, '..'),
  nodeModulesDir: path.join(__dirname, '..', 'node_modules'),
  tsDir: path.join(__dirname, '..', 'src', 'shared', 'ts'),
  scriptEntryWithStyle: path.join(__dirname, '..', 'src', 'client', 'client.tsx'),
  styleDir: path.join(__dirname, '..', 'src', 'shared', 'sass'),
  styleSheet: path.join(__dirname, '..', 'src', 'shared', 'sass', 'style.scss'),
  buildDir: path.join(__dirname, '..', 'dist'),
  handlebarsHelpersDir: path.join(__dirname, '..', 'src', 'shared', 'handlebars_helpers'),
  indexTemplate: path.join(__dirname, '..', 'src', 'shared', 'index.hbs')
}

exports.PATHS = PATHS;

exports.commonResolution = {
  resolve: {
    extensions: ['.webpack.js', '.web.js', '.ts', '.tsx', '.js', '.svg'],
    alias: {
      'underscore': 'lodash',
      'react-addons-css-transition-group': 'react/lib/ReactCSSTransitionGroup',
      'react-scrollbar': 'react-scrollbar/dist/no-css',
    }
  }
}

exports.nodeEnvs = {
  production: 'production',
  test: 'test',
  'development': 'development'
}

exports.commonEntry = {
  entry: {
      app: PATHS.scriptEntryWithStyle,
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
    chunkFilename: '[chunkhash].js'
  }
};

exports.clientOutput = {
  output: {
    path: path.join(PATHS.buildDir, 'public'),
    publicPath: '/',
    filename: '[name].[chunkhash].js',
    sourceMapFilename: '[file].map',
    chunkFilename: '[chunkhash].js'
  }
}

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
        ],
      },
      {
        test: /\.svg$/,
        use: [
          {
            loader: 'svg-sprite-loader?' + JSON.stringify({
              name: '[name]_[hash]',
              prefixize: true
            })
          }
        ],
        exclude: /static/
      },
      {
        test: /\.(json|jpg|jpeg|png|gif|csv|eot|ttf|woff|woff2)$/,
        use: [
          {
            loader: 'file-loader',
            options: {
              name: '[path][name].[ext]'
            }
          }
        ],
        include: /static/
      },
      {
        test: /\.(json|jpg|jpeg|png|gif|csv|eot|ttf|woff|woff2)$/,
        use: [
          {
            loader: 'file-loader',
            options: {
              name: '[path][hash].[name].[ext]'
            }
          }
        ],
        exclude: /static/
      },
      {
        test: /\.(ts|tsx)$/,
        use: [
          {
            loader: 'react-hot-loader'
          }
        ]
      },
      {
        test: /\.(ts|tsx)$/,
        use: [
          {
            loader: 'awesome-typescript-loader'
          }
        ]
      },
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
        ],
      },
      {
        test: /\.svg$/,
        use: [
          {
            loader: 'svg-sprite-loader?' + JSON.stringify({
              name: '[name]_[hash]',
              prefixize: true
            })
          }
        ],
        exclude: /static/
      },
      {
        test: /\.(ts|tsx)$/,
        use: [
          {
            loader: 'awesome-typescript-loader'
          }
        ]
      },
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
     new ManifestPlugin()
    ]
  };
};


exports.serverPlugins = function() {
  return {
    plugins: [
     new CheckerPlugin(),
     new ManifestPlugin()
    ]
  };
};


exports.devServer = function(options) {
  return {
    devServer: {
      inline: true,
      historyApiFallback: true,

      // Display only errors to reduce the amount of output.
      stats: 'errors-only',

      host: options.host, // Defaults to `localhost`
      port: options.port // Defaults to 8080
    }
  };
}

exports.clean = function(path) {
  return {
    plugins: [
      new CleanWebpackPlugin([path], {
        root: process.cwd()
      })
    ]
  }
}

exports.minify = function() {
  return {
    plugins: [
      new webpack.optimize.UglifyJsPlugin({
        compress: {
          warnings: false
        }
      })
    ]
  }
}

exports.setFreeVariable = function(key, value) {
  const env = {};
  env[key] = JSON.stringify(value);

  return {
    plugins: [
      new webpack.DefinePlugin(env)
    ]
  };
};

exports.extractBundle = function(options) {
  const entry = {};
  entry[options.name] = options.entries;

  return {
    entry: entry,
    plugins: [
      new webpack.optimize.CommonsChunkPlugin({
        names: [options.name, 'manifest']
      })
    ]
  };
};

// `hashMethod` can either be 'hash' for dev or 'chunkhash` for // production.
exports.extractSASS = function(paths, hashMethod, shouldMapSource) {
  assert(hashMethod === 'hash' || hashMethod === 'chunkhash', 'Invalid value for hashMethod');

   return {
    module: {
      rules: [
        {
          test: /\.scss$/,
          use: ExtractTextPlugin.extract({
            fallback: 'style-loader',
            //loader: 'css?sourceMap!sass?sourceMap!sass-resources'
            //loader: 'css-loader!sass-loader'
            use: shouldMapSource ? 'css-loader?sourceMap!sass-loader?sourceMap' : 'css-loader!sass-loader'
          }),
          include: paths
        }
      ]
    },
    plugins: [
      new ExtractTextPlugin('[name].[' + hashMethod +'].css')
    ]
  };
};

exports.serverNodeSettings = {
  node: {
    console: false,
    global: false,
    process: false,
    Buffer: false,
    __filename: false,
    __dirname: false
   }
};
