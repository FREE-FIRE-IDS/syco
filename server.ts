import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API route to send SMS or FCM notification to the receiver's mobile number
app.post('/api/send-notification', async (req, res) => {
  const { receiverMobile, receiverName, senderName, amount, message } = req.body;

  if (!receiverMobile) {
    return res.status(400).json({ 
      success: false, 
      message: 'Receiver mobile number is required' 
    });
  }

  const notificationMessage = message || `Payment of Rs. ${amount || '0.00'} received from ${senderName || 'Sender'}. Ref: JC-${Math.floor(1000000000 + Math.random() * 9000000000)}.`;

  console.log(`[Notification Engine] Attempting to send message to: ${receiverMobile}`);
  console.log(`[Notification Engine] Message: "${notificationMessage}"`);

  // 1. Try sending via Twilio SMS if credentials exist
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

  if (twilioSid && twilioAuthToken && twilioPhone) {
    try {
      const url = `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`;
      const basicAuth = Buffer.from(`${twilioSid}:${twilioAuthToken}`).toString('base64');
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${basicAuth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          To: receiverMobile,
          From: twilioPhone,
          Body: notificationMessage
        })
      });

      if (response.ok) {
        const responseData = await response.json();
        return res.json({
          success: true,
          gateway: 'twilio_sms',
          sid: responseData.sid,
          message: `Real SMS successfully sent to receiver number ${receiverMobile} via Twilio!`
        });
      } else {
        const errJson: any = await response.json();
        console.error('[Notification Engine] Twilio API Error:', errJson);
        return res.status(500).json({
          success: false,
          gateway: 'twilio_sms',
          message: `Twilio gateway failed to send SMS: ${errJson.message || 'Unknown error'}`
        });
      }
    } catch (err: any) {
      console.error('[Notification Engine] Failed to dispatch via Twilio:', err);
      return res.status(500).json({
        success: false,
        gateway: 'twilio_sms',
        message: `Failed to connect to Twilio: ${err.message || err}`
      });
    }
  }

  // 2. Check for Firebase FCM / FCM Setup Guide
  // Since FCM requires an FCM client token rather than a raw phone number, we inform the user.
  const fcmServerKey = process.env.FCM_SERVER_KEY;
  if (fcmServerKey) {
    // If FCM configuration is present, but no client device token is passed, we simulate or notify.
    return res.json({
      success: true,
      gateway: 'fcm_mock',
      message: `Firebase FCM API is active (server key loaded). Note: Sending FCM messages requires a device registration token rather than a raw phone number. Please register a device token in your mobile web app first.`,
      simulated: true,
      receiverMobile,
      notificationMessage
    });
  }

  // 3. Fallback / Detailed Credentials Simulation Guide (Rule: No Mock Data without configuration instructions)
  return res.json({
    success: true,
    gateway: 'simulated',
    message: `Notification simulated successfully. To trigger a real SMS to ${receiverMobile}, add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER to your .env file.`,
    simulated: true,
    receiverMobile,
    notificationMessage
  });
});

// Serve static assets or use Vite dev server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
