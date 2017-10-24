import isomorphicFetch = require('isomorphic-fetch');
require('es6-promise').polyfill();

/**
 * Load a text file using node file system if running in node; if running in browser load using AJAX.
 */
export default function loadRootRelative(path: string) {
	return new Promise((resolve, reject) => {
		if (process.env.VM_ENV === 'node') {
			const fs = require('fs');
			fs.readFile('.' + path, 'utf8', function(err, data) {
				if (err) {
					throw err;
				}

				resolve(data);
			});
		} else {
			// browser
			fetch(path).then(resp => {
				if (resp.status >= 400) {
					throw new Error('Bad response from server');
				}
				resp.text().then(
					data => {
						resolve(data);
					},
					err => {
						throw err;
					}
				);
			});
		}
	});
}
