import React = require('react');

interface IProps {
	path: string;
	extension: string;
}

export default class SlideImage extends React.PureComponent<IProps> {
	props: IProps;

	render() {
		const { path, extension } = this.props;

		const opts = {
			srcSet: `${path}-320w.${extension} 320w,
								${path}-480w.${extension} 480w,
								${path}-800w.${extension} 800w,
								${path}.${extension} 1360w`,

			sizes: `(max-width: 320px) 320px,
					            (max-width: 480px) 480px,
					            (max-width: 800px) 800px,
					            1360px`
		} as any;

		return <img {...opts} />;
	}
}
