package com.campuspulse.util;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Input validation and parsing helpers for Campus Pulse APIs.
 */
public final class ValidationUtil {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    public static final Set<String> VALID_CATEGORIES = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
            "Campus Life",
            "Events",
            "Academics",
            "Sports",
            "Technology",
            "Student Activities",
            "General Opinion"
    )));

    private static final DateTimeFormatter[] DATE_FORMATTERS = new DateTimeFormatter[]{
            DateTimeFormatter.ISO_LOCAL_DATE_TIME,
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm")
    };

    private ValidationUtil() {
    }

    public static boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    public static boolean isValidEmail(String email) {
        return email != null && EMAIL_PATTERN.matcher(email.trim()).matches();
    }

    public static boolean isValidCategory(String category) {
        return category != null && VALID_CATEGORIES.contains(category.trim());
    }

    public static Timestamp parseDateTime(String raw) {
        if (isBlank(raw)) {
            return null;
        }
        String trimmed = raw.trim();
        if (trimmed.endsWith("Z")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        int plusIdx = trimmed.indexOf('+');
        if (plusIdx > 10) {
            trimmed = trimmed.substring(0, plusIdx);
        }
        for (DateTimeFormatter fmt : DATE_FORMATTERS) {
            try {
                LocalDateTime ldt = LocalDateTime.parse(trimmed, fmt);
                return Timestamp.valueOf(ldt);
            } catch (DateTimeParseException ignored) {
                // Try next format
            }
        }
        return null;
    }

    public static Integer parsePositiveInt(String raw) {
        if (isBlank(raw)) {
            return null;
        }
        try {
            int val = Integer.parseInt(raw.trim());
            return val > 0 ? val : null;
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
