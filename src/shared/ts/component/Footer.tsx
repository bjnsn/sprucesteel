import React = require('react');
import { IFooter } from '../app/interfaces';

export default class Footer extends React.PureComponent<{ data?: IFooter }> {
	render() {
		const { data } = this.props;
		return <footer>{data?.copyright}</footer>;
	}
}
