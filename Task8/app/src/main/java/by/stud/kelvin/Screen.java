package by.stud.kelvin;

import android.app.Activity;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.*;
import org.json.JSONArray;
import org.json.JSONException;

abstract class Screen extends Activity {
    static final int PAPER = 0xffeff5f1, INK = 0xff123d39, MUTED = 0xff506c65;
    static final int WHITE = 0xffffffff, MINT = 0xffbcf6d7, PEACH = 0xffffb684;
    LinearLayout page;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(PAPER);
        getWindow().setNavigationBarColor(PAPER);
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(PAPER);
        page = column();
        page.setPadding(dp(20), dp(24), dp(20), dp(32));
        scroll.addView(page);
        setContentView(scroll);
    }

    int dp(int n) {
        return Math.round(n * getResources().getDisplayMetrics().density);
    }

    LinearLayout column() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        return box;
    }

    LinearLayout row() {
        LinearLayout line = new LinearLayout(this);
        line.setGravity(Gravity.CENTER_VERTICAL);
        return line;
    }

    void add(LinearLayout parent, View view, int top) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, -2);
        params.topMargin = dp(top);
        parent.addView(view, params);
    }

    void expand(LinearLayout line, View view) {
        line.addView(view, new LinearLayout.LayoutParams(0, -2, 1));
    }

    GradientDrawable shape(int color, int radius) {
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(color);
        bg.setCornerRadius(dp(radius));
        return bg;
    }

    LinearLayout card(int color) {
        LinearLayout box = column();
        box.setBackground(shape(color, 24));
        box.setPadding(dp(20), dp(18), dp(20), dp(18));
        add(page, box, 16);
        return box;
    }

    TextView label(String value, int size, int color) {
        TextView text = new TextView(this);
        text.setText(value);
        text.setTextSize(size);
        text.setTextColor(color);
        text.setTypeface(Typeface.create(size >= 18 ? "sans-serif-medium" : "sans-serif", 0));
        return text;
    }

    Button button(String title, int background, View.OnClickListener action) {
        Button b = new Button(this);
        b.setAllCaps(false);
        b.setText(title);
        b.setTextSize(16);
        b.setTextColor(background == INK ? WHITE : INK);
        b.setBackground(new android.graphics.drawable.RippleDrawable(
                android.content.res.ColorStateList.valueOf(0x35008070), shape(background, 18), null));
        b.setPadding(dp(14), dp(12), dp(14), dp(12));
        b.setMinHeight(dp(50));
        b.setOnClickListener(action);
        return b;
    }

    JSONArray history() {
        try {
            return new JSONArray(getSharedPreferences("kelvin", 0).getString("history", "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    void save(JSONArray entries) {
        getSharedPreferences("kelvin", 0).edit().putString("history", entries.toString()).apply();
    }
}
