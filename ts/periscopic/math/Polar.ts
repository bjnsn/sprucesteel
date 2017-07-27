export default class Polar {

	/**
	 * Fit a number to a cyclic range, for example -PI/2 fit to  [0, 2PI] = 3PI/2
	 *
	 * @param  {number} n
	 * @param  {number} range
	 * @return {number} The fit number
	 */
	static cyclicModulo( n: number, range: number ): number {
	  return n < 0 ? range + n % range : n % range;
	}

	/**
	 * Fit a number to an offset cyclic range, for example -350 fit to [-180, 180] = 10
	 *
	 * @param  {number} n
	 * @param  {number} range
	 * @param  {number} offset
	 * @return {number} The fit number
	 */
	static offsetCyclicModulo( n: number, range: number, off: number) {
	  return (n < off ? range : 0) + ((n - off) % range) + off;
	}
}

