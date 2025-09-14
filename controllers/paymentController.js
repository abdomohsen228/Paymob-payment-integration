import axios from 'axios';

const PAYMOB_API_KEY = process.env.PAYMOB_API_KEY;
const PAYMOB_INTEGRATION_ID = process.env.PAYMOB_INTEGRATION_ID;
const PAYMOB_API_URL = process.env.PAYMOB_API_URL;
const PAYMOB_IFRAME_ID = process.env.PAYMOB_IFRAME_ID;

async function getAuthToken() {
  const response = await axios.post(`${PAYMOB_API_URL}/auth/tokens`, {
    api_key: PAYMOB_API_KEY
  });
  return response.data.token;
}

async function createOrder(authToken, amount) {
  const response = await axios.post(`${PAYMOB_API_URL}/ecommerce/orders`, {
    auth_token: authToken,
    delivery_needed: "false",
    amount_cents: amount * 100,
    currency: "EGP",
    items: [],
  });
  return response.data.id;
}

async function createPaymentkey(authToken, orderId, amount) {
  const response = await axios.post(`${PAYMOB_API_URL}/acceptance/payment_keys`, {
    auth_token: authToken,
    amount_cents: amount * 100,
    expiration: 3600,
    order_id: orderId,
    billing_data: {
      first_name: "Customer",
      last_name: "User",
      phone_number: "01229856150",
      email: "customer@example.com",
      country: "Na",
      city: "Na",
      street: "Na",
      building: "Na",
      floor: "Na",
      apartment: "Na",
    },
    currency: "EGP",
    integration_id: PAYMOB_INTEGRATION_ID
  });
  return response.data.token;
}

export async function createPayment(req, res) {
  try {
    const { amount } = req.body;
    const authToken = await getAuthToken();
    const orderId = await createOrder(authToken, amount);
    const paymentKey = await createPaymentkey(authToken, orderId, amount);
    const iframeUrl = `https://accept.paymobsolutions.com/api/acceptance/iframes/${PAYMOB_IFRAME_ID}?payment_token=${paymentKey}`;
    res.status(200).json({ success: true, iframeUrl });
  } catch (error) {
    console.error("Error creating payment:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
}
