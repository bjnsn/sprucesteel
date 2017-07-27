

// polyfill
const isArray = Array.isArray !== undefined ? Array.isArray : function(arg: any): boolean {
    return Object.prototype.toString.call(arg) === '[object Array]';
};


// type guards
function isIRgb(rgb: IRgb | IRgbArray): rgb is IRgb {
	return !isArray(rgb);
}

function isIRgba(rgba: IRgba | IRgbaArray): rgba is IRgba {
	return !isArray(rgba);
}

function isIHsb(hsb: IHsb | IHsbArray): hsb is IHsb {
	return !isArray(hsb);
}

export interface IHsb {
	h: number;
	s: number;
	b: number;
}

export interface IHsbArray extends Array<number> {}

export interface IRgb {
	r: number;
	g: number;
	b: number;
}

export interface IRgbArray extends Array<number>{}

export interface IRgba extends IRgb {
	a: number;
}

export interface IRgbaArray extends Array<number>{}

type HexColor = string;

/**
 * Color conversion and interpolation tool.
 * HSB conversions based on Mr Doob's color utility class.
 * @author Brett Johnson
 * @static
 */

export default class Colors {
	/**
	 * Unweighted conversion of rgb number to mono
	 * @method  rgbNumToGrayNum
	 * @param {Number} rgb
	 * @return {Number} mono [0-255]
	 */
	static rgbNumToGrayNum(n): number {
		return ((255 & n) + ((65280 & n) >> 8) + ((16711680 & n) >> 16)) / 3;
	}

	/**
	 * Convert mono Number to rgb Number
	 * @method  grayNumToRgbNum
	 * @param {Number} mono [0-255]
	 * @return {Number} rgb
	 */
	static grayNumToRgbNum(mono: number): number {
		return (mono << 16) + (mono << 8) + mono;
	}

	/**
	 * Convert rgb Number to rgb channels
	 * @method  numToRgb
	 * @param {Number} rgb
	 * @return  {IRgb} rgb channels
	 */
	static numToRgb(n: number): IRgb {
		return {
			r: (16711680 & n) >> 16,
			g: (65280 & n) >> 8,
			b: 255 & n
		};
	}

	/**
	 * Convert rgba Number to rgba channels
	 * @method  numToRgba
	 * @param {Number} rgba number
	 * @return {IRgba} rgba channels
	 */
	static numToRgba(n: number): IRgba {
		return {
			r: 255 & n >> 24,
			g: (16711680 & n) >> 16,
			b: (65280 & n) >> 8,
			a: 255 & n
		};
	}

	static rgbToArray(rgb: IRgb): IRgbArray {
		return [
			rgb.r,
			rgb.g,
			rgb.b
		];
	}

	static rgbaToArray(rgba: IRgba): IRgbaArray {
		return [
			rgba.r,
			rgba.g,
			rgba.b,
			rgba.a
		];
	}

	/**
	 * Convert rgb channels to rgb Number
	 * @method rgbToNum
	 * @param {IRgb} r  An rgb object
	 * @return {Number} The rgb number
	 */

	 /**
	 * Convert rgb channels to rgb Number
	 * @method rgbToNum
	 * @param {Number} r
	 * @param {Number} g
	 * @param {Number} b
	 * @return {Number} The rgb number
	 */
	static rgbToNum(red: number|IRgb|IRgbaArray, green?: number, blue?: number): number {
		let r: number;
		let g: number;
		let b: number;

		if(typeof(red) === 'object') {
			let rgb = Colors.normalizeRgb(red);
			g = rgb.g;
			b = rgb.b;
			r = rgb.r;
		} else {
			r = red;
			g = green;
			b = blue;
		}

		return (r << 16) + (g << 8) + b;
	}

	/**
	 * Convert rgba channels to rgba Number
	 * @method  rgbaToNum
	 * @param {IRgba} rgba An rgba object
	 * @return {Number}
	 */

	/**
	 * Convert rgba channels to rgba Number
	 * @method  rgbaToNum
	 * @param {Number} red
	 * @param {Number} green
	 * @param {Number} blue
	 * @param {Number} alpha
	 * @return {Number}
	 */
	static rgbaToNum(red: number|IRgba|IRgbaArray, green?: number, blue?: number, alpha?: number): number {
		let r: number;
		let g: number;
		let b: number;
		let a: number;

		if(typeof(red) === 'object') {
			let rgba = Colors.normalizeRgba(red);
			g = rgba.g;
			b = rgba.b;
			r = rgba.r;
			a = rgba.a;
		} else {
			r = red;
			g = green;
			b = blue;
			a = alpha;
		}
		return (r << 24) + (g << 16) + (b << 8) + a;
	}

