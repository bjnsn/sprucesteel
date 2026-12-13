export function getPaymentAmountError(cents: number | null): string | null {
	if (
		cents === null ||
		!Number.isSafeInteger(cents) ||
		cents < 0 ||
		cents > 99999999
	) {
		return 'Enter a valid USD amount.';
	}
	if (cents > 0 && cents < 50) {
		return 'Enter $0.00 or an amount of at least $0.50.';
	}
	return null;
}
