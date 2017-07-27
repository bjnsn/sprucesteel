/**
 * Represents an affine transformation matrix, and provides tools for constructing and concatenating matrixes.
* Based on the EaselJS Matrix2D class.
 *
 * @author brett@periscopic.com
 */
import Point from './Point';


export interface ITransform {
	x: number;
	y: number;
	scaleX: number;
	scaleY: number;
	rotation: number;
	skewX: number;
	skewY: number;
}

export default class Matrix2D {
	// Position (0, 0) in a 3x3 affine transformation matrix.
	public a: number;
	// Position (0, 1) in a 3x3 affine transformation matrix.
	public b: number;
	// Position (1, 0) in a 3x3 affine transformation matrix.
	public c: number;
	// Position (1, 1) in a 3x3 affine transformation matrix.
	public d: number;
	// Position (2, 0) in a 3x3 affine transformation matrix.
	public tx: number;
	// Position (2, 1) in a 3x3 affine transformation matrix.
	public ty: number;

	private static _identity: Matrix2D;

	constructor(a?: number, b?: number, c?: number, d?: number, tx?: number, ty?: number
	) {
		this.initialize(a, b, c, d, tx, ty);
	}

	private initialize(a: number = 1, b: number = 0, c: number = 0, d: number = 1, tx: number = 0, ty: number = 0) {
		if (a != null) { this.a = a; }
		this.b = b;
		this.c = c;
		if (d != null) { this.d = d; }
		this.tx = tx;
		this.ty = ty;
	}

	/**
	 * Concatenates the specified matrix properties with this matrix.
	 **/
	prepend(a: number, b: number, c: number, d: number, tx: number, ty: number) {
		const tx1 = this.tx;

		if (a != 1 || b != 0 || c != 0 || d != 1) {
			const a1 = this.a;
			const c1 = this.c;
			this.a  = a1 * a + this.b * c;
			this.b  = a1 * b + this.b * d;
			this.c  = c1 * a + this.d * c;
			this.d  = c1 * b + this.d * d;
		}

		this.tx = tx1 * a + this.ty * c + tx;
		this.ty = tx1 * b + this.ty * d + ty;
	}

	/**
	 * Appends the specified matrix properties with this matrix.
	 **/
	append(a: number, b: number, c: number, d: number, tx: number, ty: number) {
		const a1 = this.a;
		const b1 = this.b;
		const c1 = this.c;
		const d1 = this.d;

		this.a  = a * a1 + b * c1;
		this.b  = a * b1 + b * d1;
		this.c  = c * a1 + d * c1;
		this.d  = c * b1 + d * d1;
		this.tx = tx * a1 + ty * c1 + this.tx;
		this.ty = tx * b1 + ty * d1 + this.ty;
	}

	/**
	 * Prepends the specified matrix with this matrix.
	 **/
	prependMatrix(matrix: Matrix2D) {
		this.prepend(matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty);
	}

	/**
	 * Appends the specified matrix with this matrix.
	 **/
	appendMatrix(matrix: Matrix2D) {
		this.append(matrix.a, matrix.b, matrix.c, matrix.d, matrix.tx, matrix.ty);
	}

	/**
	 * Generates matrix properties from the specified display object transform properties, and prepends them with this matrix.
	 * For example, you can use this to generate a matrix from a display object: var mtx = new Matrix2D();
	 * mtx.prependTransform(o.x, o.y, o.scaleX, o.scaleY, o.rotation);
	 * NOTE: angles (rotation, skewX, skewY) are in degrees.
	 **/
	prependTransform(x: number, y: number, scaleX: number, scaleY: number, rotation: number, skewX: number = 0, skewY: number = 0, regX: number = 0, regY: number = 0) {
		if (rotation%360) {
			var r = rotation*Matrix2D.DEG_TO_RAD;
			var cos = Math.cos(r);
			var sin = Math.sin(r);
		} else {
			cos = 1;
			sin = 0;
		}

		// append the registration offset:
		this.tx -= regX; this.ty -= regY;

		if (skewX || skewY) {
			// TODO: can this be combined into a single prepend operation?
			skewX *= Matrix2D.DEG_TO_RAD;
			skewY *= Matrix2D.DEG_TO_RAD;
			this.prepend(cos*scaleX, sin*scaleX, -sin*scaleY, cos*scaleY, 0, 0);
			this.prepend(Math.cos(skewY), Math.sin(skewY), -Math.sin(skewX), Math.cos(skewX), x, y);
		} else {
			this.prepend(cos*scaleX, sin*scaleX, -sin*scaleY, cos*scaleY, x, y);
		}
	}

