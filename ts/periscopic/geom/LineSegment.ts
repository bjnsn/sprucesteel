/**
 * Describes a line in 2d space.
 *
 * @author brett@periscopic.com
 */

import Point, {IXy} from './Point';
import Line from './Line';
import MathUtils from '../math/Utils';

let tempLine: Line;

export default class LineSegment {
	private _x1: number;
	private _x2: number;
	private _y1: number;
	private _y2: number;
	private _line: Line;

	public get x1(): number {
        return this._x1;
    }

    public get x2(): number {
        return this._x2;
    }

    public get y1(): number {
        return this._y1;
    }

    public get y2(): number {
        return this._y2;
    }

    public set x1(n: number)
    {
        this._x1 = n;
        this._line.x = n;
        this._line.slopeX = this._x2 - this._x1;
    }

    public set x2(n: number)
    {
        this._x2 = n;
        this._line.slopeX = this._x2 - this._x1;
    }

    public set y1(n: number)
    {
        this._y1 = n;
        this._line.y = n;
        this._line.slopeY = this._y2 - this._y1;
    }

    public set y2(n: number)
    {
        this._y2 = n;
        this._line.slopeY = this._y2 - this._y1;
    }


	constructor(
		x1: number,
		y1: number,
		x2: number,
		y2: number
	) {
		this._line = new Line(x1, y1, x2 - x1, y2 - y1);

		this._x1 = x1;
		this._x2 = x2;
		this._y1 = y1;
		this._y2 = y2;
	}

	length(): number {
		return Point.distance(
			this._x1,
			this._y1,
			this._x2,
			this._y2
		);
	}

	/**
	 * Get the point on this line segment nearest to another point.
	 */
	getNearestPoint(p: IXy): Point {
		let pt = this._line.getNearestPoint(p);

		let minX = this._x1;
		let maxX = this._x2;
		let minY = this._y1;
		let maxY = this._y2;

		if (minX > maxX) {
			let tmp = minX;
			minX = maxX;
			maxX = tmp;
		}

		if (minY > maxY) {
			let tmp = minY;
			minY = maxX;
			maxY = tmp;
		}

		pt.x = MathUtils.clamp(pt.x, minX, maxX);
		pt.y = MathUtils.clamp(pt.y, minY, maxY);

		return pt;
	}
}

