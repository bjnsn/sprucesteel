import React = require('react');
import Collapsible from './Collapsible';


interface IAccordionProps {
	autoAdvance?: boolean;
	className: string;
	items: {label: string, content: JSX.Element}[]
}

interface IAccordionState {
	selectIndex: number;
}

export default class Accordion extends React.Component<IAccordionProps, IAccordionState> {
	constructor(props: IAccordionProps) {
		super(props);

		this.state = {
			selectIndex: 0
		};
	}

	private onLabelClick = (e: React.MouseEvent<HTMLElement>) => {
		let selectIndex = parseInt(e.currentTarget.getAttribute('data-index'), 10);
		let targIndex = selectIndex;

		if (this.state.selectIndex === targIndex) {
			targIndex = -1;

			if (this.props.autoAdvance) {
				const len = this.props.items.length;

				if (selectIndex <  len - 1) {
					targIndex = selectIndex + 1;
				} else if (selectIndex > 0) {
					targIndex = 0;
				}
			}

		}

		this.setState({selectIndex: targIndex})
	}

	render() {
		const {
			items,
			className
		} = this.props;

		const {
			selectIndex
		} = this.state;

		return <div className={['accordion', className].join(' ')}>
		{

			items.map((item, idx) => {
				const {
					content,
					label
				} = item;

				let labelClasses = ["accordion-section-label"];
				let collapsibleClasses = ['accordion-collapsible', className + '-collapsible'];

				const collapsed = idx !== selectIndex;

				if (collapsed) {
					labelClasses.push('collapsed');
				}

				return <div className="accordion-section" key={ idx }>
					<div className={ labelClasses.join(' ') } data-index={ idx} onClick={ this.onLabelClick }>
					{ label }
					</div>
					<Collapsible
						collapsed={collapsed}
						durationMs={ 300 }
						className={ collapsibleClasses.join(' ') }
					>
					{content}
					</Collapsible>

				</div>;

			})
		}
		</div>;
	}
}
