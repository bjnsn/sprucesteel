import React = require('react');
import { IClient, IProject } from '../app/interfaces';
import SlideImage from './SlideImage';
import { Section } from '../nav/state';
import Icon from './Icon';
import {
	CSSTransition,
	TransitionGroup,
	Transition,
} from 'react-transition-group';
import PDOM = require('prismic-dom');

interface INavProps {
	slideIndex: number;
	project: IProject;
	incrementSlideIndexBy: { (amt: number): void };
}

class ProjectNav extends React.PureComponent<INavProps> {
	decrement = () => {
		this.props.incrementSlideIndexBy(-1);
	};

	increment = () => {
		this.props.incrementSlideIndexBy(1);
	};

	render() {
		const { project, slideIndex } = this.props;
		const { gallery } = project;
		let classes = ['project-nav'];

		if (gallery.length <= 1) {
			classes.push('disabled');
		}

		return (
			<div className={classes.join(' ')}>
				<div className="nav-arrow" onClick={this.decrement}>
					<Icon sprite={require('../../icon/prev-arrow.svg')} />
				</div>
				{slideIndex + 1} / {gallery.length}
				<div className="nav-arrow" onClick={this.increment}>
					<Icon sprite={require('../../icon/next-arrow.svg')} />
				</div>
			</div>
		);
	}
}

interface IProps {
	project: IProject;
	client: IClient;
}

interface IState {
	slideIndex: number;
}

export default class Project extends React.PureComponent<IProps, IState> {
	props: IProps;
	state: IState;

	constructor(props, state) {
		super(props, state);
		this.state = { slideIndex: 0 };
	}

	increment = () => {
		this.incrementSlideIndexBy(1);
	};

	incrementSlideIndexBy = (amt: number) => {
		const { slideIndex } = this.state;
		const { project } = this.props;
		const { gallery } = project;

		let idx = (slideIndex + amt + gallery.length) % gallery.length;
		this.setSlideIndex(idx);
		this.preloadNextImage();
	};

	setSlideIndex = (slideIndex: number) => {
		this.setState({ slideIndex });
	};

	render() {
		const { project, client } = this.props;
		const { slideIndex } = this.state;
		const { name, gallery, caption } = project;
		return (
			<div className="project">
				<div className="project-head">
					<div className="project-title-bar">
						<h4>{PDOM.RichText.asText(name)}</h4>
						{(() => {
							if (caption && caption.length) {
								return (
									<div className="caption">
										{PDOM.RichText.asText(caption)}
									</div>
								);
							}
						})()}
					</div>
					<ProjectNav
						{...{
							project,
							slideIndex,
							incrementSlideIndexBy: this.incrementSlideIndexBy,
						}}
					/>
				</div>

				{(() => {
					return (
						<TransitionGroup
							className="gallery"
							component="div"
							onClick={this.increment}
						>
							<CSSTransition
								classNames="fade"
								timeout={300}
								key={slideIndex}
							>
								<div className="slide">
									<SlideImage
										slide={project.gallery[slideIndex]}
									/>
								</div>
							</CSSTransition>
						</TransitionGroup>
					);
					/*return <div className="gallery" onClick={this.increment}>
					<div className="slide"><SlideImage path={image}/></div>
					</div>;*/
				})()}
			</div>
		);
	}

	componentDidMount() {
		this.preloadNextImage();
	}

	private preloadNextImage() {
		// make sure current images get loaded (or at least well underway)
		setTimeout(this._preloadNextImage, 250);
	}

	private _preloadNextImage = () => {
		const { project, client } = this.props;
		const { gallery } = project;
		const { slideIndex } = this.state;
		let nextIndex = (slideIndex + 1 + gallery.length) % gallery.length;

		let opts = SlideImage.getImageOpts(gallery[nextIndex]);
		let img = new Image();
		img.sizes = opts.sizes;
		img.srcset = opts.srcSet;
	};
}
