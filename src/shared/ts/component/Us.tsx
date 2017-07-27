import React = require('react');
import EmailAsync from './EmailAsync';

export default class Us extends React.PureComponent<any> {
	render() {
		return (
			<div className="us">
				<div className="main-col">
					<div className="col-shell">
						<p>
							At Spruce & Steel, we combine sculptural window
							displays and interior design to tell your story. Our
							ultimate goal is to enliven neighborhoods by
							crafting spaces that build community for all ages.
							We believe your shop can be one of those places.
						</p>
						<img src="/public/bioPhoto2.jpg" alt="Bonnie Johnson" />

						<h5 className="subtitle">
							<span className="name">Bonnie Johnson</span>{' '}
							<span className="position">principle</span>
						</h5>
						<p>
							An ambitious designer who sees potential and is
							eager to give new ideas a try, she believes that
							creative ideas are on the edge of discovery and
							brings these thoughts together through sketching, 3D
							modeling, and building with her hands. Interior
							design is an opportunity to encourage interactions
							between people and their world. Bonnie believes
							materials play a vital role in this experience. She
							can be found hunting through design magazines and
							salvage yards, ballroom dancing with her husband,
							reading Jane Austen novels, or cooking some
							colorful, organic delight.{' '}
							<span className="action">
								Reach her at{' '}
								<EmailAsync
									name="bonnie"
									domain="sprucesteel.com"
								/>.
							</span>
						</p>
					</div>
				</div>

				<div className="left-col">
					<div className="contact">
						<h5 className="label">Contact Us</h5>

						<EmailAsync name="hello" domain="sprucesteel.com" />
					</div>
				</div>
			</div>
		);
	}
}
