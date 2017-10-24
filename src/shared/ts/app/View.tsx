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

interface IMainProps {
	data?: ISiteData;
	nav?: any;
	filters?: any;
	btn?: any;
	store?: any;
}

class LowestCommonAncestor extends React.Component<IMainProps, any> {
	render() {
		const { nav, data } = this.props;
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
							let client = data.clients.filter(
								c => c.id === nav.clientId
							)[0];

							if (client) {
								return <Client {...{ client }} />;
							}

							return <Clients clients={data.clients} />;
						default:
							return <Landing {...data.landing} />;
					}
				})()}
				<Footer />
			</div>
		);
	}

	static prefetchData(
		initialState: any,
		callback: { (transformedState: any): void }
	) {
		loadRootRelative('/public/siteData.json').then((text: string) => {
			let data = JSON.parse(text);
			callback({
				...initialState,
				data
			});
		});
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