	/**
	 * Interpolate rgb numbers and returns an rgb number
	 * @method  interpolate
	 * @param {Number} color 1
	 * @param {Number} color 2
	 * @param {Number} interpolation number [0-1]
	 * @return {Number} rgb value
	 */
	static interpolate(c1: number, c2: number, f: number): number {
		var co1 = Colors.numToRgb(c1),
		co2 = Colors.numToRgb(c2),
		chn = Colors.interpolateChannels(co1, co2, f);

		return Colors.rgbToNum(chn.r, chn.g, chn.b);
	}

	/**
	 * Interpolate between two rgb channels objects
	 * @method  interpolateChannels
	 * @param {IRgb} color 1
	 * @param {IRgb} color 2
	 * @param {Number} interpolation number [0-1]
	 * @return {IRgb} rgb channels
	 */
	static interpolateChannels( co1: IRgb, co2: IRgb, f: number): IRgb {
		return {
			r: Math.round(co1.r * (1 - f) + co2.r * f),
			g: Math.round(co1.g * (1 - f) + co2.g * f),
			b: Math.round(co1.b * (1 - f) + co2.b * f)
		};
	}

	/**
	 * Converts hsb to an rgb channels object
	 * @method  hsbToRgb
	 * @param {IHsb} hsb The hsb object
	 * @return {IRgb} rgb channels
	 */

	/**
	 * Converts hsb to an rgb channels object
	 * @method  hsbToRgb
	 * @param {Number} hue The hue component
	 * @param {Number} sat The saturation component
	 * @param {Number} brt The brightness component
	 * @return {IRgb} rgb channels
	 */

	static hsbToRgb(hue: number | IHsb | IHsbArray, sat: number, brt: number): IRgb {
		var red, grn, blu, i, f, p, q, t;
		let h: number;

		if(typeof(hue)==='object') {
			let hsb = Colors.normalizeHsb(hue);
			sat = hsb.s;
			brt = hsb.b;
			hue = hsb.h;
		} else {
			h = hue;
		}

		h%=360;

		if (brt === 0){
			return {r: 0, g: 0, b: 0};
		}

		sat/=100;
		brt/=100;
		h/=60;
		i=Math.floor(h);
		f=h - i;
		p=brt * (1 - sat);
		q=brt * (1 - (sat * f));
		t=brt * (1 - (sat * (1 - f)));

		switch (i) {
			case 0:
				red=brt;
				grn=t;
				blu=p;
				break;
			case 1:
				red=q;
				grn=brt;
				blu=p;
				break;
			case 2:
				red=p;
				grn=brt;
				blu=t;
				break;
			case 3:
				red=p;
				grn=q;
				blu=brt;
				break;
			case 4:
				red=t;
				grn=p;
				blu=brt;
				break;
			case 5:
				red=brt;
				grn=p;
				blu=q;
				break;
		}

		return {r: red * 255.0, g: grn * 255.0, b: blu * 255.0};
	}


	/**
	 * Converts rgb channels to HSB
	 * @method  rgbToHsb
	 * @param {IRgb} rgb The rgb object
	 * @return {IHsb} hsb
	 */

	/**
	 * Converts rgb channels to HSB
	 * @method  rgbToHsb
	 * @param {Number} red value
	 * @param {Number} green value
	 * @param {Number} blue value
	 * @return {IHsb} hsb
	 */
	static rgbToHsb(red: number | IRgb, grn?: number, blu?: number): IHsb {
		let r: number;
		let g: number;
		let b: number;

		if(typeof(red)==='object') {
			let rgb = Colors.normalizeRgb(red);
			g = rgb.g;
			b = rgb.b;
			r = rgb.r;
		} else {
			r = red;
			g = grn;
			b = blu;
		}

		r /=255;
		g /=255;
		b /=255;

		var x, val, f, i, hue, sat;
		x = Math.min(Math.min(r,g),b);
		val = Math.max(Math.max(r,g),b);
		if(x === val) {
			return { h : null, s : 0.0, b : val * 100};
		}
		f = r === x?g - b:g === x?b - r:r - g;
		i = r === x?3:g === x?5:1;
		hue = Math.floor((i - f / (val - x)) * 60) % 360;
		sat = Math.floor((val - x) / val * 100);
		val = Math.floor(val * 100);
		return {
			h: hue,
			s: sat,
			b: val
		};
	}

	/**
	 * Converts an RGB Number and to hex string notation in form 'FFFFFF'
	 * @method  rgbNumToHex
	 * @param {Number} d The rgb number
	 * @return {String}
	 */
	static rgbNumToHex(d: number): HexColor {
		var c = Colors.numToRgb(d);
		return Colors.rgbToHex(c.r, c.g, c.b);
	}

	/**
	 * Takes channels and returns a hex String
	 * @method  rgbToHex
	 * @param {IRgb} r The rgb object
	 * @return {String} hex value
	 */

