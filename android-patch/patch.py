"""Run after `npx cap add android`: background audio, keep-alive service, app icon."""
import os, re, shutil

PKG = "com.fluxdev.dars"
ROOT = "android/app/src/main"
JAVA = os.path.join(ROOT, "java", *PKG.split("."))

MAIN = f'''package {PKG};

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {{
    @Override
    public void onCreate(Bundle savedInstanceState) {{
        super.onCreate(savedInstanceState);
        try {{ getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false); }} catch (Exception e) {{}}
        try {{
            Intent i = new Intent(this, KeepAliveService.class);
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
        }} catch (Exception e) {{}}
        if (Build.VERSION.SDK_INT >= 33) {{
            try {{ requestPermissions(new String[]{{"android.permission.POST_NOTIFICATIONS"}}, 1); }} catch (Exception e) {{}}
        }}
    }}

    // keep the WebView alive when the screen turns off or the app is in the background,
    // otherwise Android pauses the audio
    @Override
    public void onPause() {{
        super.onPause();
        try {{
            getBridge().getWebView().onResume();
            getBridge().getWebView().resumeTimers();
        }} catch (Exception e) {{}}
    }}
}}
'''

SERVICE = f'''package {PKG};

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

public class KeepAliveService extends Service {{
    static final String CH = "dars_playback";

    @Override public IBinder onBind(Intent i) {{ return null; }}

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {{
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {{
            nm.createNotificationChannel(new NotificationChannel(CH, "Playback", NotificationManager.IMPORTANCE_LOW));
        }}
        Intent open = getPackageManager().getLaunchIntentForPackage(getPackageName());
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        Notification n = b.setContentTitle("Dars").setContentText("Your lessons keep playing in the background")
            .setSmallIcon(android.R.drawable.ic_media_play).setContentIntent(pi).setOngoing(true).build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(1, n);
        return START_STICKY;
    }}

    @Override
    public void onTaskRemoved(Intent rootIntent) {{ stopSelf(); }}
}}
'''

open(os.path.join(JAVA, "MainActivity.java"), "w").write(MAIN)
open(os.path.join(JAVA, "KeepAliveService.java"), "w").write(SERVICE)

# manifest: permissions + service
mf = os.path.join(ROOT, "AndroidManifest.xml")
s = open(mf).read()
perms = (
    '    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />\n'
    '    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />\n'
    '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n'
    '    <uses-permission android:name="android.permission.WAKE_LOCK" />\n'
)
s = s.replace("<application", perms + "    <application", 1)
svc = '        <service android:name=".KeepAliveService" android:exported="false" android:foregroundServiceType="mediaPlayback" />\n'
s = s.replace("</application>", svc + "    </application>", 1)
open(mf, "w").write(s)

# launcher icon: use our own artwork instead of the Capacitor default
res = os.path.join(ROOT, "res")
shutil.rmtree(os.path.join(res, "mipmap-anydpi-v26"), ignore_errors=True)
for d in os.listdir(res):
    if d.startswith("mipmap-"):
        for name in ("ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"):
            shutil.copy("icon-192.png", os.path.join(res, d, name))
print("patched")
