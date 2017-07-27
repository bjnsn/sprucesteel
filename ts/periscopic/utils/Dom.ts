
declare var window: any;
declare var document: any;

var supportPageOffset = window.pageXOffset !== undefined;
var isCSS1Compat = ((document.compatMode || "") === "CSS1Compat");


export default class DomUtils {
	// based on polyfill from https://developer.mozilla.org/en-US/docs/Web/API/Window/scrollY
	static getScrollTop(): number {
		return supportPageOffset ? window.pageYOffset : isCSS1Compat ? document.documentElement.scrollTop : document.body.scrollTop;
	}

	static getScrollLeft(): number {
		return supportPageOffset ? window.pageXOffset : isCSS1Compat ? document.documentElement.scrollLeft : document.body.scrollLeft;
	}
}
