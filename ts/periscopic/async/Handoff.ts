/**
 * Provides a method for two related elements to provide data
 * needed for continuity (e.g visual) without knowing about eachother.
 * When a both elements have 'checked-in' the currently active callbacks will be resolved with an object that has any data that the entering and leaving elements provided.
 * NOTE: unlike `Promise` these callbacks are resolved synchronously by default.
*/

export interface IHandoffData<EnterT, LeaveT> {
	enter: EnterT;
	leave: LeaveT;
}

export interface IHandoffCallback<EnterT, LeaveT> {
	(data: IHandoffData<EnterT, LeaveT>): void;
}

export default class Handoff<EnterT, LeaveT> {
	private _enterVal: EnterT;
	private _leaveVal: LeaveT;
	private _enterReady: boolean;
	private _leaveReady: boolean;
	private _cbs: IHandoffCallback<EnterT, LeaveT>[];
	private _iteration: number;
	private _graceTimer: any;

	get iteration() {
		return this._iteration;
	}

	constructor(private graceMS = 0, private resolveAsync = false) {
		if (graceMS < 0) {
			throw '`graceMS` of at least 0 is required';
		}

		this.freshen(true);
	}

	private freshen = (reset: boolean = false) => {
		if (reset) {
			this._iteration = -1;
		}

		this._iteration += 1;
		this._enterReady = this._leaveReady = false;
		this._enterVal = null;
		this._leaveVal = null;
		this._cbs = [];
		clearTimeout(this._graceTimer);
	};

	private culminateIfReady() {
		if (this._enterReady && this._leaveReady) {
			// if ready, culminate
			const cbs = this._cbs;
			const enter = this._enterVal;
			const leave = this._leaveVal;

			this.freshen();

			// callback all
			const callAll = () => {
				cbs.forEach(cb => cb({ enter, leave }));
			};

			if (this.resolveAsync) {
				setTimeout(callAll, 0);
			} else {
				callAll();
			}
		} else {
			// otherwise, freshen at grace-period
			// unless culminated before
			clearTimeout(this._graceTimer);
			this._graceTimer = setTimeout(this.freshen, this.graceMS);
		}
	}

	on(cb: IHandoffCallback<EnterT, LeaveT>) {
		if (this._cbs.indexOf(cb) === -1) {
			this._cbs.push(cb);
		}
		return this;
	}

	off(cb: IHandoffCallback<EnterT, LeaveT>) {
		const idx = this._cbs.indexOf(cb);
		if (idx >= 0) {
			// remove item without mutating original
			this._cbs = this._cbs.slice(0).splice(idx, 1);
		}
		return this;
	}

	hasEnter() {
		return this._enterReady;
	}

	hasLeave() {
		return this._leaveReady;
	}

	reset() {
		this.freshen(true);
	}

	// checkin and expose anything necessary from leaving element
	registerLeave(val?: LeaveT) {
		this._leaveVal = val;
		this._leaveReady = true;
		this.culminateIfReady();
		return this;
	}

	// checkin and expose anything necessary from entering element
	registerEnter(val?: EnterT, readyCallback?: () => void) {
		this._enterVal = val;
		this._enterReady = true;
		this.culminateIfReady();
		return this;
	}
}
