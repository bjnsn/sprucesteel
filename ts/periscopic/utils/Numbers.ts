const intCntUnits = [1, 2, 5, 10];
const intCntBndUnits = [1.5, 3.5, 7.5];
const cntUnits = [1, 2, 2.5, 5, 10];
const cntBndUnits = [1.5, 2.25, 3.75, 7.5];

export const MAX_VALUE = Number.MAX_VALUE;
export const MIN_VALUE = Number.MIN_VALUE;
export const POSITIVE_INFINITY = Number.POSITIVE_INFINITY;
export const NEGATIVE_INFINITY = Number.NEGATIVE_INFINITY;

export const locale = {
	decimal_mark: '.',
	thousands_separator: ','
};

export default class Numbers {

	/*
	* Finds an appropriate, nearby power of ten multiplied by 1,2,2.5, or 5
	* and excluding decimals greater than 1; these are natural counting
	* units. See Wall Street Journal info viz guide, page 52
	* For example: 0.01,0.02,0.025,0.05,0.1,0.2,0.25,0.5,1,2,5,10,20,25,50,100,200,250,500
	* @ param f:Float; a number close to the desired unit
	* @ param {String} rounding ['nearest', 'up', 'down'], default 'nearest'
	* @ return Float; a number that is a natural counting unit
	*/
	static countingUnit(f: number, rounding: 'up' | 'down' | 'nearest', integer: boolean = false): number {
		let units: number[];
		let bnds: number[];

		if (integer) {
			units = intCntUnits;
			bnds = intCntBndUnits;
			f = Math.max(1, f);
		} else {
			units = cntUnits;
			bnds = cntBndUnits;
		}

	  let pow = Math.log(f) / Math.log(10),
		tare = pow < 0 ? 1 + pow % 1 : pow % 1,
		mult = Math.pow(10, tare);

	  //now find
	  let i: number;
	  switch (rounding) {
		case 'up':
		  i = units.length - 2;

		  while (i >= 0 && units[i] >= mult) {
			  i -= 1;
		  }
		  i += 1;
		  break;

		case 'down':
		  i = units.length - 1;

		  while (i > 0 && units[i] > mult) {
			  i -= 1;
		  }

		  break;

		case 'nearest':
		default:
		  i = bnds.length - 1;

		  while (i >= 0 && bnds[i] > mult) {
			  i -= 1;
		  }
		  i++;
		  break;
	  }


	  return units[i] * Math.pow(10, pow - tare);
	}

	/**
	 * Step from one counting unit to the next, either up or down
	 * @param {Float} the current counting unit
	 * @param {Boolean} whether to step up (true, default) or down (false)
	 **/
	static nextCountingUnit(current: number, up: boolean, integer: boolean = false): number {
		if (up || up === undefined) {
			return Numbers.countingUnit(current * 1.01, 'up', integer);
		} else {
			return Numbers.countingUnit(current * 0.99, 'down', integer);
		}
	}

	/**
	* Get the number of decimal places in a number.
	**/
	static decimalPlaces(f: number) {
		var i = 0;
		while (f % 1 > 0) {
			f *= 10;
			i++;
		}
		return i;
	}

	static toFixed(f: number, places: number) {
		return f.toFixed(places);
	}

	/**
	 * Reduce number of significant figures in a number.
	 **/
	static toSigFigs(f: number, places: number) {
		//-- Note that toPrecision truncates instead of rounding in <=IE8
		//-- so results may vary slightly
		return parseFloat(f.toPrecision(places));
	}
	/**
	 * Get the number of significant figures in a number.
	 **/
	static findSigFigs(num: number): number {
		var s = num.toString(),
			i = 0,
			l = s.length,
			begin = 0,
			end = 0,
			dot = -1;

		while (i < l && s[i] === '0' || s[i] === '.') {
			i++;
		}

		if (i === l) {
			return 0;
		}

		begin = i;
		i++;
		end = i;

		while (i < l) {
			if (s[i] === '0') {
			} else if (s[i] === '.') {
				dot = i;
			} else {
				end = i + 1;
			}

			i++;
		}

		return end - begin - (dot > begin && dot < end ? 1 : 0);

	}
	/**
	 * Get glyphs on a number string without decimal
	 */
	static findFigs(num: number) {
		var s = num.toString();
		return s.length - (s.indexOf('.') < 0 ? 0 : 1);
	}
	/**
	* Converts an ascii string to an integer; useful for seeding
	* random numbers with from a string value.
	* Note: may overflow int, and wrap, depending on string length
	**/
	static asciiToInt(str: string) {
		var n = 0,
			l = str.length,
			i = -1;
		//convert str to number
		while (++i < l) {
			n = (n << 8) + str.charCodeAt(i);
		}
		return n;
	}

	static commaDelimited(num: number, comma?: string, period?: string) {
		comma = comma || locale.thousands_separator;
		period = period || locale.decimal_mark;

	  var n: string = num + '';
		n += '';
		var x = n.split('.');
		var x1 = x[0];
		var x2 = x.length > 1 ? period + x[1] : '';
		var rgx = /(\d+)(\d{3})/;
		while (rgx.test(x1)) {
			x1 = x1.replace(rgx, '$1' + comma + '$2');
		}
		return x1 + x2;
	}
	/**
	* Crude seeded random number generator; useful when results must be reproduced;
	* Do not use when predictability would be detrimental.
	**/
	static seedRandom(n: number) {
		n *= 2557;
		return (((n * 1.093) % 13) + ((n * 1.097) % 7) + ((n * 1.201) % 17)) % 1;
	}
	/**
	 * Return the string abbreviation for place values in powers of 1000.
	 **/
	static kiloAbbrev(pow: number) {
		pow = Math.floor((pow / 3) - 1);
		return pow < 0 || pow > 3 ? "" : ["k", "m", "b", "t"][pow];
	}
	/**
	 * Return the string name for place values in powers of 1000.
	 **/
	static kiloName(pow: number) {
		pow = Math.floor((pow / 3) - 1);
		return pow < 0 || pow > 3 ? "" : ["Thousand", "Million", "Billion", "Trillion"][pow];
	}

