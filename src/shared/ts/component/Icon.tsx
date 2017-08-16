import React = require('react');

interface IProps {
	sprite: {default: {id: string}}
}

const Icon = (props: IProps) => (<svg className="icon">
								<use xlinkHref={`#${props.sprite.default.id}`} />
							</svg>);

export default Icon;
