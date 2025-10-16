import { Poppins } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import Script from "next/script";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata = {
  title: "StudyHub Pro - Smart Learning Platform for Students",
  description: "India's leading online learning platform for students.",
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
  themeColor: "#3b82f6",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "StudyHub Pro",
  },
  applicationName: "StudyHub Pro",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${poppins.variable}`}>
      <head>
        {/* PWA Meta Tags */}
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="StudyHub Pro" />
        
        {/* PWA Icons */}
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link rel="manifest" href="/manifest.json" />

        {/* ✅ ONESIGNAL SDK - MUST LOAD FIRST */}
        <Script 
          src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js" 
          strategy="beforeInteractive"
        />
      </head>
      <body className="font-sans antialiased">
        {/* ✅ ONESIGNAL INITIALIZATION WITH DEBUGGING */}
        <Script id="onesignal-init" strategy="afterInteractive">
          {`
            console.log('🔔 OneSignal: Starting initialization...');
            
            window.OneSignalDeferred = window.OneSignalDeferred || [];
            
            OneSignalDeferred.push(async function(OneSignal) {
              try {
                console.log('🔔 OneSignal: Initializing...');
                
                // ✅ Enable Debug Mode
                OneSignal.Debug.setLogLevel('trace');
                
                await OneSignal.init({
                  appId: "3f1864a2-5940-4648-841d-783d25851f30",
                  safari_web_id: "web.onesignal.auto.2d34c372-40ef-4eb5-956b-2d525ea9497b",
                  allowLocalhostAsSecureOrigin: true,
                  serviceWorkerPath: "/OneSignalSDKWorker.js",
                  serviceWorkerParam: { scope: "/" },
                  notifyButton: {
                    enable: true,
                  },
                });

                console.log('✅ OneSignal: Initialized successfully!');

                // ✅ Check subscription status
                const permission = await OneSignal.Notifications.permission;
                const isOptedIn = await OneSignal.User.PushSubscription.optedIn;
                const subscriptionId = await OneSignal.User.PushSubscription.id;
                const pushToken = await OneSignal.User.PushSubscription.token;

                console.log('🔔 OneSignal Status:');
                console.log('  - Permission:', permission);
                console.log('  - Opted In:', isOptedIn);
                console.log('  - Subscription ID:', subscriptionId);
                console.log('  - Push Token:', pushToken);

                // ✅ Listen for subscription changes
                OneSignal.User.PushSubscription.addEventListener('change', (event) => {
                  console.log('🔔 OneSignal: Subscription changed!', event);
                });

                // ✅ Listen for notification clicks
                OneSignal.Notifications.addEventListener('click', (event) => {
                  console.log('🔔 OneSignal: Notification clicked!', event);
                });

                // ✅ Store subscription status globally
                window.oneSignalReady = true;
                window.oneSignalSubscriptionId = subscriptionId;

              } catch (error) {
                console.error('❌ OneSignal initialization error:', error);
              }
            });
          `}
        </Script>
        
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
