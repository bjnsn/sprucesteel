import React = require('react');
import {IPrismicSlide} from '../app/interfaces';

interface IProps {
	slide: IPrismicSlide
}

export default class SlideImage extends React.PureComponent<IProps> {
	props: IProps;

	render() {
		const { slide } = this.props;
		const opts = SlideImage.getImageOpts(slide) as any;
		return <img {...opts} />;
	}

	static getImageOpts(slide: IPrismicSlide) {
		
		return {
			srcSet: `${slide.tiny.url} 320w,
								${slide.small.url} 480w,
								${slide.medium.url} 800w,
								${slide.url} 1360w`,

			sizes: `(max-width: 320px) 320px,
					            (max-width: 480px) 480px,
					            (max-width: 800px) 800px,
					            1360px`
		};
	}

	private static getPathParts(path) {
		let idx = path.lastIndexOf('/');
		let base: string;
		let fileName: string;

		if (idx >= 0) {
			base = path.substring(0, idx + 1);
			fileName = path.substring(idx + 1);
		} else {
			fileName = path;
			base = '';
		}

		return {
			base,
			fileName
		};
	}
}
