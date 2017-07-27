import Backbone = require('backbone');

// T is the the interface containing all attributes of the model. Note: T should
// not include built-in Backbone.Model properties such as `collection` or
// `parse`:
abstract class TypedModel<T> extends Backbone.Model {
    constructor(attributes?: T, options?: any) {
        super(attributes, options);

        let defaults: T = this.defaults();

        for (let key in defaults) {
            let value = defaults[key];

            ((k: string): void => {
                Object.defineProperty(this, k, {
                    get: (): typeof value => {
                        return this.attributes[k];
                    },
                    set: (value: any) => {
                        this.set(k, value);
                    },
                    enumerable: true,
                    configurable: true
                });
            })(key);
        }
    }

    abstract defaults(): T
}


export = TypedModel;
