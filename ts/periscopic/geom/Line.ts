/**
 * Describes a line in 2d space.
 *
 * @author brett@periscopic.com
 */

import Point, {IXy} from './Point';


export default class Line {
	constructor(
		public x: number,
		public y: number,
		public slopeX: number,
		public slopeY: number
	) {}


	/**
	 * Get the slope of this line (slopeY/slopeX)
	 */
	getSlope(): number {
		return this.slopeY / this.slopeX;
	};

	/**
	 * Get the distance from the line to a point.
	 */
	distance(p: IXy): number  {
		return this.getNearestPoint(p).distance(p)
	}

	/**
	 * Get the point on this line nearest to another point.
	 */
	getNearestPoint(p: IXy): Point {
		var ortho = new Line(
			p.x,
			p.y,
			-this.slopeY,
			this.slopeX
		);

		return this.intersect(ortho);
	}

	/**
	 * Get the intersection point of this and another line. Returns `null` where lines are parallel.
	 *
	 * @param  {wordmap.geom.Line} other
	 * @return {wordmap.geom.Point|null}
	 */
	intersect(other: Line): Point {

		let yCoord: number;
		let xCoord: number;

		if(this.slopeX === 0 || other.slopeX === 0) {
			// Has a vertical line

			if(this.slopeX === other.slopeX){
				// Both vertical, either 0 or infinite intersections
				return null;
			}

			let vert: Line;
			let notVert: Line;

			if(this.slopeX === 0) {
				vert = this;
				notVert = other;
			} else {
				vert = other;
				notVert = this;
			}

			xCoord = vert.x;

			// Solve for y based on line 2
			yCoord = notVert.y + notVert.getSlope() * (xCoord - notVert.x);

		}else{

			// Slopes of lines
			let m1: number = this.getSlope();
			let m2: number = other.getSlope();

			if(m1 === m2){
				// Parallel, no intersection
				return null;
			}

			// Solve for x
			xCoord = (this.y - other.y + m2 * other.x - m1 * this.x) / (m2 - m1);

			// Solve for y
			yCoord = this.y + m1 * (xCoord - this.x);
		}

		return new Point(
			xCoord,
			yCoord
		);
	}
}

