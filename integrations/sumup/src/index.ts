/**
 * SumUp Payment Gateway Integration
 *
 * Handles card payment processing via SumUp card readers
 * and the SumUp REST API.
 *
 * Docs: https://developer.sumup.com/
 */

export interface SumUpConfig {
  apiKey: string;
  merchantCode: string;
  currency: string;
}

export interface SumUpCheckoutRequest {
  amount: number;
  currency: string;
  checkoutReference: string;
  description?: string;
}

export interface SumUpCheckoutResponse {
  id: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  amount: number;
  currency: string;
  transactionCode?: string;
}

/**
 * Create a SumUp checkout session.
 * @see https://developer.sumup.com/api#tag/Checkouts/operation/checkoutsCreate
 */
export async function createCheckout(
  config: SumUpConfig,
  request: SumUpCheckoutRequest,
): Promise<SumUpCheckoutResponse> {
  const response = await fetch('https://api.sumup.com/v0.1/checkouts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      checkout_reference: request.checkoutReference,
      amount: request.amount,
      currency: request.currency,
      description: request.description,
      merchant_code: config.merchantCode,
    }),
  });

  if (!response.ok) {
    throw new Error(`SumUp API error: ${response.status} ${await response.text()}`);
  }

  return response.json();
}

/**
 * Retrieve a checkout status.
 */
export async function getCheckout(
  config: SumUpConfig,
  checkoutId: string,
): Promise<SumUpCheckoutResponse> {
  const response = await fetch(`https://api.sumup.com/v0.1/checkouts/${checkoutId}`, {
    headers: { Authorization: `Bearer ${config.apiKey}` },
  });

  if (!response.ok) {
    throw new Error(`SumUp API error: ${response.status}`);
  }

  return response.json();
}
