import React = require('react');
import LinearScale from '../../../geom/scales/Linear';
import MathUtils from '../../../math/Utils';


export interface ISliderProps {
	tx?: number;
	ty?: number;
	minVal: number;
	maxVal: number;
	curVal: number;
	width: number;
	pad: number;
	className?: string;
	constrainer?:{(v: number, props: ISliderProps): number};
	setter: {(v: number, dragging: boolean): any};
	renderHandle: {(): React.ReactElement<SVGElement>};
}

interface ISliderState {
	dragging?: boolean;
	startX?: number;
	startVal?: number;
}

export default class slider extends React.Component<ISliderProps, ISliderState> {

	state: ISliderState;

	private scaleX: LinearScale;

	constructor(props: ISliderProps) {
		super(props);

		this.state = {
			dragging: false,
			startX: 0,
			startVal: 0
		};

		const {
			minVal,
			maxVal,
			pad,
			width
		} = props;

		this.scaleX = new LinearScale()
			.setDomain(minVal, maxVal)
			.setRange(pad, pad + width);
	}

	private constrain(val: number) {
		const {
			constrainer
		} = this.props;

		return constrainer ? constrainer(val, this.props) : val;
	}

	handleMouseDown = (e: React.MouseEvent<SVGElement>) => {
		this.cleanup();

		this.setState({
			dragging: true,
			startX: e.clientX,
			startVal: this.props.curVal
		});

		document.addEventListener('mousemove', this.docMouseMove);
		document.addEventListener('mouseup', this.docMouseUp);
	}

	gutterClick = (e: React.MouseEvent<SVGElement>) => {
		const box = (this.refs['gutter'] as SVGElement).getBoundingClientRect();
		const delta = e.clientX - box.left;
		const rawVal = this.scaleX.unproject(delta);
		const val = this.constrain(rawVal);
		this.props.setter(val, false);
	}

	docMouseMove = (e: MouseEvent ) => {
		const delta = e.clientX - this.state.startX;
		let x = this.scaleX.project(this.state.startVal) + delta;
		const rawVal = this.scaleX.unproject(x);
		const val = this.constrain(rawVal);
		this.props.setter(val, true);
	}

	docMouseUp = (e: MouseEvent) => {
		this.cleanup();

		this.setState({
			dragging: false
		});


		this.props.setter(this.props.curVal, false);
	}

	cleanup() {
		if (this.state.dragging) {
			document.removeEventListener('mousemove', this.docMouseMove);
			document.removeEventListener('mouseup', this.docMouseUp);
		}
	}

	componentWillUnmount() {
		this.cleanup();
	}

	render() {
		let {
			curVal,
			pad,
			width,
			className,
			renderHandle,
			tx,
			ty
		} = this.props;

		tx = tx || 0;
		ty = ty || 0;

		const fullWidth = pad * 2 + width;

		let classes = ['slider'];

		if (className) {
			classes.push(className);
		}

		return <g className={classes.join(' ')} transform={`translate(${tx} ${ty})`}>
			<line className="slider-rail" x="0" x2={fullWidth} y1="0.5" y2="0.5" />
			<rect className="slider-gutter" ref="gutter"
				onClick={this.gutterClick}
				x="0" width={fullWidth} y="-10" height="21"
			/>
			<g	className="slider-handle"
				onMouseDown={this.handleMouseDown}
				transform={`translate(${this.scaleX.project(curVal)} 0)`}
			>
			{
				renderHandle()
			}
			</g>
		</g>;
	}
}

