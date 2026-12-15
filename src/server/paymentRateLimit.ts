import { rateLimit } from 'express-rate-limit';

export function createPaymentRateLimiter() {
	return rateLimit({
		windowMs: 5 * 60 * 1000,
		limit: 20,
		standardHeaders: 'draft-7',
		legacyHeaders: false,
		handler: (_req, res) => {
			res.set({
				'Cache-Control': 'no-store',
				'Referrer-Policy': 'no-referrer',
			});
			res.status(429)
				.type('text/plain')
				.send('Too many attempts. Please wait and try again.');
		},
	});
}
