import React = require('react');
import EmailAsync from './EmailAsync';
import { IClient } from '../app/interfaces';
import ClientStub from './ClientStub';

interface IProps {
	clients: IClient[];
}

export default class Clients extends React.PureComponent<IProps> {
	props: IProps;

	render() {
		let { clients } = this.props;
		clients = clients.filter(c => c.includeInClientsPage);
		return (
			<div className="clients">
				<div className="main-col">
					<div className="col-shell">
						{clients.map(client => {
							return (
								<ClientStub {...{ client }} key={client.id} />
							);
						})}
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
