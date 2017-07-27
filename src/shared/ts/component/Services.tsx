import React = require('react');
import EmailAsync from './EmailAsync';

export default class Services extends React.PureComponent<any> {
	render() {
		return (
			<div className="services">
				<div className="main-col">
					<div className="col-shell">
						<div className="service">
							<img src="/public/services/window-display.png" />
							<div className="description">
								<h5>Window Display Design</h5>Tell{' '}
								<em>your story</em> to your potential customers
								through art, humor, light, color and materials.
							</div>
						</div>
						<div className="service">
							<img src="/public/services/sculpture.png" />
							<div className="description">
								<h5>Custom Art Installations</h5>Create art with
								a sculptural flare that is tailored to your
								needs and connects with your community.
							</div>
						</div>

						<div className="service">
							<img src="/public/services/materials.png" />
							<div className="description">
								<h5>Design Consultations</h5>
								<em>Space planning</em> to <em>Finish</em> and{' '}
								<em>Material</em> selections including quick
								sketches, storyboards and simple floor
								layouts/plans.
							</div>
						</div>

						<div className="service">
							<img src="/public/services/render.png" />
							<div className="description">
								<h5>
									3D Modeling, Rendering &amp; Sketches
								</h5>Generating graphic images to communicate
								design ideas through <em>Hand sketches</em>,{' '}
								<em>3D models</em> and <em>Rendered Images</em>.
							</div>
						</div>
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
