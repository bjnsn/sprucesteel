import React = require('react');
import RouterSetup from '../router/redux/RouterSetup';
import { Section, NavState } from '../nav/state';

interface IProps {
	nav: NavState;
}

export default class Header extends React.PureComponent<IProps> {
	render() {
		const { nav } = this.props;
		let router = RouterSetup.instance;

		return (
			<header>
				<div className="logo-block">
					{Header.createDeepLink(router.encodeAsHref({}), '', 'logo')}
				</div>
				<div className="right-block">
					<div className="description">WINDOW DISPLAY DESIGN</div>
					<ul className="menu">
						{[
							{
								label: 'Our Company',
								section: Section.our_company
							},
							{
								label: 'What We Do',
								section: Section.what_we_do
							},
							{
								label: 'Clients',
								section: Section.clients
							}
						].map((data, idx) => {
							let classes = ['menu-item'];

							if (data.section === nav.section) {
								classes.push('active');
							}
							return (
								<li className={classes.join(' ')} key={idx}>
									{Header.createDeepLink(
										router.encodeAsHref({
											nav: { section: data.section }
										}),
										data.label
									)}
								</li>
							);
						})}
					</ul>
				</div>
			</header>
		);
	}

	static createDeepLink(href: string, content: string, className?: string) {
		return (
			<a
				className={className}
				onClick={RouterSetup.instance.onClickPartial(href)}
				href={href}
			>
				{content}
			</a>
		);
	}
}
