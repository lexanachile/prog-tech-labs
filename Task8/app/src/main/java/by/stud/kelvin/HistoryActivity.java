package by.stud.kelvin;

import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.os.Bundle;
import android.widget.*;
import org.json.JSONArray;

public class HistoryActivity extends Screen {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        render();
    }

    private void render() {
        page.removeAllViews();
        LinearLayout header = row();
        expand(header, label("История", 26, INK));
        header.addView(button("Назад", WHITE, v -> finish()));
        add(page, header, 0);
        JSONArray entries = history();
        if (entries.length() == 0) {
            LinearLayout empty = card(INK);
            add(empty, label("Здесь пока пусто", 22, WHITE), 0);
            add(empty, label("Нажмите «Перевести» на главном экране, чтобы сохранить расчёт.", 16, MINT), 10);
            return;
        }
        add(page, label("Нажмите на расчёт, чтобы скопировать его", 15, MUTED), 18);
        for (int i = 0; i < entries.length(); i++) {
            String entry = entries.optString(i);
            add(page, button(entry, WHITE, v -> {
                getSystemService(ClipboardManager.class)
                        .setPrimaryClip(ClipData.newPlainText("Температура", entry));
                if (android.os.Build.VERSION.SDK_INT < 33) {
                    Toast.makeText(this, "Скопировано", Toast.LENGTH_SHORT).show();
                }
            }), 10);
        }
        add(page, button("Очистить историю", PEACH, v -> new AlertDialog.Builder(this)
                .setTitle("Удалить все расчёты?")
                .setNegativeButton("Отмена", null)
                .setPositiveButton("Удалить", (dialog, which) -> {
                    save(new JSONArray());
                    render();
                }).show()), 20);
    }
}
