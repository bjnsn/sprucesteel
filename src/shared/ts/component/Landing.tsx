import React = require('react');
import SlideImage from './SlideImage';

export default class SlidesWrap extends React.PureComponent<any> {
	render() {
		return (
			<div className="slidesWrap">
				<ul className="slides">
					<li>
						<SlideImage
							path="public/slides/bernards-home-chocolate-lives"
							extension="jpg"
						/>
					</li>
					<li>
						<div className="slidesFooter active">
							<a className="slidesTout" href="us.php">
								<span className="smallCaps">
									Telling Stories
								</span>
								We create art that connects people to your shop
								and your story.
							</a>
						</div>
					</li>
					<li>
						<SlideImage
							path="public/slides/bernards-wine-jealous"
							extension="jpg"
						/>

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
						<SlideImage
							path="public/slides/lady-di-wreath"
							extension="jpg"
						/>
					</li>
					<li className="spaced-slide">
						<SlideImage
							path="public/slides/lady-di-tea-two"
							extension="jpg"
						/>
						<div className="quotation">
							<div className="quotation-shell">
								Such creative and beautiful ideas. Our
								customer&rsquo;s have really enjoyed Spruce
								&amp; Steel&rsquo;s work.
								<div className="attribution">
									Lady Di&rsquo;s British Shop &amp; Tearoom
								</div>
							</div>
						</div>
					</li>
				</ul>
			</div>
		);
	}
}
