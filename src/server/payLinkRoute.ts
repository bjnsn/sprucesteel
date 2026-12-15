import * as crypto from 'crypto';
import { Request, Response, Router, urlencoded } from 'express';
import { escape } from 'lodash';
import { getPaymentAmountError } from './paymentAmount';
import { createPaymentRateLimiter } from './paymentRateLimit';
import { hasSettledInvoice } from './paymentRoute';
import {
	encryptPaymentLink,
	getPaymentLinkEncryptionKey,
} from './paymentLinkToken';

type FormFields = { invoice?: string; amount?: string; email?: string };
type FormResult = { error?: string; paymentUrl?: URL };

function renderForm(
	res: Response,
	status = 200,
	fields: FormFields = {},
	result: FormResult = {}
) {
	const { error, paymentUrl } = result;
	const generatedLink = paymentUrl ? escape(paymentUrl.toString()) : '';

	return res.status(status).send(`<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Generate a payment link</title>
	<style>
		body { font: 1rem/1.5 system-ui, sans-serif; margin: 0; padding: 2rem 1rem; }
		main { max-width: 30rem; margin: 0 auto; }
		h1 { font-size: 1.75rem; line-height: 1.2; }
		form { display: grid; gap: .85rem; }
		label { display: grid; gap: .25rem; font-weight: 600; }
		input, button { font: inherit; padding: .5rem .65rem; }
		input { min-width: 0; }
		button { justify-self: start; cursor: pointer; }
		.error { color: #a01818; }
		.result { overflow-wrap: anywhere; }
	</style>
</head>
<body>
	<main>
		<h1>Generate a payment link</h1>
		${error ? `<p class="error" role="alert">${escape(error)}</p>` : ''}
		${
			generatedLink
				? `<p class="result"><strong>Payment link</strong><br><a href="${generatedLink}">${generatedLink}</a></p>`
				: ''
		}
		<form action="/signpaylink" method="post">
			<label>Signing key
				<input name="key" type="password" required autocomplete="off">
			</label>
			<label>Invoice number
				<input name="invoice" value="${escape(
					fields.invoice
				)}" required maxlength="200">
			</label>
			<label>Amount (USD)
				<input name="amount" value="${escape(
					fields.amount
				)}" required maxlength="12" inputmode="decimal" placeholder="0.00">
			</label>
			<label>Customer email
				<input name="email" type="email" value="${escape(
					fields.email
				)}" required maxlength="254">
			</label>
			<button type="submit">Generate link</button>
		</form>
	</main>
</body>
</html>`);
}

function singleFormValue(value: unknown): string {
	return typeof value === 'string' ? value : '';
}

function hasValidKey(
	providedKey: string,
	configuredHash: string | undefined
): boolean {
	if (
		!providedKey ||
		!configuredHash ||
		configuredHash.length !== 64 ||
		/[^0-9a-f]/i.test(configuredHash)
	) {
		return false;
	}

	const provided = crypto
		.createHash('sha256')
		.update(providedKey, 'utf8')
		.digest();
	const expected = Buffer.from(configuredHash, 'hex');
	return crypto.timingSafeEqual(provided, expected);
}

function amountToCents(amount: string): number | null {
	if (amount.length > 12 || !/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(amount)) {
		return null;
	}

	const [dollars, fraction = ''] = amount.split('.');
	return Number(dollars) * 100 + Number((fraction + '00').slice(0, 2));
}

async function generatePayLink(req: Request, res: Response) {
	const key = singleFormValue(req.body?.key);
	if (!hasValidKey(key, process.env.PAY_LINK_SIGNING_KEY_HASH)) {
		return renderForm(res, 403, {}, { error: 'Invalid signing key.' });
	}

	const fields = {
		invoice: singleFormValue(req.body.invoice),
		amount: singleFormValue(req.body.amount),
		email: singleFormValue(req.body.email),
	};
	const { invoice, amount, email } = fields;
	if (invoice.includes(':')) {
		return renderForm(res, 400, fields, {
			error: 'Invoice numbers cannot contain colons (:).',
		});
	}
	if (!invoice || invoice.trim() !== invoice || invoice.length > 200) {
		return renderForm(res, 400, fields, {
			error: 'Enter a valid invoice number.',
		});
	}
	const cents = amountToCents(amount);
	const amountError = getPaymentAmountError(cents);
	if (amountError) {
		return renderForm(res, 400, fields, { error: amountError });
	}
	if (email.includes(':')) {
		return renderForm(res, 400, fields, {
			error: 'Customer email addresses cannot contain colons (:).',
		});
	}
	if (
		!email ||
		email.trim() !== email ||
		email.length > 254 ||
		!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
	) {
		return renderForm(res, 400, fields, {
			error: 'Enter a valid customer email.',
		});
	}

	const encryptionKey = getPaymentLinkEncryptionKey();
	const siteUrl = process.env.SITE_URL;
	const setupError = { error: 'Payment link creation is not configured.' };
	if (!encryptionKey || !siteUrl || !process.env.STRIPE_API_KEY) {
		return renderForm(res, 503, fields, setupError);
	}

	let baseUrl: URL;
	try {
		baseUrl = new URL(siteUrl);
	} catch (_error) {
		return renderForm(res, 503, fields, setupError);
	}
	if (
		(baseUrl.protocol !== 'https:' && baseUrl.protocol !== 'http:') ||
		(baseUrl.protocol === 'http:' && baseUrl.hostname !== 'localhost')
	) {
		return renderForm(res, 503, fields, setupError);
	}

	try {
		if (await hasSettledInvoice(invoice)) {
			return renderForm(res, 409, fields, {
				error: 'This invoice has already been paid or completed.',
			});
		}
	} catch {
		return renderForm(res, 502, fields, {
			error: 'Could not verify the invoice payment status with Stripe. Please try again.',
		});
	}

	const token = encryptPaymentLink(
		{ invoice, amount: String(cents), email },
		encryptionKey
	);
	const paymentUrl = new URL('/pay', baseUrl);
	paymentUrl.searchParams.set('token', token);

	return renderForm(res, 200, fields, { paymentUrl });
}

const payLinkRouter = Router();
payLinkRouter
	.route('/')
	.all((_req, res, next) => {
		res.set({
			'Cache-Control': 'no-store',
			'Referrer-Policy': 'no-referrer',
			'Content-Security-Policy':
				"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
		});
		next();
	})
	.get((_req, res) => renderForm(res))
	.post(
		createPaymentRateLimiter(),
		urlencoded({ extended: false, limit: '8kb' }),
		(req, res, next) => generatePayLink(req, res).catch(next)
	);

export default payLinkRouter;
