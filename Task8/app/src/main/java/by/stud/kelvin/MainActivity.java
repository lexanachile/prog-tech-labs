package by.stud.kelvin;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.os.Bundle;
import android.text.*;
import android.text.method.DigitsKeyListener;
import android.view.*;
import android.view.inputmethod.*;
import android.widget.*;
import java.math.BigDecimal;
import org.json.JSONArray;
import static by.stud.kelvin.Temperature.*;

public class MainActivity extends Screen {
    private EditText input;
    private TextView result, formula, unit, error;
    private Spinner scale;
    private RadioGroup direction;
    private RadioButton from, to;
    private ImageView icon;
    private Temperature source, target;
    private GestureDetector gestures;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout header = row();
        icon = new ImageView(this);
        icon.setImageResource(R.drawable.thermometer);
        header.addView(icon, dp(44), dp(44));
        TextView title = label("Кельвин", 23, INK);
        title.setPadding(dp(10), 0, 0, 0);
        expand(header, title);
        header.addView(button("История", WHITE, v ->
                startActivity(new Intent(this, HistoryActivity.class))));
        add(page, header, 0);

        LinearLayout output = card(INK);
        add(output, label("Результат", 15, MINT), 0);
        result = label("", 40, WHITE);
        result.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        add(output, result, 10);
        formula = label("", 16, MINT);
        add(output, formula, 12);
        add(output, label("Смахните вбок, чтобы поменять направление", 13, WHITE), 16);

        LinearLayout settings = card(WHITE);
        add(settings, label("Шкала", 14, MUTED), 0);
        scale = new Spinner(this);
        scale.setAdapter(new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item,
                new String[]{"Цельсий  ·  °C", "Фаренгейт  ·  °F"}));
        scale.setMinimumHeight(dp(48));
        scale.setSelection(state == null ? 0 : state.getInt("scale"));
        add(settings, scale, 0);
        direction = new RadioGroup(this);
        direction.setOrientation(LinearLayout.HORIZONTAL);
        from = option();
        to = option();
        direction.check(state != null && state.getBoolean("reverse") ? to.getId() : from.getId());
        add(settings, direction, 4);

        LinearLayout field = row();
        input = new EditText(this);
        input.setHint("Температура");
        input.setHintTextColor(MUTED);
        input.setTextColor(INK);
        input.setTextSize(24);
        input.setSingleLine();
        input.setKeyListener(DigitsKeyListener.getInstance("0123456789-.,−"));
        input.setRawInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_SIGNED
                | InputType.TYPE_NUMBER_FLAG_DECIMAL);
        input.setImeOptions(EditorInfo.IME_ACTION_DONE);
        input.setBackgroundTintList(ColorStateList.valueOf(INK));
        input.setText(state == null ? "273,15" : state.getString("input"));
        input.setSelectAllOnFocus(true);
        expand(field, input);
        unit = label("", 22, INK);
        field.addView(unit);
        add(settings, field, 12);
        error = label("", 14, 0xffae3426);
        error.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        add(settings, error, 4);
        add(settings, button("Перевести", MINT, v -> submit()), 14);
        add(page, button("Очистить", WHITE, v -> {
            input.setText("");
            input.requestFocus();
        }), 12);

        direction.setOnCheckedChangeListener((group, id) -> updateUnits());
        scale.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            public void onItemSelected(AdapterView<?> parent, View view, int index, long id) {
                updateUnits();
            }

            public void onNothingSelected(AdapterView<?> parent) {}
        });
        input.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            public void onTextChanged(CharSequence s, int start, int before, int count) {}
            public void afterTextChanged(Editable s) {
                calculate(false);
            }
        });
        input.setOnEditorActionListener((v, action, event) -> {
            if (action != EditorInfo.IME_ACTION_DONE) return false;
            submit();
            return true;
        });
        gestures = new GestureDetector(this, new GestureDetector.SimpleOnGestureListener() {
            @Override public boolean onDown(MotionEvent e) {
                return true;
            }

            @Override public boolean onFling(MotionEvent a, MotionEvent b, float vx, float vy) {
                if (a == null || Math.abs(b.getX() - a.getX()) < dp(50)
                        || Math.abs(vx) <= Math.abs(vy)) return false;
                output.performClick();
                return true;
            }
        });
        output.setOnClickListener(v -> direction.check(from.isChecked() ? to.getId() : from.getId()));
        output.setOnTouchListener((v, event) -> gestures.onTouchEvent(event));
        updateUnits();
    }

    private RadioButton option() {
        RadioButton radio = new RadioButton(this);
        radio.setId(View.generateViewId());
        radio.setTextColor(INK);
        radio.setButtonTintList(ColorStateList.valueOf(INK));
        radio.setMinHeight(dp(48));
        expand(direction, radio);
        return radio;
    }

    private void updateUnits() {
        Temperature other = scale.getSelectedItemPosition() == 1 ? FAHRENHEIT : CELSIUS;
        from.setText("K → " + other.unit);
        to.setText(other.unit + " → K");
        source = from.isChecked() ? KELVIN : other;
        target = from.isChecked() ? other : KELVIN;
        unit.setText(source.unit);
        input.setContentDescription("Температура в " + source.unit);
        if (other == CELSIUS) {
            formula.setText(from.isChecked() ? "°C = K − 273,15" : "K = °C + 273,15");
        } else {
            formula.setText(from.isChecked() ? "°F = K × 1,8 − 459,67" : "K = (°F + 459,67) ÷ 1,8");
        }
        calculate(false);
    }

    private void invalid(String message) {
        error.setText(message);
        error.setVisibility(message.isEmpty() ? View.GONE : View.VISIBLE);
        result.setText("— " + target.unit);
    }

    private boolean calculate(boolean record) {
        String raw = input.getText().toString().replace(',', '.').replace('−', '-');
        if (raw.isEmpty() && !record) {
            invalid("");
            return false;
        }
        if (!raw.matches("-?([0-9]+([.][0-9]*)?|[.][0-9]+)")) {
            invalid("Введите число, например 273,15");
            return false;
        }
        try {
            BigDecimal value = new BigDecimal(raw);
            String answer = format(source.convert(value, target)) + " " + target.unit;
            result.setTextSize(answer.length() > 12 ? 25 : 40);
            result.setText(answer);
            error.setVisibility(View.GONE);
            if (record) {
                String entry = format(value) + " " + source.unit + "  →  " + answer;
                JSONArray previous = history();
                JSONArray entries = new JSONArray().put(entry);
                for (int i = 0; i < previous.length() && entries.length() < 50; i++) {
                    String item = previous.optString(i);
                    if (!entry.equals(item)) entries.put(item);
                }
                save(entries);
            }
            return true;
        } catch (IllegalArgumentException ex) {
            invalid(ex.getMessage());
            return false;
        }
    }

    private void submit() {
        if (!calculate(true)) return;
        getSystemService(InputMethodManager.class).hideSoftInputFromWindow(input.getWindowToken(), 0);
        result.setAlpha(0.3f);
        result.animate().alpha(1f).setDuration(300).start();
        icon.animate().rotationBy(360).setDuration(480).start();
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putString("input", input.getText().toString());
        state.putInt("scale", scale.getSelectedItemPosition());
        state.putBoolean("reverse", to.isChecked());
    }
}
