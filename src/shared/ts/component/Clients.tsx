import React = require('react');
import EmailAsync from './EmailAsync';
import { IClient } from '../app/interfaces';
import ClientStub from './ClientStub';
import StatelessRouterSetup from '../router/redux/StatelessRouterSetup';

interface IProps {
	clients: IClient[];
	router: StatelessRouterSetup<any>;
}

export default class Clients extends React.PureComponent<IProps> {
	props: IProps;

	render() {
		let { clients, router } = this.props;
		clients = clients.filter((c) => c.includeInClientsPage);
		return (
			<div className="clients">
				<div className="main-col">
					<div className="col-shell">
						{clients.map((client) => {
							return (
								<ClientStub
									{...{ client, router }}
									key={client.id}
								/>
							);
						})}
					</div>
				</div>

				<div className="left-col">
					<div className="contact">
						<h5 className="label">Contact Us</h5>
						<EmailAsync name="bonnie" domain="sprucesteel.com" />
					</div>
				</div>
			</div>
		);
	}
}
