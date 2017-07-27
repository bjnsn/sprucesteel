# README #
This is the website for sprucesteel.com. It is an isomorphic React/Redux based SPA (single page application).

## Development

This single page app is written in Typescript & SCSS and uses the webpack bundler. To build, you'll need NodeJS. If you don't have it installed, go get [NodeJS](http://nodejs.org/).

Then install project like this:

	# Change to the project directory, whatever that is called
	cd rootDir

	# Install dependencies
	npm install

To run a webpack hot server for live development:

	# after running, visit http://localhost:8080/
	npm start

For development purposes, build off of the LCA (Last Common Ancestor, located in src/shared/ts/app/View.tsx.

This configuration can build a standalone app using a hashMemory router:

	# after running, built into `dist`
	npm run build
        ~ or ~
    npm build:prod

To create an express server application that renders the intial view and delivers the client an app with a browserMemory router :

    npm run build:server
        ~ or ~
    npm run build:server:

    # then start it
    npm run start:server

