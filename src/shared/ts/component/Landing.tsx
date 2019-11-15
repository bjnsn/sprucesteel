import React = require('react');
import SlideImage from './SlideImage';
import RouterSetup from '../router/redux/RouterSetup';
import { Section } from '../nav/state';
import { IHomePageData } from '../app/interfaces';
import StatelessRouterSetup from '../router/redux/StatelessRouterSetup';

interface IProps extends IHomePageData {
	router: StatelessRouterSetup<any>;
}

export default class SlidesWrap extends React.PureComponent<IProps> {
	anchorWrap(linkState: any, content: JSX.Element, attrs?: any) {
		const { router } = this.props;
		const href = router.encodeAsHref(linkState);
		return (
			<a
				href={href}
				onClick={
					router instanceof RouterSetup
						? router.onClickPartial(href)
						: null
				}
				{...attrs}
			>
				{content}
			</a>
		);
	}

	render() {
		const { leadimage } = this.props;

		return (
			<div className="slidesWrap">
				<ul className="slides">
					<li>
						{this.anchorWrap(
							{
								nav: { section: Section.clients }
							},
							<SlideImage slide={leadimage} />
						)}
					</li>
					<li>
						<div className="slidesFooter active">
							{this.anchorWrap(
								{
									nav: { section: Section.our_company }
								},
								<span>
									<span className="smallCaps">
										Telling Stories
									</span>
									We create art that connects people to your
									shop and your story.
								</span>,
								{ className: 'slidesTout' }
							)}
						</div>
					</li>
					{/*<li>
						<SlideImage path="public/slides/bernards-wine-jealous.jpg" />

						<div className="quotation">
							<div className="quotation-shell">
								The best decision I made year one was working
								with Spruce &amp; Steel.
								<div className="attribution">
									Chocolates by Bernard, Lake Oswego
								</div>
							</div>
						</div>
					</li>

					<li className="spaced-slide">
						<SlideImage path="public/slides/lady-di-wreath.jpg" />
					</li>*/}
				</ul>
			</div>
		);
	}
}
