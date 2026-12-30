import React = require('react');
import EmailAsync from './EmailAsync';
import AsyncRender from './AsyncRender';
import { ICompanyPageData } from '../app/interfaces';
import { RichText } from 'prismic-reactjs';
import PrismicConfig from '../app/PrismicConfig';

export default class Us extends React.PureComponent<ICompanyPageData> {
	render() {
		const { description, people = [], background } = this.props;

		return (
			<div className="us">
				<div className="main-col">
					<div className="col-shell">
						<RichText
							render={description}
							linkResolver={PrismicConfig.linkResolver}
						/>

						{people.map((person, index) => {
							return (
								<React.Fragment key={index}>
									<img
										src={person.image.url}
										alt={person.image.alt}
									/>
									<h5 className="subtitle">
										<span className="name">
											<RichText
												render={person.name}
												linkResolver={
													PrismicConfig.linkResolver
												}
											/>
										</span>{' '}
										<span className="position">
											<RichText
												render={person.position}
												linkResolver={
													PrismicConfig.linkResolver
												}
											/>
										</span>
									</h5>
									<RichText
										render={person.copy}
										linkResolver={
											PrismicConfig.linkResolver
										}
									/>
									<span className="action">
										<AsyncRender>
											<RichText
												render={person.contact}
												linkResolver={
													PrismicConfig.linkResolver
												}
											/>
										</AsyncRender>
									</span>
								</React.Fragment>
							);
						})}
						{background && (
							<div className="history">
								<RichText
									render={background}
									linkResolver={PrismicConfig.linkResolver}
								/>
							</div>
						)}
					</div>
				</div>

				<div className="left-col">
					<div className="contact">
						<h5 className="label">Contact Us</h5>

						<EmailAsync name="bonnie" domain="sprucesteel.com" />
					</div>
				</div>
			</div>
		);
	}
}