	/**
	 * Return the power rounded down to a multiple of three.
	 **/
	static kiloPower(pow: number) {
		return Math.floor(pow / 3) * 3;
	}

	/**
	 * Adjust
	 **/
	static adjustTensPower(n: number, pow: number) {
		//return n * Math.pow(10, pow); //more rounding errors!
		return n / (n !== 0 ? Math.pow(0.1, pow) : 1);
	}

	static powerOf(n: number) {
		var pow = Math.log(n) / Math.log(10);

		//handle rounding errors
		return Math.pow(10, Math.ceil(pow)) <= n
			? Math.ceil(pow)
			: Math.floor(pow);
	}

	static maxDecimals(n: number, dec: number) {
		return Math.round(Math.pow(10, dec) * n) / Math.pow(10, dec);
	}

	static powerAbbrev(n: number, unitOnly: boolean, figures: number, useSigFigs: boolean) {

		unitOnly = unitOnly || false;
		figures = figures === undefined ? 2 : figures;
		var pow = Numbers.kiloPower(Numbers.powerOf(n));
		var formatter = useSigFigs ? Numbers.toSigFigs : Numbers.maxDecimals;

		return (unitOnly ? "" : formatter(Numbers.adjustTensPower(n, -pow), figures)) + Numbers.kiloAbbrev(pow);
	}
	static powerComponents(n: number, figures: number, useSigFigs: boolean) {

		figures = figures === undefined ? 2 : figures;
		var pow = Numbers.kiloPower(Numbers.powerOf(n));
		var formatter = useSigFigs ? Numbers.toSigFigs : Numbers.maxDecimals;

		return { number: formatter(Numbers.adjustTensPower(n, -pow), figures) || 0, abbrev: Numbers.kiloAbbrev(pow) };
	}

	static powerName(n: number, unitOnly: boolean, figures: number, useSigFigs: boolean) {

		unitOnly = unitOnly || false;
		figures = figures === undefined ? 2 : figures;
		var pow = Numbers.kiloPower(Numbers.powerOf(n));
		var formatter = useSigFigs ? Numbers.toSigFigs : Numbers.maxDecimals;

		return (unitOnly ? "" : formatter(Numbers.adjustTensPower(n, -pow), figures) + ' ') + Numbers.kiloName(pow);
	}

	/**
	 * @param Int Amount to which all ints should sum
	 * @param Array<Float> Decimals that sum to 1
	 * @return A list of ints that sum to 'sum' and
	 * are approximately proportional to the decimals in 'floats'
	 **/
	static floatsToIntSumArray(sum: number, floats: number[]): number[] {
		var i: number,
			l = floats.length,
			ints: number[] = [],
			count = 0;
		for (i = 0; i < l; ++i) {
			count += ints[i] = Math.round(sum * floats[i]);
		}

		if (count === sum) {
			return ints;
		} else {
			var ordered: {val: number, idx: number}[] = [],
				dif = Math.abs(count - sum),
				dir = sum > count ? 1 : -1;
			for (i = 0; i < l; ++i) {
				ordered[i] = { val: ints[i], idx: i };
			}
			ordered.sort(function(a, b) { return b.val - a.val; });


			for (i = 0; i < dif; ++i) {
				ordered[0].val += 1 * dir;
				ordered.push(ordered.shift());
			}

			for (i = 0; i < l; ++i) {
				ints[ordered[i].idx] = ordered[i].val;
			}
			return ints;
		}
	}
	/**
	 * Rounds a number when it is within a threshold above and below the corresponding integer.
	 * @param  {Number} num        The number to round
	 * @param  {Number} upThresh   Max amount to snap down from (upThresh of 0.01 would allow snapping from 1.01 to 1.0)
	 * @param  {Number} downThresh Max amount to snap up from (downThresh of 0.01 would allow snapping from 0.99 to 1.0)
	 * @return {Number}            The resulting number
	 */
	static snap(num: number, upThresh: number, downThresh: number) {
		var rnd = Math.round(num), delta = num - rnd;
		return delta <= upThresh && delta >= -downThresh ? rnd : num;
	}

	static formatSigFigs(num: number, places: number) {
		num = Numbers.toSigFigs(num, places);
		let str = num.toString();
		let curPlaces = Numbers.findFigs(num);

		if (curPlaces < places && curPlaces === str.length) {
			str += locale.decimal_mark;
		}

		while(curPlaces < places) {
			str += '0';
			curPlaces ++;
		}

		return str;
	}

	static formatMaxDecimals(n: number, dec: number) {
		return Numbers.maxDecimals(n, dec).toString();
	}


	static formatPercent(
		num: number,
		{
			percentSymbol = '%',
			places = 0,
			transform = Numbers.formatMaxDecimals
		} :
		{
			percentSymbol?: string,
			places?: number,
			transform?: {(num: number, figures: number): string}
		} =
		{}
	) {
		return transform(num * 100, places) + percentSymbol;
	}

	static ordinal(n: number) {
		/**
		* Appropriate for english. Gets suffix for integer
		* numbers such as '1st', '2nd', '3rd'.
		**/
		const rem100 = n % 100;

		if (rem100 < 10 || rem100 > 20) {

			const rem10 = n % 10;

			switch(rem10) {
				case 1:
					return 'st';
				case 2:
					return 'nd';
				case 3:
					return 'rd';
			}
		}

		return 'th';
	}
}
