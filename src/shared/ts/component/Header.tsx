import React = require('react');
import RouterSetup from '../router/redux/RouterSetup';
import { Section } from '../nav/state';

export default class Header extends React.PureComponent<any> {
	render() {
		let router = RouterSetup.instance;

		return (
			<header>
				<div className="logo-block">
					{Header.createDeepLink(router.encodeAsHref({}), '', 'logo')}
				</div>
				<div className="right-block">
					<div className="description">WINDOW DISPLAY DESIGN</div>
					<ul className="menu">
						<li>
							{Header.createDeepLink(
								router.encodeAsHref({
									nav: { section: Section.our_company }
								}),
								'Our Company'
							)}
						</li>
						<li>
							{Header.createDeepLink(
								router.encodeAsHref({
									nav: { section: Section.what_we_do }
								}),
								'What We Do'
							)}
						</li>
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
