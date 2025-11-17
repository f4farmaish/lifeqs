const express = require("express");
const Stripe = require("stripe");
const cors = require("cors");
const { Resend } = require("resend");
require("dotenv").config();

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const resend = new Resend(process.env.RESEND_API_KEY);

app.use(cors());
app.use(express.json());

// Create Payment Intent
app.post("/api/create-payment-intent", async (req, res) => {
  try {
    const { amount, userId } = req.body;
    console.log("Create Payment Intent Request:", { amount, userId });
    if (!amount || !userId) {
      return res.status(400).json({ error: "Missing amount or userId" });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Convert to cents (e.g., €5 = 500)
      currency: "eur",
      metadata: { userId },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error("Create Payment Intent Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Send Verification Email via Resend
app.post("/api/send-verification-email", async (req, res) => {
  const { email, verificationLink } = req.body;
  if (!email || !verificationLink) {
    console.log("Missing parameters for send-verification-email");
    return res.status(400).json({ error: "Missing email or verificationLink" });
  }

  try {
    console.log("Sending verification email to:", email);
    const data = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "Verify Your Email",
      html: `<p>Click <a href="${verificationLink}">here</a> to verify your email. If you did not request this, ignore this email.</p>`,
    });
    console.log("Email sent successfully:", data);
    res.json({ success: true, data });
  } catch (error) {
    console.error("Send Verification Email Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));