	/**
	 * Generates matrix properties from the specified display object transform properties, and appends them with this matrix.
	 * For example, you can use this to generate a matrix from a display object: var mtx = new Matrix2D();
	 * mtx.appendTransform(o.x, o.y, o.scaleX, o.scaleY, o.rotation);
	 * NOTE: angles (rotation, skewX, skewY) are in degrees.
	 **/
	appendTransform(x: number, y: number, scaleX: number, scaleY: number, rotation: number, skewX: number = 0, skewY: number = 0, regX: number = 0, regY: number = 0) {
		if (rotation%360) {
			var r = rotation*Matrix2D.DEG_TO_RAD;
			var cos = Math.cos(r);
			var sin = Math.sin(r);
		} else {
			cos = 1;
			sin = 0;
		}

		if (skewX || skewY) {
			// TODO: can this be combined into a single append?
			skewX *= Matrix2D.DEG_TO_RAD;
			skewY *= Matrix2D.DEG_TO_RAD;
			this.append(Math.cos(skewY), Math.sin(skewY), -Math.sin(skewX), Math.cos(skewX), x, y);
			this.append(cos*scaleX, sin*scaleX, -sin*scaleY, cos*scaleY, 0, 0);
		} else {
			this.append(cos*scaleX, sin*scaleX, -sin*scaleY, cos*scaleY, x, y);
		}

		if (regX || regY) {
			// prepend the registration offset:
			this.tx -= regX*this.a+regY*this.c;
			this.ty -= regX*this.b+regY*this.d;
		}
	}

	/**
	 * Applies a rotation transformation to the matrix.
	 * NOTE: angle in degrees
	 **/
	rotate(angle: number) {
		angle = angle * Matrix2D .DEG_TO_RAD;
		const cos = Math.cos(angle);
		const sin = Math.sin(angle);

		const a1 = this.a;
		const c1 = this.c;
		const tx1 = this.tx;

		this.a = a1*cos-this.b*sin;
		this.b = a1*sin+this.b*cos;
		this.c = c1*cos-this.d*sin;
		this.d = c1*sin+this.d*cos;
		this.tx = tx1*cos-this.ty*sin;
		this.ty = tx1*sin+this.ty*cos;
	}

	/**
	 * Applies a skew transformation to the matrix.
	 * NOTE: angle in degrees
	*/
	skew(skewX: number, skewY: number) {
		skewX = skewX*Matrix2D.DEG_TO_RAD;
		skewY = skewY*Matrix2D.DEG_TO_RAD;
		this.append(Math.cos(skewY), Math.sin(skewY), -Math.sin(skewX), Math.cos(skewX), 0, 0);
	}

	/**
	 * Applies a scale transformation to the matrix.
	 **/
	scale(x: number, y: number) {
		this.a *= x;
		this.d *= y;
		this.tx *= x;
		this.ty *= y;
	}

	/**
	 * Translates the matrix on the x and y axes.
	 **/
	translate(x: number, y: number) {
		this.tx += x;
		this.ty += y;
	}

	/**
	 * Sets the properties of the matrix to those of an identity matrix (one that applies a null transformation).
	 * @method identity
	 **/
	identity() {
		this.a = this.d = 1;
		this.b = this.c = this.tx = this.ty = 0;
	}

	/**
	 * Inverts the matrix, causing it to perform the opposite transformation.
	 **/
	invert() {
		const a1 = this.a;
		const b1 = this.b;
		const c1 = this.c;
		const d1 = this.d;
		const tx1 = this.tx;
		const n = a1*d1-b1*c1;

		this.a = d1/n;
		this.b = -b1/n;
		this.c = -c1/n;
		this.d = a1/n;
		this.tx = (c1*this.ty-d1*tx1)/n;
		this.ty = -(a1*this.ty-b1*tx1)/n;
	}

