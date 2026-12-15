import * as crypto from 'crypto';

const versionPrefix = 'v1.';
const tokenPurpose = Buffer.from('sprucesteel/payment-link/v1', 'utf8');
const nonceLength = 12;
const tagLength = 16;
const maxTokenLength = 4096;

type PaymentLinkFields = { invoice: string; amount: string; email: string };

export function getPaymentLinkEncryptionKey(): Buffer | null {
	const key = process.env.PAY_LINK_ENCRYPTION_KEY;
	if (!key || key.length !== 64 || /[^0-9a-f]/i.test(key)) {
		return null;
	}
	return Buffer.from(key, 'hex');
}

export function encryptPaymentLink(
	fields: PaymentLinkFields,
	key: Buffer
): string {
	const nonce = crypto.randomBytes(nonceLength);
	const cipher = crypto.createCipheriv('aes-256-gcm', key, nonce, {
		authTagLength: tagLength,
	});
	cipher.setAAD(tokenPurpose);
	const ciphertext = Buffer.concat([
		cipher.update(JSON.stringify(fields), 'utf8'),
		cipher.final(),
	]);
	return (
		versionPrefix +
		Buffer.concat([nonce, ciphertext, cipher.getAuthTag()]).toString(
			'base64url'
		)
	);
}

export function decryptPaymentLink(
	token: string,
	key: Buffer
): PaymentLinkFields | null {
	if (token.length > maxTokenLength || !token.startsWith(versionPrefix)) {
		return null;
	}
	const encoded = token.slice(versionPrefix.length);
	const bytes = Buffer.from(encoded, 'base64url');
	if (
		bytes.length <= nonceLength + tagLength ||
		bytes.toString('base64url') !== encoded
	) {
		return null;
	}

	try {
		const nonce = bytes.subarray(0, nonceLength);
		const ciphertext = bytes.subarray(nonceLength, -tagLength);
		const tag = bytes.subarray(-tagLength);
		const decipher = crypto.createDecipheriv('aes-256-gcm', key, nonce, {
			authTagLength: tagLength,
		});
		decipher.setAAD(tokenPurpose);
		decipher.setAuthTag(tag);
		const plaintext = Buffer.concat([
			decipher.update(ciphertext),
			decipher.final(),
		]);
		const fields: Partial<PaymentLinkFields> | null = JSON.parse(
			plaintext.toString('utf8')
		);
		if (
			typeof fields?.invoice !== 'string' ||
			typeof fields?.amount !== 'string' ||
			typeof fields?.email !== 'string'
		) {
			return null;
		}
		return {
			invoice: fields.invoice,
			amount: fields.amount,
			email: fields.email,
		};
	} catch {
		return null;
	}
}
