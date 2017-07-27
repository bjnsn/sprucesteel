import React = require('react');
import ReactComponentVisibility = require('react-component-visibility');
import Mixins from '../../../utils/Mixins';
import _ = require('lodash');


interface IProps {
	stuckClassName?: string;
	className?: string;
	component?: string;
	style?: React.CSSProperties;
}

interface IState {
	stuck: boolean;
}


export default class PageSticky extends React.Component<IProps, IState> {
	proxy: HTMLElement;

	constructor(props: IProps) {
		super(props);
		this.state = {
			stuck: false
		};
	}

	// checks if component top would be visible without being stuck
	checkComponentVisibility() {

        //let gcs = window.getComputedStyle(domnode, false),
        const dims = this.proxy.getBoundingClientRect();
        const h = window.innerHeight;
        // are we vertically visible?
        this.setState({
        	stuck: 0 >= dims.top
        });
	}

	render() {
		const {
			className,
			stuckClassName,
			style
		} = this.props;

		let classes = [className];

		if (this.state.stuck) {
			classes.push(stuckClassName);
		}

		const {
			children
		} = (this.props as any) as {children: Element[]};

		// using this syntax rather than JSX so custom component tag
		// can be used
		return React.createElement(
			this.props.component || 'div',
			// props
			{
				className: _.compact(classes).join(' '),
				style
			},
			[
				<span
					key="page-top-proxy"
					style={{width: '0', height: '0'}}
					ref={(el) => {this.proxy = el}}
				/>,
				... children
			]
		);
	}
}

const ClassCompatRCV = _.omit(ReactComponentVisibility, ['getInitialState']);

Mixins.apply(PageSticky, [{prototype: ClassCompatRCV}], {defaults: true});

