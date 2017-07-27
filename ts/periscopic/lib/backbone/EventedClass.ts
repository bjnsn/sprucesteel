/**
 * An instantiable, typescript extendable, typescript mixin-able version of Backbone.Events
 * @author Brett Johnson
 */

import Backbone = require('backbone');

class EventedClass { }

EventedClass.prototype = Backbone.Events;

export = EventedClass as (typeof Backbone.Events);
