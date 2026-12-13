import * as crypto from 'crypto';
import Stripe from 'stripe';
import { Request, Response } from 'express';
import { getPaymentAmountError } from './paymentAmount';
import {
	decryptPaymentLink,
	getPaymentLinkEncryptionKey,
} from './paymentLinkToken';

type SessionStatus = 'open' | 'complete' | 'expired';

export interface PaymentResult {
	message: string;
	reference?: string;
	errorCode?: string;
}

type SendPaymentError = (
	status: number,
	message: string,
	code?: string
) => Promise<void>;

let stripeClient: Stripe | null = null;

function getStripeClient(): Stripe {
	if (!stripeClient) {
		const secretKey = process.env.STRIPE_API_KEY;
		if (!secretKey) {
			throw new Error('Stripe is not configured');
		}
		stripeClient = new Stripe(secretKey);
	}
	return stripeClient;
}

function isCheckoutSettled(session: Stripe.Checkout.Session): boolean {
	return (
		session.payment_status === 'paid' ||
		session.payment_status === 'no_payment_required'
	);
}

export async function hasSettledInvoice(invoice: string): Promise<boolean> {
	let settled = false;
	await getStripeClient()
		.checkout.sessions.list({ status: 'complete', limit: 100 })
		.autoPagingEach((session) => {
			if (
				session.mode === 'payment' &&
				session.metadata?.invoice_number === invoice &&
				isCheckoutSettled(session)
			) {
				settled = true;
				return false;
			}
		});
	return settled;
}

function singleQueryValue(value: unknown): string | null {
	return typeof value === 'string' ? value : null;
}

function redactStripeErrorMessage(message: string, email: string): string {
	for (const value of [
		process.env.STRIPE_API_KEY,
		email,
		email.toLowerCase(),
	]) {
		if (value) {
			message = message.split(value).join('[redacted]');
		}
	}
	return message.replace(
		/\b(?:sk|rk)_(?:test|live)_[a-zA-Z0-9_]+/g,
		'[redacted]'
	);
}

function verifyLinkSignature(
	invoice: string,
	amount: string,
	email: string,
	signature: string,
	secret: string
): boolean {
	if (!/^[a-fA-F0-9]{64}$/.test(signature)) {
		return false;
	}

	const expected = crypto
		.createHmac('sha256', secret)
		.update(`${invoice}:${amount}:${email}`, 'utf8')
		.digest();
	const received = Buffer.from(signature, 'hex');

	return (
		received.length === expected.length &&
		crypto.timingSafeEqual(received, expected)
	);
}

function getSiteUrl(): URL {
	const siteUrl = process.env.SITE_URL;
	if (!siteUrl) {
		throw new Error('SITE_URL is not configured');
	}

	const url = new URL(siteUrl);
	if (
		(url.protocol !== 'https:' && url.protocol !== 'http:') ||
		(url.protocol === 'http:' && url.hostname !== 'localhost')
	) {
		throw new Error('SITE_URL must be an HTTPS URL');
	}
	return url;
}

async function listInvoiceSessions(
	stripe: Stripe,
	customerId: string,
	invoice: string,
	status: SessionStatus
): Promise<Stripe.Checkout.Session[]> {
	const matches: Stripe.Checkout.Session[] = [];
	let startingAfter: string | undefined;

	while (true) {
		const page = await stripe.checkout.sessions.list({
			customer: customerId,
			status,
			limit: 100,
			...(startingAfter ? { starting_after: startingAfter } : {}),
		});

		matches.push(
			...page.data.filter(
				(session) => session.metadata?.invoice_number === invoice
			)
		);

		if (!page.has_more || page.data.length === 0) {
			return matches;
		}
		startingAfter = page.data[page.data.length - 1].id;
	}
}

function isPaymentInProgress(status: Stripe.PaymentIntent.Status): boolean {
	return status !== 'canceled' && status !== 'requires_payment_method';
}

export async function getPaymentResult(
	sessionId: unknown
): Promise<PaymentResult> {
	const unavailable = { message: 'We couldn’t verify your payment status.' };
	if (
		typeof sessionId !== 'string' ||
		!/^cs_[a-zA-Z0-9_]{1,252}$/.test(sessionId)
	) {
		return unavailable;
	}

	try {
		const session = await getStripeClient().checkout.sessions.retrieve(
			sessionId,
			{
				expand: ['payment_intent'],
			}
		);
		if (
			session.mode !== 'payment' ||
			session.status !== 'complete' ||
			!session.metadata?.invoice_number
		) {
			return unavailable;
		}

		const reference = session.id;
		if (
			session.amount_total === 0 ||
			session.payment_status === 'no_payment_required'
		) {
			return {
				message: 'No payment was required. Thank you!',
				reference,
			};
		}
		const intent = session.payment_intent;
		if (
			session.payment_status !== 'paid' &&
			intent &&
			typeof intent === 'object' &&
			!isPaymentInProgress(intent.status)
		) {
			return {
				message: 'Your payment could not be completed.',
				reference,
			};
		}
		return { message: 'Your payment was submitted. Thank you!', reference };
	} catch {
		return unavailable;
	}
}

async function hasCompletedOrProcessingPayment(
	stripe: Stripe,
	sessions: Stripe.Checkout.Session[]
): Promise<boolean> {
	for (const session of sessions) {
		if (isCheckoutSettled(session)) {
			return true;
		}

		const paymentIntentId =
			typeof session.payment_intent === 'string'
				? session.payment_intent
				: session.payment_intent?.id;
		if (!paymentIntentId) {
			// Fail closed when Stripe reports a completed session without its intent.
			return true;
		}

		const paymentIntent = await stripe.paymentIntents.retrieve(
			paymentIntentId
		);
		if (isPaymentInProgress(paymentIntent.status)) {
			return true;
		}
	}
	return false;
}

