package by.stud.kelvin;

import java.math.BigDecimal;
import java.math.RoundingMode;

enum Temperature {
    KELVIN("K", "0"),
    CELSIUS("°C", "-273.15"),
    FAHRENHEIT("°F", "-459.67");

    final String unit;
    final BigDecimal minimum;

    Temperature(String unit, String minimum) {
        this.unit = unit;
        this.minimum = new BigDecimal(minimum);
    }

    BigDecimal convert(BigDecimal value, Temperature target) {
        if (value.compareTo(minimum) < 0) {
            throw new IllegalArgumentException("Минимум " + format(minimum) + " " + unit);
        }
        BigDecimal delta = value.subtract(minimum);
        if (this == FAHRENHEIT) {
            delta = delta.multiply(BigDecimal.valueOf(5))
                    .divide(BigDecimal.valueOf(9), 12, RoundingMode.HALF_UP);
        } else if (target == FAHRENHEIT) {
            delta = delta.multiply(new BigDecimal("1.8"));
        }
        return delta.add(target.minimum);
    }

    static String format(BigDecimal value) {
        return value.stripTrailingZeros().toPlainString().replace('.', ',');
    }
}
