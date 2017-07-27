/**
 * @author brett@periscopic.com
 */

export interface IXy {
	x: number;
	y: number;
}


/**
 * Describes a point in 2d space.
 */
export default class Point implements IXy {
	constructor(
		public x: number,
		public y: number
	) {}

	/**
	 * Get the distance from this to another point.
	 */
	distance(p: IXy): number {
		return Point.distance(this.x, this.y, p.x, p.y);
	}

	/**
	 * Get the distance from this to the coordinates of another point.
	 */
	distanceToCoords(x: number, y: number): number {
		return Point.distance(this.x, this.y, x, y);
	}

	/**
	 * Normalize this point to a specified distance from origin.
	 */
	normalize(length: number = 1): void {
		var x = this.x,
		y = this.y,
		d = Math.sqrt(x * x + y * y);

		this.x = length * x / d;
		this.y = length * y / d;
	}

	/**
	 * Scale the point.
	 */
	scale(scale: number): void {
		this.x *= scale;
		this.y *= scale;
	}


	/**
	 * Get a new point with the same values.
	 */
	clone(): Point {
		return new Point(
			this.x,
			this.y
		);
	}

	/**
	 * Get the distance between the coordinates of two points.
	 */
	static distance(x1: number, y1: number, x2: number, y2: number): number {
		var dx = x1 - x2,
		dy = y1 - y2;

		return Math.sqrt(dx * dx + dy * dy);
	}

	/**
	 * Linearly interpolate between two points
	 */
	static lerp(pt1: IXy, pt2: IXy, coef: number): Point {
		var ip = 1 - coef;

		return new Point(
			pt1.x * ip + pt2.x * coef,
			pt1.y * ip + pt2.y * coef
		);
	}
}
