import React = require('react');
import RouterSetup from '../router/redux/RouterSetup';
import { Section, NavState } from '../nav/state';
import Icon from './Icon';
import StatelessRouterSetup from '../router/redux/StatelessRouterSetup';
import { IHeader } from '../app/interfaces';

interface IProps {
	nav: NavState;
	router: StatelessRouterSetup<any>;
	data?: IHeader;
}

interface IState {
	menuExpanded: boolean;
}

export default class Header extends React.PureComponent<IProps> {
	state: IState = { menuExpanded: false };

	onClickMenu = () => {
		if (!this.state.menuExpanded) {
			this.setState({ menuExpanded: true });
		}
	};

	onClickCollapse = () => {
		if (this.state.menuExpanded) {
			this.setState({ menuExpanded: false });
		}
	};

	componentDidMount() {
		document.body.addEventListener('click', this.onClickCollapse);
	}

	componentWillUnmount() {
		document.body.removeEventListener('click', this.onClickCollapse);
	}

	render() {
		const { nav, router, data } = this.props;

		return (
			<header>
				<div className="logo-block">
					{Header.createDeepLink(
						router,
						router.encodeAsHref({}),
						'',
						'logo'
					)}
					<div className="description">{data?.description}</div>
				</div>

				{(() => {
					let classes = ['menu'];
					if (this.state.menuExpanded) {
						classes.push('expanded');
					}
					return (
						<div className={classes.join(' ')}>
							<div
								className="menu-icon"
								onClick={this.onClickMenu}
							>
								<Icon sprite={require('../../icon/menu.svg')} />
							</div>
							<ul className="menu-body">
								{[
									{
										label: 'Our Company',
										section: Section.our_company,
									},
									{
										label: 'What We Do',
										section: Section.what_we_do,
									},
									{
										label: 'Clients',
										section: Section.clients,
									},
								].map((data, idx) => {
									let classes = ['menu-item'];

									if (data.section === nav.section) {
										classes.push('active');
									}
									return (
										<li
											className={classes.join(' ')}
											key={idx}
										>
											{Header.createDeepLink(
												router,
												router.encodeAsHref({
													nav: {
														section: data.section,
													},
												}),
												data.label
											)}
										</li>
									);
								})}
							</ul>
						</div>
					);
				})()}
			</header>
		);
	}

	static createDeepLink(
		router: StatelessRouterSetup<any>,
		href: string,
		content: string,
		className?: string
	) {
		return (
			<a
				className={className}
				onClick={
					router instanceof RouterSetup
						? router.onClickPartial(href)
						: null
				}
				href={href}
			>
				{content}
			</a>
		);
	}
}