	 /**
	 * Takes channels and returns a hex String
	 * @method  rgbToHex
	 * @param {Number} r red value
	 * @param {Number} g green value
	 * @param {Number} b blue value
	 * @return {String} hex value
	 **/
	static rgbToHex(red: number | IRgb | IRgbArray, green?: number, blue?: number): HexColor {
			let r: number;
			let g: number;
			let b: number;

			if(typeof(red)==='object') {
				let rgb = Colors.normalizeRgb(red);
				g = rgb.g;
				b = rgb.b;
				r = rgb.r;
			} else {
				r = red;
				g = green;
				b = blue;
			}


		 //-- Max 24 bit for toString(16)
		var s = (( Math.round(r) << 16 ) + ( Math.round(g) << 8 ) + Math.round(b) ).toString(16);

		while(s.length<6){
			s = '0'+s;
		}
		return s;
	}

	static stringToRgb(str: string): IRgb {
		str = str || '';

		if (/^\s*rgb\(/.exec(str)) {
			// rgb formatted string
			return Colors.rgbStringToRgb(str);
		} else {
			// TODO: test for hex value up front
			// hex formatted string
			return Colors.hexToRgb(str);
		}
	}

	static stringToRgbArray(str: string): IRgbArray {
		return Colors.rgbToArray(Colors.stringToRgb(str));
	}

	static rgbStringToRgb(rgbStr: string ): IRgb {
		if(rgbStr) {

			const ptn = /\s*rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)\s*/;

			const match = ptn.exec(rgbStr);

			if (match === null) {
				throw "Invalid rgb value passed; does not match rgb() format";
			}

			const color = {
				r: parseInt(match[1], 10),
				g: parseInt(match[2], 10),
				b: parseInt(match[3], 10)
			};

			if (Math.max(color.r, color.g, color.b) > 255) {
				throw "Invalid rgb value passed; color channel out of bounds";
			}

			return color;
		}

		throw "Invalid rgb value passed; value falsey";
	}

	/**
	 * Converts a hex string to rgb channels
	 * @method  hexToRgb
	 * @param {String} hex string (e.g. '#FFFFFF', '0xFFFFFF', 'FFFFFF', '#FFF')
	 * @return {IRgb} rgb channels
	 */
	static hexToRgb(hex: string ): IRgb {
		//TODO : handle 3 digit hex vals in form #888
		if(hex) {

			//-- Account for CSS formated strings and strings including radix
			hex = hex.replace(/\s*#/, '').replace('0x', '');

			if(hex.length===3) {
			hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
			}

			if(hex.length===6) {
				var n = parseInt( '0x'+hex, 16 );
				return {
					r: (16711680 & n) >> 16,
					g: (65280 & n) >> 8,
					b: 255 & n
				};
			}

		}

		throw "Invalid hex value passed";
	}

	static hexToRgbArray(hex: string): IRgbArray {
		return Colors.rgbToArray(Colors.hexToRgb(hex));
	}

	/**
	 * Convert a hex string to an hsb object
	 * @method hexToHsb
	 * @param  {String} hex The hex string (e.g. '#FFFFFF', '0xFFFFFF', 'FFFFFF', '#FFF')
	 * @return {IHsb}     The hsb object
	 */
	static hexToHsb(hex: HexColor) {
		return Colors.rgbToHsb(Colors.hexToRgb(hex));
	}


	/**
	 * Convert hsb to a hex string
	 * @method hsbToHex
	 * @param  {IHsb} hsb The hsb object
	 * @return {String}     The hex string (e.g. 'FFFFFF')
	 */

	/**
	 * Convert hsb to a hex string
	 * @method hsbToHex
	 * @param  {Number} hue The hue component
	 * @param  {Number} sat The saturation component
	 * @param  {Number} brt The brightness component
	 * @return {String}     The hex string (e.g. 'FFFFFF')
	 */
	static hsbToHex(hue: number, sat: number, brt: number): HexColor {
		return Colors.rgbToHex(Colors.hsbToRgb(hue, sat, brt));
	}


	private static normalizeRgb(rgb: IRgbArray | IRgb): IRgb {
		if (isIRgb(rgb)) {
			return rgb;
		} else {
			return {
				r: rgb[0],
				g: rgb[1],
				b: rgb[2]
			};
		}
	}

	private static normalizeRgba(rgba: IRgbaArray | IRgba): IRgba {
		if (isIRgba(rgba)) {
			return rgba;
		} else {
			return {
				r: rgba[0],
				g: rgba[1],
				b: rgba[2],
				a: rgba[3]
			};
		}
	}

	private static normalizeHsb(hsb: IHsbArray | IHsb): IHsb {
		if (isIHsb(hsb)) {
			return hsb;
		} else {
			return {
				h: hsb[0],
				s: hsb[1],
				b: hsb[2]
			};
		}
	}

}

