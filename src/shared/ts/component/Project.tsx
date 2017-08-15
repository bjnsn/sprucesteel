import React = require('react');
import { IClient, IProject } from '../app/interfaces';
import SlideImage from './SlideImage';
import { Section } from '../nav/state';


interface IProps {
	project: IProject;
}

export default class Project extends React.PureComponent<IProps> {
	props: IProps;

	render() {
		const { project } = this.props;
		const {name, gallery} = project;
		return (
			<div className="project">
			<h4>{name}</h4>
			<div className="gallery">
			{
				gallery.map((image, idx) => {
					return <div className="slide"><SlideImage path={image} key={idx} /></div>;
				})
			}
			</div>
			</div>
		);
	}
}
