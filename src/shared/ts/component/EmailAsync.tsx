import React = require('react');
// A component which asynchronously rehydrates the email such that
// it is not rendered in HTML from server but is rendered dynamically in client
// Helps with preventing scraping of emails by bots.

interface IProps {
	name: string;
	domain: string;
}

interface IState {
	ready: boolean;
}

export default class EmailAsync extends React.Component<IProps, IState> {
	props: IProps;
	state: IState;
	tmr: any;

	constructor(props: IProps) {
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
		const { name, domain } = this.props;
		const { ready } = this.state;

		if (!ready) {
			return <a className="email" />;
		}

		let url = `${name}@${domain}`;

		return (
			<a className="email" href={`mailto:${url}`}>
				{url}
			</a>
		);
	}
}
