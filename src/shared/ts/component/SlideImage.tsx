import React = require('react');

interface IProps {
	path: string;
}

export default class SlideImage extends React.PureComponent<IProps> {
	props: IProps;

	render() {
		const { path } = this.props;
		const opts = SlideImage.getImageOpts(path) as any;
		return <img {...opts} />;
	}

	static getImageOpts(path: string) {
		const { base, fileName } = SlideImage.getPathParts(path);

		return {
			srcSet: `${base}320/${fileName} 320w,
								${base}480/${fileName} 480w,
								${base}800/${fileName} 800w,
								${base}1360/${fileName} 1360w`,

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
