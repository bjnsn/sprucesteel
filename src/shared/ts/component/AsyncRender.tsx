import React = require('react');
// A component which asynchronously render such that
// it is not rendered in HTML from server but is rendered dynamically in client
// Helps with preventing scraping of emails by bots.

interface IState {
	ready: boolean;
}

export default class AsyncRender extends React.Component<any, any> {
	state: IState;
	tmr: any;

	constructor(props) {
		super(props);
		this.state = { ready: false };
	}

	componentDidMount() {
		this.tmr = setTimeout(() => {
			this.setState({ ready: true });
		}, 0);
	}

	componentWillUnmount() {
		clearTimeout(this.tmr);
	}

	render() {
		const { ready } = this.state;

		if (!ready) {
			return null;
		}

		return this.props.children || null;
	}
}
