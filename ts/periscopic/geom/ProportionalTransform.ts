/**
 * Describes an affine transformation without any distortion (skew or change in proportions) of the subject. Can describe a viewport transformation.
 *
 * @author brett@periscopic.com
 */

import Rectangle from './Rectangle';
import Point from './Point';



export default class ProportionalTransform {
	constructor(
		public scale: number = 1,
		public x: number = 0,
		public y: number = 0
	){}

	/**
	 * Get an identity transformation.
	 */
	static identity() {
		return new ProportionalTransform();
	}

	/**
	 * Transform a point.
	 */
	transformPoint(x: number, y: number): Point {
		return new Point(
			x * this.scale + this.x,
			y * this.scale + this.y
		);
	}

	/**
	 * Get an array representing an affine matrix.
	 */
	toMatrix(): number[] {
		return [this.scale, 0, 0, this.scale, this.x, this.y];
	}

	/**
	 * Get copy of this affine matrix at a specific precision.
	 */
	toPrecision(p: number = 1000000): ProportionalTransform {
		p = p || 1000000;

		return new ProportionalTransform(
			(this.scale * p | 0) / p,
			(this.x * p | 0) / p,
			(this.y * p | 0) / p
		);
	}

	/**
	 * Get a string matrix representation (as used by CSS transform). Use of toPrecision solves issues where number.toString represents in scientific notation.
	 */
	toMatrixString(precision: number = 1000000): string {
		return 'matrix(' + this.toPrecision(precision).toMatrix().join(',') + ')';
	}

	/**
	 * Get a string representation
	 */
	toString(): string {
		return 'proportionaltransform( scale:' + this.scale +', x: '+ this.x +', y: ' + this.y+' )';
	}


	/**
	 * Get the inverse transform.
	 */
	getInverse(): ProportionalTransform {
		return new ProportionalTransform(
			1 / this.scale,
			-this.x / this.scale,
			-this.y / this.scale
		);
	}

	/**
	 * Get a transform that reflect this multiplied by another transform
	 */
	multiply(t: ProportionalTransform): ProportionalTransform {
		return ProportionalTransform.multiply(this, t);
	}

	/**
	 * Get a transform that reflect another transform multiplied by this.
	 */
	premultiply(t: ProportionalTransform) {
		return ProportionalTransform.multiply(t, this);
	}

	/**
	 * Change this transform to reflect this multiplied by another transform
	 */
	multiplyInPlace(t: ProportionalTransform): this {
		return ProportionalTransform.multiply(this, t, this);
	}

	/**
	 * Change this transform to reflect another transform multiplied by this
	 */
	premultiplyInPlace(t: ProportionalTransform): this {
		return ProportionalTransform.multiply(t, this, this);
	}

	/**
	 * Inverse transform a point.
	 */
	inverseTransformPoint(x: number, y: number): Point {
		return new Point(
			(x - this.x) / this.scale,
			(y - this.y) / this.scale
		);
	}

	/**
	 * Transform a rectangle.
	 */
	transformRect(x: number, y: number, width: number, height: number): Rectangle {
		var tl = this.transformPoint(x, y);

		return new Rectangle(
			tl.x,
			tl.y,
			width * this.scale,
			height * this.scale
		);
	}

	/**
	 * Inverse transform a rectangle.
	 */
	inverseTransformRect(x: number, y: number, width: number, height: number): Rectangle {
		var tl = this.inverseTransformPoint(x, y);

		return new Rectangle(
			tl.x,
			tl.y,
			width / this.scale,
			height / this.scale
		);
	}

	/**
	 * Get a clone of this transform.
	 */
	clone(): ProportionalTransform {
		return new ProportionalTransform(
			this.scale,
			this.x,
			this.y
		);
	}

	/**
	 * Set this values of this transform.
	 */
	set(scale: number, x: number, y: number): void {
		this.scale = scale;
		this.x = x;
		this.y = y;
	}

	/**
	 * Check if this transform is equal to another by its values (not reference).
	 */
	equals(other: ProportionalTransform): boolean {
		return this.equalsValues(other.scale, other.x, other.y);
	}

	/**
	 * Check if this transform is equal to specified values.
	 */
	equalsValues(scale: number, x: number, y: number): boolean {
		return this.x === x &&
			this.y === y &&
			this.scale === scale;
	}

	/**
	 * Multiply two transforms in order setting the result on a target transform, creating the target if not provided.
	 */
	static multiply<T extends ProportionalTransform> (
		a: ProportionalTransform,
		b: ProportionalTransform,
		target: T = new ProportionalTransform() as T
	): T
	{

		target.set(
			a.scale * b.scale,
			a.x * b.scale + b.x,
			a.y * b.scale + b.y
		);

		return target;
	}
}

