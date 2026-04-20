import React = require('react');
import { connect } from 'react-redux';
import Header from '../component/Header';
import Landing from '../component/Landing';
import Services from '../component/Services';
import Clients from '../component/Clients';
import Client from '../component/Client';
import Us from '../component/Us';
import Footer from '../component/Footer';
import { Section } from '../nav/state';
import { ISiteData } from '../interfaces';
import loadRootRelative from '../utils/loadRootRelative';
import Prismic = require('prismic-javascript');
import PrismicConfig from './prismicConfig';
import StatelessRouterSetup from '../router/redux/StatelessRouterSetup';

interface IMainProps {
	router: StatelessRouterSetup<any>;
	data?: ISiteData;
	nav?: any;
	filters?: any;
	btn?: any;
	store?: any;
}

class LowestCommonAncestor extends React.Component<IMainProps, any> {
	render() {
		const { nav, data, router } = this.props;

		return (
			<div>
				<Header nav={nav} router={router} />
				{(() => {
					switch (nav.section) {
						case Section.our_company:
							return <Us {...data.companypage} />;
						case Section.what_we_do:
							return <Services {...data.servicespage} />;
						case Section.clients:
							let client = data.clients.filter(
								c => c.id === nav.clientId
							)[0];

							if (client) {
								return <Client {...{ client }} />;
							}

							return (
								<Clients
									clients={data.clients}
									router={router}
								/>
							);
						default:
							return (
								<Landing {...data.homepage} router={router} />
							);
					}
				})()}
				<Footer />
			</div>
		);
	}
}

function mapStateToProps(state, ownProps) {
	return {
		nav: state.nav,
		data: state.data,
		store: ownProps.store
	};
}

export default connect(mapStateToProps)(LowestCommonAncestor as any);
