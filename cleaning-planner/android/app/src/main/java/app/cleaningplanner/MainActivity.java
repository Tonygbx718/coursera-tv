package app.cleaningplanner;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.os.Build;
import android.os.Bundle;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

public class MainActivity extends Activity {
    /** The app's pages are served from this https address (mapped to the APK's assets below), so
     *  sign-in and sync work like on any secure website. */
    static final String HOST = "appassets.androidplatform.net";
    static final String HOME = "https://" + HOST + "/index.html";
    static final String APP_PREFS = "app";
    private WebView web;
    private FrameLayout root;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        root = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        root.addView(web);
        setContentView(root);

        // Keep content clear of the status bar, navigation bar and keyboard.
        root.setOnApplyWindowInsetsListener((v, in) -> {
            int l, t, r, b;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets s = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                l = s.left; t = s.top; r = s.right; b = s.bottom;
            } else {
                l = in.getSystemWindowInsetLeft(); t = in.getSystemWindowInsetTop();
                r = in.getSystemWindowInsetRight(); b = in.getSystemWindowInsetBottom();
            }
            v.setPadding(l, t, r, b);
            return in;
        });
        if (Build.VERSION.SDK_INT >= 30) {
            boolean night = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
            int light = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            getWindow().getInsetsController().setSystemBarsAppearance(night ? 0 : light, light);
        }

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (url.startsWith("file:///android_asset/") || HOST.equals(req.getUrl().getHost())) return false;
                if (url.startsWith("https://") || url.startsWith("http://")) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, req.getUrl())); } catch (Exception ignored) { }
                }
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                android.net.Uri u = req.getUrl();
                if (!HOST.equals(u.getHost()) || !"https".equals(u.getScheme())) return null;
                String path = u.getPath() == null ? "" : u.getPath().replaceFirst("^/+", "");
                if (path.isEmpty()) path = "index.html";
                if (path.contains("..")) return notFound();
                try {
                    java.io.InputStream in = getAssets().open(path);
                    String mime = mimeOf(path);
                    boolean text = mime.startsWith("text/") || mime.endsWith("javascript") || mime.endsWith("json");
                    WebResourceResponse r = new WebResourceResponse(mime, text ? "utf-8" : null, in);
                    java.util.Map<String, String> h = new java.util.HashMap<>();
                    h.put("Cache-Control", "no-cache");
                    r.setResponseHeaders(h);
                    return r;
                } catch (java.io.IOException e) {
                    return notFound();
                }
            }
        });
        if (saved != null) web.restoreState(saved);
        else if (getSharedPreferences(APP_PREFS, MODE_PRIVATE).getBoolean("migrated", false)) web.loadUrl(HOME);
        else web.loadUrl("file:///android_asset/migrate.html"); // one time: carry chores over from older versions

        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        }
        ReminderReceiver.schedule(this);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        if (code == 2) {
            boolean ok = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
            web.evaluateJavascript("window.onCalendarAccess&&window.onCalendarAccess(" + ok + ")", null);
        }
    }

    static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new java.util.HashMap<>(), new java.io.ByteArrayInputStream(new byte[0]));
    }

    static String mimeOf(String p) {
        p = p.toLowerCase(java.util.Locale.ROOT);
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json") || p.endsWith(".webmanifest")) return "application/json";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }

    private void js(String code) {
        runOnUiThread(() -> web.evaluateJavascript(code, null));
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.onBack?window.onBack():false", v -> {
            if (!"true".equals(v)) MainActivity.super.onBackPressed();
        });
    }

    private class Bridge {
        /** Called once by migrate.html with chores saved by older versions; then opens the app. */
        @JavascriptInterface
        public void migrated(String json) {
            getSharedPreferences(APP_PREFS, MODE_PRIVATE).edit().putString("legacy", json).putBoolean("migrated", true).apply();
            runOnUiThread(() -> web.loadUrl(HOME));
        }

        /** The old data for the page to import, or "" once it has been taken. */
        @JavascriptInterface
        public String legacyData() {
            return getSharedPreferences(APP_PREFS, MODE_PRIVATE).getString("legacy", "");
        }

        @JavascriptInterface
        public void legacyDone() {
            getSharedPreferences(APP_PREFS, MODE_PRIVATE).edit().remove("legacy").apply();
        }

        @JavascriptInterface
        public void setReminders(String json) {
            getSharedPreferences(ReminderReceiver.PREFS, MODE_PRIVATE).edit().putString("data", json).apply();
            ReminderReceiver.schedule(MainActivity.this);
        }

        /** Match the system bars to the page's theme. css is a hex colour like "#f2efe9". */
        @JavascriptInterface
        public void setBars(String css, boolean dark) {
            final int color;
            try { color = android.graphics.Color.parseColor(css.trim()); } catch (Exception e) { return; }
            runOnUiThread(() -> {
                root.setBackgroundColor(color);
                web.setBackgroundColor(color);
                getWindow().setStatusBarColor(color);
                getWindow().setNavigationBarColor(color);
                if (Build.VERSION.SDK_INT >= 30) {
                    int light = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    getWindow().getInsetsController().setSystemBarsAppearance(dark ? 0 : light, light);
                } else {
                    int f = dark ? 0 : (View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
                    getWindow().getDecorView().setSystemUiVisibility(f);
                }
            });
        }

        @JavascriptInterface
        public void tap() {
            runOnUiThread(() -> web.performHapticFeedback(HapticFeedbackConstants.CONFIRM));
        }

        /** Share a text file (such as a .ics calendar) through the Android share sheet. */
        @JavascriptInterface
        public void shareFile(String name, String mime, String text) {
            try {
                String safe = name.replaceAll("[^A-Za-z0-9._-]", "_");
                java.io.File dir = new java.io.File(getCacheDir(), "share");
                dir.mkdirs();
                java.io.File f = new java.io.File(dir, safe);
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(f)) {
                    out.write(text.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                }
                android.net.Uri uri = android.net.Uri.parse("content://app.cleaningplanner.files/" + safe);
                Intent send = new Intent(Intent.ACTION_SEND);
                send.setType(mime);
                send.putExtra(Intent.EXTRA_STREAM, uri);
                send.setClipData(android.content.ClipData.newRawUri(safe, uri));
                send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                startActivity(Intent.createChooser(send, "Share calendar file"));
            } catch (Exception e) {
                js("window.onCalendarDone&&window.onCalendarDone(-1," + org.json.JSONObject.quote(String.valueOf(e.getMessage())) + ")");
            }
        }

        /** "yes" if calendar access is granted, otherwise asks and answers via window.onCalendarAccess. */
        @JavascriptInterface
        public String calendarAccess() {
            if (checkSelfPermission(Manifest.permission.WRITE_CALENDAR) == PackageManager.PERMISSION_GRANTED
                    && checkSelfPermission(Manifest.permission.READ_CALENDAR) == PackageManager.PERMISSION_GRANTED) return "yes";
            runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.WRITE_CALENDAR, Manifest.permission.READ_CALENDAR}, 2));
            return "asking";
        }

        @JavascriptInterface
        public String calendars() {
            return CalendarSync.list(MainActivity.this);
        }

        @JavascriptInterface
        public void exportEvents(long calendarId, String json) {
            new Thread(() -> {
                try {
                    int n = CalendarSync.export(MainActivity.this, calendarId, json);
                    js("window.onCalendarDone&&window.onCalendarDone(" + n + ",'')");
                } catch (Exception e) {
                    js("window.onCalendarDone&&window.onCalendarDone(-1," + org.json.JSONObject.quote(String.valueOf(e.getMessage())) + ")");
                }
            }).start();
        }

        @JavascriptInterface
        public void removeEvents() {
            new Thread(() -> {
                int n = CalendarSync.removeAll(MainActivity.this);
                js("window.onCalendarRemoved&&window.onCalendarRemoved(" + n + ")");
            }).start();
        }

        @JavascriptInterface
        public void share(String text) {
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("text/plain");
            send.putExtra(Intent.EXTRA_SUBJECT, "Cleaning Planner backup");
            send.putExtra(Intent.EXTRA_TEXT, text);
            startActivity(Intent.createChooser(send, "Save backup"));
        }
    }
}
