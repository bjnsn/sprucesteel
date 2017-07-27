import MathUtils from '../../math/Utils';

export interface ScaleRange {
	start: number,
	end: number
}

export interface ScalePoint {
	domainVal: number;
	rangeVal: number;
}

/**
 * A class that encapsulates the relationship between two linear number ranges,
 * facilitating projection/unprojection between them, as well as
 * stepping and interpolating along them.
 * @author Brett Johnson, periscopic.com
 * @example
 *     var ls = new Linear();
 *     ls.setDomain(0,1).setRange(10, 20);
 *     ls.project(0.5); //15
 *     ls.unproject(15); //0.5
 */
export default class Linear {
	private domain: ScaleRange
	private range: ScaleRange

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

	clampToDomain(n: number) {
		const d = this.domain;

		return MathUtils.clamp(
			n,
			Math.min(d.start, d.end),
			Math.max(d.start, d.end)
		);
	}

	clampToRange(n: number) {
		const r = this.range;

		return MathUtils.clamp(
			n,
			Math.min(r.start, r.end),
			Math.max(r.start, r.end)
		);
	}

/**
 * Set the endpoints of the domain
 */
	setDomain(start: number, end: number) {
		this.domain = {
			start,
			end
		};
   		 return this;
	}

/**
 * Set the endpoints of the range
 */
	setRange(start: number, end: number) {
		this.range = {
			start,
			end
		};
    	return this;
	}

/**
 * Project a value from the domain to the range, that is x onto y.
 * @example
 *     var ls = new Linear();
 *     ls.setDomain(0,1).setRange(10, 20);
 *     ls.project(0.5); //15
 */
	project(val: number) {
		let domain = this.domain;
		let range = this.range;
		return Linear.project(val, domain.start, domain.end, range.start, range.end);
	}

/**
 * Reverse project a value from the range to the domain, that is y onto x.
 * @example
 *     var ls = new Linear();
 *     ls.setDomain(0,1).setRange(10, 20);
 *     ls.unproject(15); //0.5
 */
	unproject(val: number) {
		let domain = this.domain;
		let range = this.range;
		return Linear.unproject(val, domain.start, domain.end, range.start, range.end);
	}

/**
	 * Create an arithmetic sequence from `min` to `max`, stepping by `step` in specified dimension
	 */
	steps(step: number, stepInDomain: boolean = true): ScalePoint[] {
		let axis = stepInDomain ? this.domain : this.range;


		if (axis.end >= axis.start !== step > 0) {
			// flip
			axis = {
				start: axis.end,
				end: axis.start
			};
		}

		let stepNums = Linear.steps(axis.start, axis.end, step);

		return stepNums.map((num, index, arr) => {
			if (stepInDomain) {
				return {
					domainVal: num,
					rangeVal: this.project(num)
				};
			}

			return {
				domainVal: this.unproject(num),
				rangeVal: num
			};
		});
	}

/**
 * Project a value from the domain to the range, that is x onto y.
 * @return {Number}        The projected value
 * @example
 *     Linear.project(1, 0, 2, 0, 20); //10
 */
	static project(val: number, domainStart: number, domainEnd: number, rangeStart: number, rangeEnd: number) {
		return ((val - domainStart) / (domainEnd-domainStart)) * (rangeEnd - rangeStart) + rangeStart ;
	}

/**
 * Reverse project a value from the range to the domain, that is y onto x.
 * @example
 *     Linear.unproject(10, 0, 2, 0, 20); //1
 */
	static unproject(val: number, domainStart: number, domainEnd: number, rangeStart: number, rangeEnd: number) {
		return ((val - rangeStart) / (rangeEnd-rangeStart)) * (domainEnd - domainStart) + domainStart ;
	}

	/**
	 * Create an arithmetic sequence from `min` to `max`, stepping by `num`.
	 * @example `Linear.steps(7, 13, 2)` returns `[7, 9, 11, 13]`
	 */
	static steps(min: number, max: number, num: number) {

		let lim = ((max - min) / num);
		// deal with floating point (lack of) precision
		lim = Math.floor(lim + 0.00000000000001);

		let a = [min];

		for(var i = 1; i<=lim; ++i){
		 a[i]=min+i*num;
		}

		return a;
	}

  /**
   * Create an arithmetic sequence from `min` to `max`, divided in `num` segments.
   * @return Number[] The sequence; it is (num+1) in length
   * @example
   *     `Linear.divisions(7, 13, 2)` returns `[7, 10, 13]`
   */
	static divisions(min: number, max: number, num: number) {
		var step = (max - min) / num,
		a = [min];

		for(var i = 1; i < num; ++i){
		 a[i] = min + i * step;
		}

		a[num] = max;

		return a;
	}

  /**
   * Find value along along continuum a...b
   * at value f where f === 0 returns a
   * and f === 1 return b
   * @method  interpolate
   * @static
   * @param {Number} a The first number
   * @param {Number} b The second number
   * @param {Number} f The coefficient
   * @return {Number} The interpolated value
   * @example
   *     Linear.interpolate(5, 6, 0.5); //5.5
   **/
	static interpolate(a: number, b: number, f: number) {
		return a + (b - a) * f;
	}
}
