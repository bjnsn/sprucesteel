

export default class Mixins {
	/**
	 * Apply a typescript mixin. Based on https://www.typescriptlang.org/docs/handbook/mixins.html; NOTE: this adds the option to make the mixin(s) NOT override the original but act as defaults.
	 */
	static apply(derivedCtor: any, baseCtors: any[], {defaults = false} = {}) {
	    baseCtors.forEach(baseCtor => {
	        Object.getOwnPropertyNames(baseCtor.prototype).forEach(name => {
	        	if (defaults === false || derivedCtor.prototype[name] === undefined) {
	        		derivedCtor.prototype[name] = baseCtor.prototype[name];
	        	}
	        });
	    });
	}
}
