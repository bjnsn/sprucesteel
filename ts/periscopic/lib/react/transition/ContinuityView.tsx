import React = require('react');
import PropsCSSTransition from './PropsCSS';
import Handoff, { IHandoffData } from '../../../async/Handoff';
import CancelablePromise from '../../es6-promise/Cancelable';
import _ = require('lodash');

/**
 * This is a continuity view; it uses a 'handoff' instance to pass data between this and other continuity views that share compatible `componentProps` types.
 */

export interface IAdvancedProps<ComponentPropsT, SharedPropsT> {
    component: React.ComponentClass<ComponentPropsT>;
    handoff: Handoff<any, SharedPropsT>;
    componentProps: ComponentPropsT;

    // extract elements from props that will be shared
    // with other views via handoffs
    unproject: (props: ComponentPropsT) => SharedPropsT;

    // mix residue shared from another view
    // in with current props to achieve initial state
    project: (props: ComponentPropsT, memory: SharedPropsT) => ComponentPropsT;
}

interface IState<ComponentPropsT> {
    initialData?: ComponentPropsT;
}

export class AdvancedContinuityView<
    ComponentPropsT,
    SharedPropsT
> extends React.PureComponent<
    IAdvancedProps<ComponentPropsT, SharedPropsT>,
    any
> {
    props: IAdvancedProps<ComponentPropsT, SharedPropsT>;
    state: IState<ComponentPropsT>;
    mustRenderTmr: any;

    constructor(
        props: IAdvancedProps<ComponentPropsT, SharedPropsT>,
        state: any
    ) {
        super(props, state);

        if (props.handoff.iteration === 0) {
            // there won't be anything to receive
            this.state = { initialData: props.componentProps };
        } else {
            this.state = {};
        }
    }

    componentWillMount() {
        const { componentProps, handoff } = this.props;

        // 2 ticks
        this.mustRenderTmr = setTimeout(this.onMustRender, 0);

        // what we use if we don't receive a handoff
        //this.setState({initialData: componentProps});

        handoff
            // prepare for any handoff we may get
            .on(this.receiveHandoff)
            // handshake that we're done on our side
            .registerEnter();
    }

    private clearAsync() {
        clearTimeout(this.mustRenderTmr);
        this.props.handoff.off(this.receiveHandoff);
    }

    private receiveHandoff = (d: IHandoffData<any, SharedPropsT>) => {
        this.clearAsync();

        // should occur before first render if at all
        const { componentProps, project } = this.props;

        this.setState({ initialData: project(componentProps, d.leave) });
    };

    private onMustRender = () => {
        this.clearAsync();

        // didn't receive anything in time
        this.setState({ initialData: this.props.componentProps });
    };

    componentWillUnmount() {
        this.clearAsync();

        const p = this.props;
        p.handoff.registerLeave(p.unproject(p.componentProps));
    }

    render() {
        const { component, componentProps } = this.props;

        const { initialData } = this.state;

        if (initialData) {
            return React.createElement(PropsCSSTransition, {
                initial: initialData,
                target: componentProps,
                component
            });
        }

        return null;
    }
}

export interface IProps<ComponentPropsT> {
    component: React.ComponentClass<ComponentPropsT>;
    handoff: Handoff<any, ComponentPropsT>;
    componentProps: ComponentPropsT;
}

/**
* Wraps the Advanced Continuity View such that the unproject and project functions are identities / pass-through methds.
**/
export default class ContinuityView<
    ComponentPropsT
> extends React.PureComponent<IProps<ComponentPropsT>, any> {
    render() {
        const { component, handoff, componentProps } = this.props;

        return React.createElement(AdvancedContinuityView, {
            component,
            handoff,
            componentProps,
            project: function(next: ComponentPropsT, memory: ComponentPropsT) {
                return memory;
            },
            unproject: function(a: ComponentPropsT) {
                return a;
            }
        });
    }
}
