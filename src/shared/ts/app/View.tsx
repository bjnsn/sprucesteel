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
import dummyData = require('../dummyData');

interface IMainProps {
	nav?: any;
	filters?: any;
	btn?: any;
	store?: any;
}

class LowestCommonAncestor extends React.Component<IMainProps, any> {
	render() {
		const { nav, store } = this.props;
		return (
			<div>
				<Header nav={nav} />
				{(() => {
					switch (nav.section) {
						case Section.our_company:
							return <Us />;
						case Section.what_we_do:
							return <Services />;
						case Section.clients:
							let client = dummyData.clients.filter(c => c.id === nav.clientId)[0];

							if (client) {
								return <Client {...{client}} />;
							}

							return <Clients clients={dummyData.clients} />;
						default:
							return <Landing {...dummyData.landing}/>;
					}
				})()}
				{/*<Landing />*/}
				{/*<Services />
				<Us />*/}
				<Footer />
			</div>
		);
	}
}

function mapStateToProps(state, ownProps) {
	return {
		nav: state.nav,
		store: ownProps.store
	};
}

export default connect(mapStateToProps)(LowestCommonAncestor as any);
