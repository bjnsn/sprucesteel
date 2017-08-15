import React = require('react');

interface IProps {
	path: string;
}

export default class SlideImage extends React.PureComponent<IProps> {
	props: IProps;

	render() {
		const { path } = this.props;
		const { base, extension } = SlideImage.getPathParts(path);

		const opts = {
			srcSet: `${base}-320w.${extension} 320w,
								${base}-480w.${extension} 480w,
								${base}-800w.${extension} 800w,
								${base}.${extension} 1360w`,

			sizes: `(max-width: 320px) 320px,
					            (max-width: 480px) 480px,
					            (max-width: 800px) 800px,
					            1360px`
		} as any;

		return <img {...opts} />;
	}

	private static getPathParts(path) {
		let idx = path.lastIndexOf('.');
		return {
			base: path.substring(0, idx),
			extension: path.substring(idx + 1)
		};
	}
}
