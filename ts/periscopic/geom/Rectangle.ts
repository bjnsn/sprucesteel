/**
 * Describes a rectangle in 2d space.
 *
 * @author brett@periscopic.com
 */

import Point from './Point';

export interface IRect {
	x: number;
	y: number;
	width: number;
	height: number;
}

export default class Rectangle implements IRect {
	constructor(
		public x: number,
		public y: number,
		public width: number,
		public height: number
	) {
		// TODO: assert width/height >= 0
	}

	/**
	 * Set the values of the rectangle coordinates/dimensions.
	 */
	set(x: number, y: number, width: number, height: number): void {
		this.x = x;
		this.y = y;
		this.width = width;
		this.height = height;
	};

	/**
	 * Check if this rectangle intersects with another.
	 */
	hasIntersection(other: IRect): boolean {
		var intersects = Math.max(this.x, other.x) < Math.min(this.x + this.width, other.x + other.width) &&
			Math.max(this.y, other.y) < Math.min(this.y + this.height, other.y + other.height);

		return intersects;
	};

	/**
	 * Gets the intersection of this rectangle with another.
	 */
	getIntersection(other: IRect): Rectangle {
		var minX = Math.max(this.x, other.x),
		maxX = Math.min(this.x + this.width, other.x + other.width),
		minY = Math.max(this.y, other.y),
		maxY = Math.min(this.y + this.height, other.y + other.height);

		if(
			maxX > minX &&
			maxY > minY
		) {
			return new Rectangle(
				minX,
				minY,
				maxX - minX,
				maxY - minY
			);
		} else {
			return null;
		}
	}

	/**
	 * Gets the union of this rectangle with one or more others. Optimized for case where only 1 rectangle is passed.
	 */
	getUnion(...rects: IRect[]): Rectangle {
		rects.push(this);
		return Rectangle.getUnion(rects);
	}

	/**
	 * Get the union of rectangles. Accepts a variable number of arguments
	 */
	static getUnion(rects: IRect[]): Rectangle {
		// TODO: assert one or more rectangles
		var r,
		minX = Number.POSITIVE_INFINITY,
		minY = Number.POSITIVE_INFINITY,
		maxX = Number.NEGATIVE_INFINITY,
		maxY = Number.NEGATIVE_INFINITY,
		i, l;

		for(i=0, l=rects.length; i<l; ++i) {
			r = rects[i];
			minX = Math.min(minX, r.x),
			maxX = Math.max(maxX, r.x + r.width);
			minY = Math.min(minY, r.y);
			maxY = Math.max(maxY, r.y + r.height);
		}

		return new Rectangle(
			minX,
			minY,
			maxX - minX,
			maxY - minY
		);
	}

	/**
	 * Checks if the values of two rectangles are equal.
	 */
	isEqual(other: IRect): boolean {
		return this.x === other.x &&
			this.y === other.y &&
			this.width === other.width &&
			this.height === other.height;
	}

	/**
	 * Increases the size of the rectangle while maintaing the center point.
	 */
	inflate(dx: number, dy: number): void {
		this.x -= dx;
		this.y -= dy;
		this.width += 2 * dx;
		this.height += 2 * dy;
	}

	/**
	 * Gets a clone of this rectangle.
	 */
	clone(): Rectangle {
		return new Rectangle(
			this.x,
			this.y,
			this.width,
			this.height
		);
	}

	/**
	 * Check if this rectangle contains another rectangle.
	 */
	containsRect(other: IRect): boolean {
		return other.x >= this.x &&
			other.y >= this.y &&
			other.x + other.width <= this.x + this.width &&
			other.y + other.height <= this.y + this.height;
	}

	/**
	 * Check if specified point is in the rectangle
	 */
	containsPoint(pt: Point): boolean {
		return this.containsCoordinates(pt.x, pt.y);
	}

	/**
	 * Check if specified coordinates are in the rectangle
	 */
	containsCoordinates(x: number, y: number): boolean {
		return x >= this.x &&
			y >= this.y &&
			x <= this.x + this.width &&
			y <= this.y + this.height;
	}

	/**
	 * Get the vector from the closest part of the rectangle to a point.
	 */
	vectorToPoint(x: number, y: number): Point {
		var dx = 0,
		dy = 0;

		if(x < this.x) {
			dx = x - this.x;
		} else if(x > this.x + this.width) {
			dx = x - (this.x + this.width);
		}

		if(y < this.y) {
			dy = y - this.y;
		} else if(y > this.y + this.height) {
			dy = y - (this.y + this.height);
		}

		return new Point(dx, dy);
	}


	/**
	 * Get the center of the rectangle
	 */
	getCenter(): Point {
		return new Point(this.x + this.width * 0.5, this.y + this.height * 0.5);
	}

	/**
	 * Cast to a string representation
	 */
	toString(): string {
		return 'rectangle(x: ' + this.x + ', y: '+ this.y + ', width: ' + this.width + ', height: ' + this.height + ')';
	}
}
