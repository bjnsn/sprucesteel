import React = require('react');
import EmailAsync from './EmailAsync';
import { IServicesPageData } from '../app/interfaces';
import { RichText } from 'prismic-reactjs';
import PrismicConfig from '../app/PrismicConfig';

export default class Services extends React.PureComponent<IServicesPageData> {
	render() {
		const { services } = this.props;
		return (
			<div className="services">
				<div
					className="img-slice"
					style={{
						backgroundSize: 'cover',
						backgroundImage:
							'url(/public/brand/paper_flowers_slice.jpg)',
						height: '150px'
					}}
				/>
				<div className="main-col">
					<div className="col-shell">
						{services.map((s, idx) => (
							<div className="service" key={idx}>
								<div className="description">
									<RichText
										render={s.title}
										linkResolver={
											PrismicConfig.linkResolver
										}
									/>
									<RichText
										render={s.description}
										linkResolver={
											PrismicConfig.linkResolver
										}
									/>
								</div>
							</div>
						))}

						{/* <div className="service">
							<div className="description">
								<h5>Window Display Design</h5>Tell{' '}
								<em>your story</em> to your potential customers
								through art, humor, light, color and materials.
							</div>
						</div>
						<div className="service">
							<div className="description">
								<h5>Custom Art Installations</h5>Create art with
								a sculptural flare that is tailored to your
								needs and connects with your community.
							</div>
						</div>

						<div className="service">
							<div className="description">
								<h5>Design Consultations</h5>
								<em>Space planning</em> to <em>Finish</em> and{' '}
								<em>Material</em> selections including quick
								sketches, storyboards and simple floor
								layouts/plans.
							</div>
						</div>

						<div className="service">
							<div className="description">
								<h5>
									3D Modeling, Rendering &amp; Sketches
								</h5>Generating graphic images to communicate
								design ideas through <em>Hand sketches</em>,{' '}
								<em>3D models</em> and <em>Rendered Images</em>.
							</div>
						</div> */}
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
