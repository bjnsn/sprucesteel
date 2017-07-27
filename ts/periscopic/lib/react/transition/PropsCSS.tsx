import React = require('react');

/**
* Creates a component with an initial set of props, and then after one animation from passes a second (target) set of props. This facilitates cases where two sets of properties should be animated between with CSS transitions.
*/

interface IProps<ISubProps> {
	initial: ISubProps;
	target: ISubProps;
	component: React.ComponentClass<ISubProps>;
}

const TICK = 17;

interface IState {
	useTarget: boolean;
}

export default class PropsCSSTransition<ISubProps> extends React.Component<
	IProps<ISubProps>,
	IState
> {
	private _tmr: any;
	state: IState;

	constructor() {
		super();
		this.state = { useTarget: false };
	}

	componentDidMount() {
		this._tmr = setTimeout(() => {
			this.setState({ useTarget: true });
		}, TICK);
	}

	componentWillUnmount() {
		clearTimeout(this._tmr);
	}

	render() {
		const { initial, target, component } = this.props;

		const props = this.state.useTarget ? target : initial;

		return React.createElement(component, props);
	}
}
