import React = require('react');
import EmailAsync from './EmailAsync';
import { IClient } from '../app/interfaces';
import Project from './Project';
import PDOM = require('prismic-dom');


interface IProps {
	client: IClient;
}

export default class Client extends React.PureComponent<IProps> {
	props: IProps;

	render() {
		const { client } = this.props;
		const { quote } = client;

		return (
			<div className="client">
				<div className="main-col">
					<div className="col-shell">
						<h3>
							{PDOM.RichText.asText(client.name)}
						</h3>

						{ (() => {
							
							if (quote.text && quote.text.length) {
								return (
									<div className="quote">
										{PDOM.RichText.asText(quote.text)}
										<div className="attribution">
											{PDOM.RichText.asText(quote.attribution)}
										</div>
									</div>
								);
							}
						})() }
						{ client.projects.map((project, idx) => {
							return (
								<Project {...{ project, client }} key={idx} />
							);
						}) }
					</div>
				</div>

				<div className="left-col">
					<div className="contact">
						<h5 className="label">Contact Us</h5>
						<EmailAsync name="hello" domain="sprucesteel.com" />
					</div>
				</div>
			</div>
		);
	}
}