export default async function paymentRoute(
	req: Request,
	res: Response,
	sendError: SendPaymentError
) {
	res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });

	const { token } = req.query;
	let invoice: string | null;
	let amount: string | null;
	let email: string | null;
	if (token === undefined) {
		invoice = singleQueryValue(req.query.invoice);
		amount = singleQueryValue(req.query.amount);
		email = singleQueryValue(req.query.email);
	} else {
		if (typeof token !== 'string' || !token) {
			return sendError(400, 'Invalid payment link');
		}
		const encryptionKey = getPaymentLinkEncryptionKey();
		if (!encryptionKey) {
			return sendError(503, 'Payment service is not configured');
		}
		const fields = decryptPaymentLink(token, encryptionKey);
		if (!fields) {
			return sendError(403, 'Invalid payment link');
		}
		({ invoice, amount, email } = fields);
	}

	if (invoice?.includes(':')) {
		return sendError(400, 'Invoice numbers cannot contain colons (:).');
	}
	if (email?.includes(':')) {
		return sendError(
			400,
			'Customer email addresses cannot contain colons (:).'
		);
	}
	if (
		!invoice ||
		invoice.length > 200 ||
		invoice.trim() !== invoice ||
		!amount ||
		!email ||
		email.length > 254 ||
		email.trim() !== email ||
		!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
		!/^(?:0|[1-9]\d*)$/.test(amount)
	) {
		return sendError(400, 'Invalid invoice parameters');
	}

	const cents = Number(amount);
	const amountError = getPaymentAmountError(cents);
	if (amountError) {
		return sendError(400, amountError);
	}

	if (token === undefined) {
		const signature = singleQueryValue(req.query.sig);
		if (!signature) {
			return sendError(400, 'Invalid payment link');
		}
		const signingSecret = process.env.PAY_LINK_SIGNING_SECRET;
		if (!signingSecret) {
			return sendError(410, 'Please request a new payment link');
		}
		if (
			!verifyLinkSignature(
				invoice,
				amount,
				email,
				signature,
				signingSecret
			)
		) {
			return sendError(403, 'Invalid signature');
		}
	}
	if (!process.env.STRIPE_API_KEY || !process.env.SITE_URL) {
		return sendError(503, 'Payment service is not configured');
	}

	try {
		const stripe = getStripeClient();
		const normalizedEmail = email.toLowerCase();
		const existingCustomers = await stripe.customers.list({
			email: normalizedEmail,
			limit: 1,
		});
		const customer =
			existingCustomers.data[0] ||
			(await stripe.customers.create(
				{ email: normalizedEmail },
				{
					idempotencyKey: `invoice-customer-${crypto
						.createHash('sha256')
						.update(normalizedEmail)
						.digest('hex')}`,
				}
			));

		const [openSessions, completedSessions, expiredSessions] =
			await Promise.all([
				listInvoiceSessions(stripe, customer.id, invoice, 'open'),
				listInvoiceSessions(stripe, customer.id, invoice, 'complete'),
				listInvoiceSessions(stripe, customer.id, invoice, 'expired'),
			]);

		const openSession = openSessions[0];
		if (openSession) {
			if (openSession.amount_total !== cents || !openSession.url) {
				return sendError(
					409,
					'An active checkout already exists for this invoice'
				);
			}
			return res.redirect(303, openSession.url);
		}

		if (await hasCompletedOrProcessingPayment(stripe, completedSessions)) {
			return sendError(
				409,
				'This invoice has already been completed or is being processed'
			);
		}

		const siteUrl = getSiteUrl();
		const successUrl = new URL('/pay/success', siteUrl);
		const cancelUrl = new URL('/pay/cancelled', siteUrl);

		const previousAttempt = expiredSessions[0]?.id || 'first-attempt';
		const idempotencyKey = `invoice-checkout-${crypto
			.createHash('sha256')
			.update(`${invoice}:${previousAttempt}`)
			.digest('hex')}`;
		const sessionParams: Stripe.Checkout.SessionCreateParams = {
			mode: 'payment',
			customer: customer.id,
			line_items: [
				{
					price_data: {
						currency: 'usd',
						product_data: { name: `Invoice #${invoice}` },
						unit_amount: cents,
					},
					quantity: 1,
				},
			],
			metadata: { invoice_number: invoice },
			client_reference_id: invoice,
			success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
			cancel_url: cancelUrl.toString(),
		};
		if (cents > 0) {
			sessionParams.payment_method_types = ['us_bank_account'];
			sessionParams.payment_intent_data = {
				setup_future_usage: 'off_session',
				metadata: { invoice_number: invoice },
			};
		}
		const session = await stripe.checkout.sessions.create(sessionParams, {
			idempotencyKey,
		});

		if (!session.url) {
			return sendError(
				502,
				'Stripe returned a Checkout Session without a checkout URL.',
				'checkout_url_missing'
			);
		}
		return res.redirect(303, session.url);
	} catch (error) {
		if (error instanceof Stripe.errors.StripeError) {
			const code = error.code || error.rawType || error.type;
			const message = redactStripeErrorMessage(
				error.message || 'Stripe did not provide an error message.',
				email
			);
			console.error('Stripe checkout error', {
				code,
				message,
				requestId: error.requestId,
			});
			return sendError(502, message, code);
		}
		console.error('Unable to create payment checkout:', error);
		return sendError(
			502,
			'An unexpected error occurred while opening checkout.',
			'checkout_error'
		);
	}
}
