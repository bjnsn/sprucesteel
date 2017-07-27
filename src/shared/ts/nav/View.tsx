import React = require('react');
import { NavState, SET, Section } from './state';
/*
import Transcode from '../router/Transcode';
const encode = Transcode.createEnumStringEncoder(Place);
const decode = Transcode.createEnumStringDecoder(Place);

export default class Nav extends React.PureComponent<NavState, any> {
	onTextChange = (e: React.FormEvent<HTMLInputElement>) => {
		const section = Transcode.decodeInt(e.currentTarget.value);
		if (section !== undefined) {
			this.props.store.dispatch({ type: SET, val: { section } });
		}
	};

	onRadioChange = (e: React.FormEvent<HTMLInputElement>) => {
		const place = decode(e.currentTarget.getAttribute('data-value'));
		this.props.store.dispatch({ type: SET, val: { place } });
	};

	render() {
		const { section, place } = this.props;

		return (
			<div>
				<h1 style={{ fontSize: '18px' }}>Nav</h1>
				<input
					type="text"
					value={this.props.section}
					onChange={this.onTextChange}
				/>
				{[
					{ label: 'Paris', value: Place.PARIS },
					{ label: 'Berlin', value: Place.BERLIN },
					{ label: 'London', value: Place.LONDON }
				].map((p, idx) => {
					const id = `place${p.value}`;

					return (
						<div key={idx}>
							<label htmlFor={id}>{p.label}</label>
							<input
								id={id}
								name="places"
								type="radio"
								checked={p.value === place}
								data-value={encode(p.value)}
								onChange={this.onRadioChange}
							/>
						</div>
					);
				})}
			</div>
		);
	}
}*/
