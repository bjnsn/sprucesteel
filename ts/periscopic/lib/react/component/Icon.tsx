import React = require('react');

interface IProps {
	href: string;
}

const Icon = (props: IProps) => (<svg className="icon">
								<use xlinkHref={props.href} />
							</svg>);

export default Icon;
