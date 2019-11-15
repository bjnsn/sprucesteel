import React = require('react');
import { IClient } from '../app/interfaces';
import SlideImage from './SlideImage';
import RouterSetup from '../router/redux/RouterSetup';
import { Section } from '../nav/state';
import PDOM = require('prismic-dom');
import StatelessRouterSetup from '../router/redux/StatelessRouterSetup';

interface IProps {
	router: StatelessRouterSetup<any>;
	client: IClient;
}

export default class ClientStub extends React.PureComponent<IProps> {
	props: IProps;

	render() {
		const { client, router } = this.props;
		const href = router.encodeAsHref({
			nav: { section: Section.clients, clientId: client.id }
		});
		return (
			<div className="client-stub">
				<SlideImage slide={client.highlight} />
				<a
					className="overlay"
					onClick={
						router instanceof RouterSetup
							? router.onClickPartial(href)
							: null
					}
					href={href}
				>
					<span className="position">
						<h3>{PDOM.RichText.asText(client.shortName)}</h3>
					</span>
				</a>
			</div>
		);
	}
}
