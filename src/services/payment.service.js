const Razorpay = require("razorpay");
const crypto = require("crypto");

class PaymentService {
  constructor() {
    this.razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }

  // Create Razorpay order
  async createOrder(amount) {
    const options = {
      amount: amount * 100, // convert to paisa
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await this.razorpay.orders.create(options);
    return order;
  }

  // Verify payment signature
  async verifyPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature) {
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      throw new Error("Payment verification failed! Invalid signature.");
    }

    return {
      success: true,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
    };
  }
}

module.exports = new PaymentService();