	/**
	 * Returns true if the matrix is an identity matrix.
	 **/
	isIdentity(): boolean {
		return this.tx == 0 && this.ty == 0 && this.a == 1 && this.b == 0 && this.c == 0 && this.d == 1;
	}

	/**
	 * Returns true if this matrix is equal to the specified matrix (all property values are equal).
	 **/
	equals(matrix: Matrix2D) {
		return this.tx === matrix.tx && this.ty === matrix.ty && this.a === matrix.a && this.b === matrix.b && this.c === matrix.c && this.d === matrix.d;
	};

	/**
	 * Transforms a point according to this matrix.
	 * @method transformPoint
	 * @param {Number} x The x component of the point to transform.
	 * @param {Number} y The y component of the point to transform.
	 **/
	transformPoint(x: number, y: number, target: Point = new Point(0, 0)): Point {
		target.x = x*this.a+y*this.c+this.tx;
		target.y = x*this.b+y*this.d+this.ty;
		return target;
	};

	/**
	 * Decomposes the matrix into transform properties (x, y, scaleX, scaleY, and rotation). Note that this these values
	 * may not match the transform properties you used to generate the matrix, though they will produce the same visual
	 * results.
	 * NOTE: `target` The object to apply the transform properties to. If null, then a new object will be returned.
	*/
	decompose(target?: any): ITransform  {
		// TODO: it would be nice to be able to solve for whether the matrix can be decomposed into only scale/rotation
		// even when scale is negative
		let t: ITransform = (target || {}) as any as ITransform;

		t.x = this.tx;
		t.y = this.ty;
		t.scaleX = Math.sqrt(this.a * this.a + this.b * this.b);
		t.scaleY = Math.sqrt(this.c * this.c + this.d * this.d);

		var skewX = Math.atan2(-this.c, this.d);
		var skewY = Math.atan2(this.b, this.a);

		if (skewX == skewY) {
			t.rotation = skewY/Matrix2D.DEG_TO_RAD;
			if (this.a < 0 && this.d >= 0) {
				t.rotation += (t.rotation <= 0) ? 180 : -180;
			}
			t.skewX = t.skewY = 0;
		} else {
			t.skewX = skewX/Matrix2D.DEG_TO_RAD;
			t.skewY = skewY/Matrix2D.DEG_TO_RAD;
		}
		return t;
	}

	/**
	 * Reinitializes all matrix properties to those specified.
	*/
	reinitialize(a: number, b: number, c: number, d: number, tx: number, ty: number) {
		this.initialize(a,b,c,d,tx,ty);
		return this;
	}


	/**
	 * Returns a clone of the Matrix2D instance.
	 **/
	clone() {
		return new Matrix2D(this.a, this.b, this.c, this.d, this.tx, this.ty);
	}

	/**
	 * Returns a string representation of this object.
	 **/
	toString() {
		return "[Matrix2D (a="+this.a+" b="+this.b+" c="+this.c+" d="+this.d+" tx="+this.tx+" ty="+this.ty+")]";
	}

	// this has to be populated after the class is defined:
	static get identity() {
		return Matrix2D._identity = Matrix2D._identity || Matrix2D.createIdentity();
	}

	private static createIdentity() {
		const id = new Matrix2D();
		Object.freeze(id);
		return id;
	}

	/**
	* Inverse of `mtx.decompose()`
	*/
	static createFromTransform(t: ITransform) {
		let mtx = new Matrix2D();
		mtx.prependTransform(t.x, t.y, t.scaleX, t.scaleY, t.rotation, t.skewX, t.skewY);
		return mtx;
	}

	/**
	 * Multiplier for converting degrees to radians. Used internally by Matrix2D. Read-only.
	 * @property DEG_TO_RAD
	 * @static
	 * @final
	 * @type Number
	 **/
	static DEG_TO_RAD = Math.PI/180;

}
