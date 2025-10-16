


export default async function handler(req, res) {
  console.log('🔔 === ONESIGNAL API ROUTE CALLED ===');
  
  if (req.method !== 'POST') {
    console.log('❌ Method not allowed:', req.method);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // ✅ OneSignal Credentials - YAHAN APNI REST API KEY DAALO
  const ONESIGNAL_APP_ID = "3f1864a2-5940-4648-841d-783d25851f30";
  const ONESIGNAL_REST_API_KEY = "os_v2_app_h4mgjiszibderba5pa6slbi7gddbyfkgmkle5o5xg5qgzr3d7lpea5qdnxb5ce6vt5sij3bltljjy3wlhn3b52popfprbix6kdk2ipa"; // ⚠️ CHANGE THIS!

  console.log('📱 App ID:', ONESIGNAL_APP_ID);
  console.log('🔑 API Key:', ONESIGNAL_REST_API_KEY ? 'Present ✅' : 'MISSING ❌');

  try {
    const { title, message, sendType, userIds } = req.body;
    console.log('📥 Request Body:', { title, message, sendType, userIds });

    // ✅ OneSignal notification payload
    const oneSignalPayload = {
      app_id: ONESIGNAL_APP_ID,
      headings: { "en": title },
      contents: { "en": message },
    };

    // ✅ Target all or specific users
    if (sendType === 'mass') {
      oneSignalPayload.included_segments = ["All"];
      console.log('📢 Sending to ALL users');
    } else if (sendType === 'individual' && userIds && userIds.length > 0) {
      oneSignalPayload.include_external_user_ids = userIds;
      console.log('📧 Sending to', userIds.length, 'specific users');
    } else {
      console.log('❌ Invalid send type or user IDs');
      return res.status(400).json({ success: false, error: 'Invalid send type or user IDs' });
    }

    console.log('📲 OneSignal Payload:', JSON.stringify(oneSignalPayload, null, 2));

    // ✅ Send to OneSignal API
    console.log('📡 Calling OneSignal API...');
    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${ONESIGNAL_REST_API_KEY}`,
      },
      body: JSON.stringify(oneSignalPayload),
    });

    const data = await response.json();
    console.log('📡 OneSignal API Response Status:', response.status);
    console.log('📡 OneSignal API Response Data:', JSON.stringify(data, null, 2));
    
    if (!response.ok) {
      console.error('❌ OneSignal API Error!');
      return res.status(response.status).json({ success: false, error: data });
    }

    console.log('✅ OneSignal notification sent successfully!');
    return res.status(200).json({ success: true, data });

  } catch (error) {
    console.error('❌ Server Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
