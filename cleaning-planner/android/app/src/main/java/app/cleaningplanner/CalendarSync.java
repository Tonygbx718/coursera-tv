package app.cleaningplanner;

import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.provider.CalendarContract;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;

/** Writes the chore plan into a calendar on the phone (a Google, Outlook or local account). */
final class CalendarSync {
    private static final String PREFS = "calendar";

    static String list(Context ctx) {
        JSONArray out = new JSONArray();
        String[] cols = {CalendarContract.Calendars._ID, CalendarContract.Calendars.CALENDAR_DISPLAY_NAME,
                CalendarContract.Calendars.ACCOUNT_NAME, CalendarContract.Calendars.ACCOUNT_TYPE, CalendarContract.Calendars.CALENDAR_COLOR};
        String where = CalendarContract.Calendars.CALENDAR_ACCESS_LEVEL + ">=" + CalendarContract.Calendars.CAL_ACCESS_CONTRIBUTOR
                + " AND " + CalendarContract.Calendars.VISIBLE + "=1";
        try (Cursor c = ctx.getContentResolver().query(CalendarContract.Calendars.CONTENT_URI, cols, where, null, null)) {
            while (c != null && c.moveToNext()) {
                JSONObject o = new JSONObject();
                o.put("id", c.getLong(0));
                o.put("name", c.getString(1));
                o.put("account", c.getString(2));
                o.put("type", c.getString(3));
                o.put("color", String.format("#%06X", 0xFFFFFF & c.getInt(4)));
                out.put(o);
            }
        } catch (Exception ignored) { }
        return out.toString();
    }

    private static String utc(long ms) {
        SimpleDateFormat f = new SimpleDateFormat("yyyyMMdd'T'HHmmss'Z'", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("UTC"));
        return f.format(new Date(ms));
    }

    /** Replaces any events this app added before with the plan in json, and returns how many it added. */
    static int export(Context ctx, long calendarId, String json) throws Exception {
        removeAll(ctx);
        ContentResolver cr = ctx.getContentResolver();
        JSONArray events = new JSONArray(json);
        List<String> ids = new ArrayList<>();
        String tz = TimeZone.getDefault().getID();
        for (int i = 0; i < events.length(); i++) {
            JSONObject e = events.getJSONObject(i);
            ContentValues v = new ContentValues();
            long start = e.getLong("start");
            v.put(CalendarContract.Events.CALENDAR_ID, calendarId);
            v.put(CalendarContract.Events.TITLE, e.optString("title"));
            v.put(CalendarContract.Events.DESCRIPTION, e.optString("desc"));
            v.put(CalendarContract.Events.DTSTART, start);
            v.put(CalendarContract.Events.EVENT_TIMEZONE, tz);
            v.put(CalendarContract.Events.HAS_ALARM, 1);
            String rrule = e.optString("rrule", "");
            if (!rrule.isEmpty()) {
                v.put(CalendarContract.Events.RRULE, rrule);
                v.put(CalendarContract.Events.DURATION, "PT" + e.optInt("minutes", 30) + "M");
                JSONArray ex = e.optJSONArray("exdates");
                if (ex != null && ex.length() > 0) {
                    StringBuilder b = new StringBuilder();
                    for (int k = 0; k < ex.length(); k++) { if (k > 0) b.append(','); b.append(utc(ex.getLong(k))); }
                    v.put(CalendarContract.Events.EXDATE, b.toString());
                }
            } else {
                v.put(CalendarContract.Events.DTEND, start + e.optInt("minutes", 30) * 60000L);
            }
            Uri uri = cr.insert(CalendarContract.Events.CONTENT_URI, v);
            if (uri == null) continue;
            long id = ContentUris.parseId(uri);
            ids.add(String.valueOf(id));
            ContentValues r = new ContentValues();
            r.put(CalendarContract.Reminders.EVENT_ID, id);
            r.put(CalendarContract.Reminders.MINUTES, 0);
            r.put(CalendarContract.Reminders.METHOD, CalendarContract.Reminders.METHOD_ALERT);
            try { cr.insert(CalendarContract.Reminders.CONTENT_URI, r); } catch (Exception ignored) { }
        }
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("ids", String.join(",", ids)).apply();
        return ids.size();
    }

    static int removeAll(Context ctx) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String ids = p.getString("ids", "");
        int n = 0;
        for (String s : ids.split(",")) {
            if (s.isEmpty()) continue;
            try {
                n += ctx.getContentResolver().delete(ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, Long.parseLong(s)), null, null);
            } catch (Exception ignored) { }
        }
        p.edit().remove("ids").apply();
        return n;
    }
}
