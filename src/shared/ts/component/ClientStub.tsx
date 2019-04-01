import React = require('react');
import { IClient } from '../app/interfaces';
import SlideImage from './SlideImage';
import RouterSetup from '../router/redux/RouterSetup';
import { Section } from '../nav/state';
import PDOM = require('prismic-dom');

interface IProps {
	client: IClient;
}

export default class ClientStub extends React.PureComponent<IProps> {
	props: IProps;

	render() {
		let router = RouterSetup.instance;
		const { client } = this.props;
		const href = router.encodeAsHref({
			nav: { section: Section.clients, clientId: client.id }
		});
		return (
			<div className="client-stub">
				<SlideImage slide={client.highlight} />
				<a
					className="overlay"
					onClick={router.onClickPartial(href)}
					href={href}
				>
					<span className="position">
						<h3>
							{PDOM.RichText.asText(client.shortName)}
						</h3>
					</span>
				</a>
			</div>
		);
	}
}
