/**
 * Describes a circle in 2d space.
 *
 * @author brett@periscopic.com
 */

import Rectangle, {IRect} from './Rectangle';
import Point, {IXy} from './Point';
import MathUtils from '../math/Utils';


export interface ICircle {
	x: number;
	y: number;
	radius: number;
}


export default class Circle implements ICircle {
	constructor(
		public x: number,
		public y: number,
		public radius: number
	) {
		// TODO: assert radius >= 0
	}

	/**
	 * Get the length of a chord at the specified distance from the origin of the circle. Returns NaN where circle radius is less than Math.abs(distance).
	 */
	chordLengthAt(distance: number): number {
		if(distance === this.radius) {
			// Handle case where 0 radius circle and 0 distance results in NaN
			// due to divide by zero
			return 0.0;
		}

		return this.radius * 2.0 * Math.cos( Math.asin( distance/this.radius ) );
	}

	/**
	 * Get the distance from the origin of the circle at which the specified chord length occurs. Returns NaN if there is no place on given circle where that chord length occurs.
	 */
	chordDistanceAt(length: number): number {
		return  Math.sin( Math.acos( length / (this.radius * 2.0) ) ) * this.radius;
	}

	/**
	 * Get whether a rectangle is fully contained by this circle.
	 */
	containsRect(rect: IRect): boolean {
		var x2 = rect.x + rect.width,
		y2 = rect.y + rect.height;

		return this.containsCoordinates(rect.x, rect.y) &&
			this.containsCoordinates(rect.x, y2) &&
			this.containsCoordinates(x2, y2) &&
			this.containsCoordinates(x2, rect.y);
	}

	/**
	 * Get whether a rectangle fully contains this circle.
	 */
	containedByRect(rect: IRect): boolean {
		return this.x - this.radius >= rect.x &&
			this.y - this.radius >= rect.y &&
			this.x + this.radius <= rect.x + rect.width &&
			this.y + this.radius <= rect.y + rect.height;
	}

	/**
	 * Constrain this circle by a rectangle
	 */
	constrainByRectInPlace(rect: IRect) {
		Circle.constrainTargetByRect(this.x, this.y, this.radius, rect, this);
	}

	/**
	 * Get whether a rectangle intersects with this circle.
	 */
	hasIntersectionRect(rect: IRect): boolean {
		var nearX = MathUtils.clamp(this.x, rect.x, rect.x + rect.width),
		nearY = MathUtils.clamp(this.y, rect.y, rect.y + rect.height);

		return this.containsCoordinates(nearX, nearY);
	}

	/**
	 * Gets whether coordinates for a point are within this circle.
	 */
	containsCoordinates(x: number, y: number): boolean {
		return Point.distance(x, y, this.x, this.y) <= this.radius;
	};

	/**
	 * Get the rectangular bounds of this circle.
	 */
	getBounds(): Rectangle {
		return new Rectangle(
			this.x - this.radius,
			this.y - this.radius,
			this.radius * 2,
			this.radius * 2
		);
	}

	/**
	 * Get the area of this circle.
	 */
	getArea(): number {
		return Math.PI * this.radius * this.radius;
	}

	static constrainTargetByRect(x: number, y: number, radius: number, rect: IRect, target: IXy) {
		const {clamp} = MathUtils;

		target.x = clamp(x, rect.x + radius, rect.x + rect.width - radius);
		target.y = clamp(y, rect.y + radius, rect.y + rect.height - radius);
	}
}
