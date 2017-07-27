import {ScaleRange, ScalePoint} from './Linear';

	/**
	 * A class that encapsulates the relationship between a logarithmic number range (domain) and
	 * linear number range (range), facilitating projection/unprojection between them,
	 * as well as stepping and interpolating along them.
	 *
	 * ** Note: a domain value of 0 is invalid. A log scale transforms
	 * such that 1-10 is the same distance as 10-100 or 100-1000. The distance
	 * from 0-1 is therefore infinite when projected via a log scale.
	 *
	 * @author Brett Johnson, periscopic.com
	 * @namespace  geom.scales
	 * @class  Log
	 * @constructor
	 *
	 * @example
	 *     var ls = new Log();
	 *     ls.setDomain(1, 100).setRange(0, 1)
	 *     ls.project(10); //0.5
	 *     ls.unproject(0.5); //10
	 */

	export default class Log {

	/**
	 * Pair defining logarithmic numeric range
	 * @property domain
	 */
		private domain: ScaleRange;

		/**
	 * Pair defining the linear numeric range
	 * @property range
	 */
		private range: ScaleRange;

		constructor() {
			this.domain = {
				start: null,
				end: null
			};
			this.range = {
				start: null,
				end: null
			};
		}

		getDomain() {
			let d = this.domain;
			return {
				start: d.start,
				end: d.end
			};
		}

		getRange() {
			let r = this.range;
			return {
				start: r.start,
				end: r.end
			};
		}

	/**
	 * Set the end values of the domain, that is of the logarithmic numeric range
	 * @method setDomain
	 * @param  {Number}  start The first number
	 * @param  {Number}  end The second number
	 * @return {geom.scales.Log} The log scale
	 */
	setDomain(start: number, end: number){
		this.domain = {
			start,
			end
		};
		return this;
	}

	/**
	 * Set the end values of the range, that is of the linear numeric range
	 * @method setRange
	 * @param  {Number} start The first number
	 * @param  {Number} end The second number
	 * @return {geom.scales.Log} The log scale
	 */
	setRange(start: number, end: number){
			this.range = {
				start,
				end
			};
			return this;
	}

	/**
	 * Project a value from the domain to the range, that is log to linear, or x onto y.
	 * @method project
	 * @param  {Number} val The value to project
	 * @return {Number}     The projected value
	 */
	project(val: number){
		return Log.project(val, this.domain.start, this.domain.end, this.range.start, this.range.end);
	}

	/**
	 * Reverse projection, project a value from the range to the domain, that is linear to log, or y onto x.
	 * @method unproject
	 * @param  {Number} val The value to unproject
	 * @return {Number}     The unprojected value
	 */
	unproject(val){
			return Log.unproject(val, this.domain.start, this.domain.end, this.range.start, this.range.end);
	}

	/**
	 * Project a value from the domain to the range, that is log to linear, or x onto y.
	 * @method project
	 * @static
	 * @param  {Number} val The value to project
	 * @param  {Number}  domMin The min domain value
	 * @param  {Number}  domMax The max domain value
	 * @param  {Number}  ranMin The min range value
	 * @param  {Number}  ranMax The max range value
	 * @return {Number}         The projected value
	 * @example
	 *   Log.project(10, 1, 100, 0, 1); //0.5
	 */
	static project(val, domMin, domMax, ranMin, ranMax){
		return ranMin + (ranMax-ranMin) * (Math.log(val/domMin)/Math.log(domMax/domMin)) ;
	}

	/**
	 * Reverse projection, project a value from the range to the domain, that is linear to log, or y onto x.
	 * @method unproject
	 * @static
	 * @param  {Number} val The value to unproject
	 * @param  {Number}  domMin The min domain value
	 * @param  {Number}  domMax The max domain value
	 * @param  {Number}  ranMin The min range value
	 * @param  {Number}  ranMax The max range value
	 * @return {Number}         The unprojected value
	 * @example
	 *   Log.unproject(0.5, 1, 100, 0, 1); //10
	 */
	static unproject(val, domMin, domMax, ranMin, ranMax){
		 return domMin * Math.pow(domMax/domMin, (val-ranMin)/(ranMax-ranMin));
	}


	/**
	 * Create geometric sequence min to max (not necessarily including max), multiplying by num.
	 * @method steps
	 * @static
	 * @param  {Number} min The first Number
	 * @param  {Number} max The last Number
	 * @param  {Number} num The factor to step by
	 * @return {Number[]}     The resulting array of numbers
	 * @example
	 *   Log.steps(1, 1000, 10); //[1, 10, 100, 1000];
	 */
	static steps(min, max, num){
		if(max>min !== num>1 || num <=0) {
			return null;
		}

		var lim = Math.log(max/min) / Math.log(num);

		//catch rounding errors
		if(lim%1>0.999999 || lim%1<0.0000001) {
			lim = Math.round(lim);
		}

		var a = [min];

		for(var i=1; i<=lim; ++i) {
			a[i] = min * Math.pow(num, i);
		}

		return a;
	}


	/**
	 * Create geometric sequence from min to max, divided in num segments in log.
	 * @method  divisions
	 * @static
	 * @param  {Number} min The first Number
	 * @param  {Number} max The last Number
	 * @param  {Number} num The number of divisions
	 * @return {Number[]}     The resulting array of numbers
	 * @example
	 *   Log.divisions(1, 1000, 3); //[1, 10, 100, 1000];
	 */
	static divisions( min, max, num){
		var factor = max/min,
		mag = Math.pow(factor,1/num),
		a = [min];

		for(var i = 1; i<=num; ++i){
			a[i]=min*Math.pow(mag,i);
		}

		return a;
	}

	/**
	 * Find value along along continuum a...b at value f where f===0 returns a and f===1 return b
	 * @method interpolate
	 * @static
	 * @param  {Number}    a The first number
	 * @param  {Number}    b The last number
	 * @param  {Number}    f The coefficient
	 * @return {Number}      The result value
	 * @example
	 *   Log.interpolate(1, 100, 0.5); //10
	 */
	static interpolate(a: number, b: number, f: number){
		return a*Math.pow(b/a,f);
	}
}
