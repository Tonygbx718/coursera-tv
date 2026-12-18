package app.cleaningplanner;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Posts one notification a day listing chores that are due or overdue. */
public class ReminderReceiver extends BroadcastReceiver {
    static final String PREFS = "reminders";
    static final String ACTION_FIRE = "app.cleaningplanner.REMIND";
    static final String CHANNEL = "due";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (ACTION_FIRE.equals(intent.getAction())) notifyDue(ctx);
        schedule(ctx);
    }

    private static JSONObject data(Context ctx) {
        try {
            return new JSONObject(ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("data", "{}"));
        } catch (Exception e) {
            return new JSONObject();
        }
    }

    static void schedule(Context ctx) {
        AlarmManager am = ctx.getSystemService(AlarmManager.class);
        Intent i = new Intent(ctx, ReminderReceiver.class).setAction(ACTION_FIRE);
        PendingIntent pi = PendingIntent.getBroadcast(ctx, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        JSONObject d = data(ctx);
        if (!d.optBoolean("enabled", true)) return;
        String[] hm = d.optString("time", "08:00").split(":");
        Calendar c = Calendar.getInstance();
        c.set(Calendar.HOUR_OF_DAY, parse(hm, 0, 8));
        c.set(Calendar.MINUTE, parse(hm, 1, 0));
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        if (c.getTimeInMillis() <= System.currentTimeMillis() + 1000) c.add(Calendar.DAY_OF_YEAR, 1);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, c.getTimeInMillis(), pi);
    }

    private static int parse(String[] a, int i, int def) {
        try { return Integer.parseInt(a[i].trim()); } catch (Exception e) { return def; }
    }

    private static void notifyDue(Context ctx) {
        JSONObject d = data(ctx);
        if (!d.optBoolean("enabled", true)) return;
        JSONArray items = d.optJSONArray("items");
        if (items == null) return;
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Calendar.getInstance().getTime());
        Set<String> over = new LinkedHashSet<>(), due = new LinkedHashSet<>();
        for (int k = 0; k < items.length(); k++) {
            JSONObject o = items.optJSONObject(k);
            if (o == null) continue;
            String next = o.optString("next", ""), name = o.optString("name", "");
            if (next.isEmpty() || name.isEmpty()) continue;
            int cmp = next.compareTo(today);
            if (cmp < 0) over.add(name); else if (cmp == 0) due.add(name);
        }
        due.removeAll(over);
        int n = over.size() + due.size();
        if (n == 0) return;
        List<String> parts = new ArrayList<>();
        for (String s : over) parts.add(s + " (overdue)");
        parts.addAll(due);
        String body = String.join(", ", parts);

        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Chores due", NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open = PendingIntent.getActivity(ctx, 1, new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification note = new Notification.Builder(ctx, CHANNEL)
                .setSmallIcon(R.drawable.ic_notif)
                .setColor(ctx.getColor(R.color.brand))
                .setContentTitle(n == 1 ? "1 chore is due" : n + " chores are due")
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setContentIntent(open)
                .setAutoCancel(true)
                .build();
        try { nm.notify(7, note); } catch (SecurityException ignored) { }
    }
}
