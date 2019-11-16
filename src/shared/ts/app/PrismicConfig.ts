/**
 * Configuration for integration with Prismic
 * Based on https://github.com/prismicio/nodejs-sdk/blob/master/prismic-configuration.js
 */
const PrismicConfig = {
	apiEndpoint: 'https://sprucesteel.prismic.io/api/v2',

	// -- Access token if the Master is not open
	accessToken:
		'MC5YS0VhamhBQUFCMDlzRnIz.77-977-9eUIX77-9DwDvv73vv70T77-977-977-9ce-_vXPvv73vv73vv71YG21XPu-_vT5Qee-_ve-_vUU',

	// OAuth
	clientId: 'XKEadhAAAB09sFqQ',
	clientSecret: 'ccb4bdcc49e75c1bf20f773e763e5a78',

	// -- Links resolution rules
	// This function will be used to generate links to Prismic.io documents
	// As your project grows, you should update this function according to your routes
	linkResolver(doc) {
		switch (doc.type) {
			case 'homepage':
				return '/';
			case 'clientspage':
				return '/clients';
			case 'client':
				return `/clients/${doc.uid}`;
		}
		return '/';
	}
};

export default PrismicConfig;
