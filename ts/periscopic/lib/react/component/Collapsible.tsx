import React = require('react');

enum stateTypes {
	complete,
	trigger,
	anchor
}

interface IProps {
	collapsedClassName?: string;
	className?: string;
	collapsed: boolean;
	durationMs: number;
	component?: string;
}

interface IState {}

export default class Collapsible extends React.Component<IProps, IState> {
	private hasRendered: boolean = false;
	private delayTmr: any;
	private stateType: stateTypes = stateTypes.complete;
	private internalRenderFlag: boolean = false;
	private prevCollapsed: boolean;

	constructor(props: IProps) {
		super(props);
	}

	private registerTransition = () => {
		const dur =
			this.stateType === stateTypes.anchor ? 0 : this.props.durationMs;

		this.delayTmr = setTimeout(this.onTransitionComplete, dur);
	};

	private onTransitionComplete = () => {
		this.delayTmr = null;
		this.internalRenderFlag = true;

		switch (this.stateType) {
			case stateTypes.anchor:
				this.stateType = stateTypes.trigger;
				break;
			case stateTypes.trigger:
				this.stateType = stateTypes.complete;
				break;
		}

		this.setState({});
		this.internalRenderFlag = false;
	};

	componentDidMount() {
		this.hasRendered = true;
	}

	render() {
		const { collapsed, className, collapsedClassName } = this.props;

		const wrapper = this.refs['wrapper'] as HTMLElement;
		var height: string;

		if (this.hasRendered && !this.internalRenderFlag) {
			clearTimeout(this.delayTmr);

			if (this.prevCollapsed === collapsed) {
				this.stateType = stateTypes.complete;
			} else {
				this.stateType = stateTypes.anchor;
			}
		}

		switch (this.stateType) {
			case stateTypes.complete:
				// set to final state
				if (collapsed) {
					height = '0px';
				} else {
					height = null;
				}

				break;
			case stateTypes.trigger:
				// set to target state
				if (collapsed) {
					height = '0px';
				} else {
					height = wrapper.scrollHeight + 'px';
				}

				this.registerTransition();

				break;

			case stateTypes.anchor:
				// since transitioning requires both start and end
				if (this.prevCollapsed) {
					height = '0px';
				} else {
					height = wrapper.scrollHeight + 'px';
				}

				this.registerTransition();
				break;
		}

		this.prevCollapsed = collapsed;

		const { children } = (this.props as any) as { children: Element[] };

		let classes = ['collapsible'];

		if (className) {
			classes.push(className);
		}

		if (
			collapsedClassName &&
			collapsed &&
			this.stateType === stateTypes.complete
		) {
			classes.push(collapsedClassName);
		}

		// using this syntax rather than JSX so custom component tag
		// can be used
		return React.createElement(
			this.props.component || 'div',
			// props
			{
				className: classes.join(' '),
				style: { height }
			},
			//children
			[
				<div
					className="collapsible-wrapper"
					ref="wrapper"
					key="collapsible-wrapper"
				>
					{children}
				</div>
			]
		);
	}
}
