package com.aniketfarm.service;

import com.aniketfarm.sheets.SheetsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Business logic for each action, backed by the Google Sheet.
 * Response shapes match the frontend api() contract exactly.
 */
@Service
public class FarmService {

    private static final Logger log = LoggerFactory.getLogger(FarmService.class);

    private final SheetsService sheets;
    private final ObjectProvider<JavaMailSender> mailProvider;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final SecureRandom rng = new SecureRandom();

    @Value("${app.mail.from:}")
    private String mailFrom;

    @Value("${app.owner-email:}")
    private String ownerEmail;

    /** Number shown in the confirmation email for the partial/advance payment. */
    @Value("${app.booking.payment-number:+91 93099 73567}")
    private String paymentNumber;

    /** Reset codes, by lower-cased email. In-memory: they clear on restart (fine for this app). */
    private static final long CODE_TTL_MS = 10 * 60 * 1000L; // 10 minutes
    private final Map<String, CodeEntry> codes = new ConcurrentHashMap<>();

    private static class CodeEntry {
        final String code;
        final long expiresAt;
        CodeEntry(String code, long expiresAt) { this.code = code; this.expiresAt = expiresAt; }
    }

    public FarmService(SheetsService sheets, ObjectProvider<JavaMailSender> mailProvider) {
        this.sheets = sheets;
        this.mailProvider = mailProvider;
    }

    /* ----------------------------- LOGIN ----------------------------- */
    public Map<String, Object> login(Map<String, Object> b) throws Exception {
        String email = str(b.get("email")).trim();
        String password = str(b.get("password"));

        Found f = findUser(email);
        if (f == null) return error("No account found for that email");

        String stored = cell(f.row, 3);
        boolean looksHashed = stored.startsWith("$2a$") || stored.startsWith("$2b$") || stored.startsWith("$2y$");
        boolean matches = looksHashed
                ? encoder.matches(password, stored)
                : (!stored.isEmpty() && stored.equals(password));
        if (!matches) return error("Incorrect password");

        // If the stored value was a plaintext temp (e.g. an owner typed one straight into
        // the Users sheet to reset someone), upgrade it to a BCrypt hash now.
        if (!looksHashed) {
            try {
                sheets.update(SheetsService.USERS + "!D" + f.sheetRow,
                        Collections.singletonList(encoder.encode(password)));
            } catch (Exception ignore) { /* non-fatal */ }
        }

        Map<String, Object> ok = new HashMap<>();
        ok.put("ok", true);
        ok.put("name", cell(f.row, 0));
        ok.put("email", cell(f.row, 1));
        ok.put("role", role(cell(f.row, 4)));
        return ok;
    }

    /* ----------------------------- SIGNUP ---------------------------- */
    public Map<String, Object> signup(Map<String, Object> b) throws Exception {
        String name = str(b.get("name")).trim();
        String phone = str(b.get("phone")).trim();
        String email = str(b.get("email")).trim();
        String password = str(b.get("password"));

        if (name.isEmpty() || email.isEmpty() || password.isEmpty())
            return error("Missing name, email or password");
        if (findUser(email) != null)
            return error("An account with that email already exists");

        String hash = encoder.encode(password);
        sheets.append(SheetsService.USERS,
                Arrays.asList(name, email, phone, hash, "client", now()));

        Map<String, Object> ok = new HashMap<>();
        ok.put("ok", true);
        ok.put("name", name);
        ok.put("email", email);
        ok.put("role", "client");
        return ok;
    }

    /* ----------------------------- FORGOT ---------------------------- */
    /** Emails a 6-digit reset code (valid 10 min). Always returns ok (no account disclosure). */
    public Map<String, Object> forgot(Map<String, Object> b) throws Exception {
        String email = str(b.get("email")).trim();
        Found f = findUser(email);
        if (f != null) {
            String code = sixDigitCode();
            codes.put(email.toLowerCase(), new CodeEntry(code, System.currentTimeMillis() + CODE_TTL_MS));
            boolean sent = sendMail(email, "Your Aniket Farmhouse reset code",
                    "Hello,\n\nYour password reset code is:\n\n" + code
                            + "\n\nEnter it on the site within 10 minutes to set a new password.\n\n— Aniket Farmhouse");
            if (!sent) {
                log.warn("Reset code for {} is: {} (email not sent — read it here while testing).", email, code);
            }
        } else {
            log.info("forgot: no account for {} — returning ok with no email (no account disclosure).", email);
        }
        Map<String, Object> ok = new HashMap<>();
        ok.put("ok", true);
        return ok;
    }

    /* ------------------------------ RESET ---------------------------- */
    /** Verifies the code and sets a new password. {email, code, password}. */
    public Map<String, Object> reset(Map<String, Object> b) throws Exception {
        String email = str(b.get("email")).trim();
        String code = str(b.get("code")).trim();
        String password = str(b.get("password"));

        if (password.length() < 8) return error("Use at least 8 characters.");

        CodeEntry e = codes.get(email.toLowerCase());
        if (e == null || e.expiresAt < System.currentTimeMillis()) {
            codes.remove(email.toLowerCase());
            return error("Your code has expired or is invalid. Please request a new one.");
        }
        if (!e.code.equals(code)) return error("That code is incorrect.");

        Found f = findUser(email);
        if (f == null) return error("No account found for that email");

        sheets.update(SheetsService.USERS + "!D" + f.sheetRow, Collections.singletonList(encoder.encode(password)));
        codes.remove(email.toLowerCase());

        Map<String, Object> ok = new HashMap<>();
        ok.put("ok", true);
        return ok;
    }

    /* ----------------------------- CONTACT --------------------------- */
    public Map<String, Object> contact(Map<String, Object> b) throws Exception {
        sheets.append(SheetsService.ENQUIRIES, Arrays.asList(
                str(b.get("name")).trim(),
                str(b.get("email")).trim(),
                str(b.get("phone")).trim(),
                str(b.get("message")).trim(),
                now()));
        Map<String, Object> ok = new HashMap<>();
        ok.put("ok", true);
        return ok;
    }

    /* ------------------------------ BOOK ----------------------------- */
    public Map<String, Object> book(Map<String, Object> b) throws Exception {
        String name = str(b.get("name")).trim();
        String email = str(b.get("email")).trim();
        String phone = str(b.get("phone")).trim();

        if (phone.isEmpty() && !email.isEmpty()) {
            Found f = findUser(email);
            if (f != null) phone = cell(f.row, 2);
        }

        String bookingId = "BK" + OffsetDateTime.now()
                .format(DateTimeFormatter.ofPattern("yyMMddHHmmss"))
                + randomSuffix(2);

        sheets.append(SheetsService.BOOKINGS, Arrays.asList(
                bookingId, name, email, phone,
                str(b.get("package")), str(b.get("checkin")), str(b.get("checkout")),
                str(b.get("guests")), str(b.get("nights")), str(b.get("total")),
                str(b.get("notes")).trim(), "New request", now()));

        Map<String, Object> ok = new HashMap<>();
        ok.put("ok", true);
        ok.put("bookingId", bookingId);
        return ok;
    }

    /* ------------------------------ LIST ----------------------------- */
    public Map<String, Object> list(Map<String, Object> b) throws Exception {
        List<Map<String, Object>> bookings = new ArrayList<>();
        for (List<Object> r : sheets.read(SheetsService.BOOKINGS + "!A2:M")) {
            if (r == null || r.isEmpty()) continue;
            Map<String, Object> m = new HashMap<>();
            m.put("bookingId", cell(r, 0));
            m.put("name", cell(r, 1));
            m.put("email", cell(r, 2));
            m.put("phone", cell(r, 3));
            m.put("package", cell(r, 4));
            m.put("checkin", cell(r, 5));
            m.put("checkout", cell(r, 6));
            m.put("guests", cell(r, 7));
            m.put("nights", cell(r, 8));
            m.put("total", cell(r, 9));
            m.put("notes", cell(r, 10));
            m.put("status", cell(r, 11));
            m.put("createdAt", cell(r, 12));
            bookings.add(m);
        }
        Collections.reverse(bookings);

        List<Map<String, Object>> enquiries = new ArrayList<>();
        for (List<Object> r : sheets.read(SheetsService.ENQUIRIES + "!A2:E")) {
            if (r == null || r.isEmpty()) continue;
            Map<String, Object> m = new HashMap<>();
            m.put("name", cell(r, 0));
            m.put("email", cell(r, 1));
            m.put("phone", cell(r, 2));
            m.put("message", cell(r, 3));
            m.put("createdAt", cell(r, 4));
            enquiries.add(m);
        }
        Collections.reverse(enquiries);

        Map<String, Object> ok = new HashMap<>();
        ok.put("ok", true);
        ok.put("bookings", bookings);
        ok.put("enquiries", enquiries);
        return ok;
    }

    /* ----------------------------- BOOKED ---------------------------- */
    /** Date ranges of CONFIRMED bookings, so the booking calendar can block them. */
    public Map<String, Object> booked(Map<String, Object> b) throws Exception {
        List<Map<String, Object>> ranges = new ArrayList<>();
        for (List<Object> r : sheets.read(SheetsService.BOOKINGS + "!A2:M")) {
            if (r == null || r.isEmpty()) continue;
            if (!"confirmed".equalsIgnoreCase(cell(r, 11))) continue;
            Map<String, Object> m = new HashMap<>();
            m.put("package", cell(r, 4));
            m.put("checkin", cell(r, 5));
            m.put("checkout", cell(r, 6));
            ranges.add(m);
        }
        Map<String, Object> ok = new HashMap<>();
        ok.put("ok", true);
        ok.put("ranges", ranges);
        return ok;
    }

    /* ----------------------------- CONFIRM --------------------------- */
    /** Admin action: set a booking's status to "confirmed", then email the customer. */
    public Map<String, Object> confirm(Map<String, Object> b) throws Exception {
        String bookingId = str(b.get("bookingId")).trim();
        if (bookingId.isEmpty()) return error("Missing bookingId");

        List<List<Object>> rows = sheets.read(SheetsService.BOOKINGS + "!A2:M");
        for (int i = 0; i < rows.size(); i++) {
            List<Object> r = rows.get(i);
            if (bookingId.equals(cell(r, 0))) {
                int sheetRow = i + 2;
                // status is column L (the 12th column)
                sheets.update(SheetsService.BOOKINGS + "!L" + sheetRow, Collections.singletonList("confirmed"));

                String custEmail = cell(r, 2);
                String custName = cell(r, 1);
                String pkg = cell(r, 4);
                String ci = cell(r, 5);
                String co = cell(r, 6);
                String dates = co.isEmpty() ? ci : ci + " to " + co;
                if (!custEmail.isEmpty()) {
                    sendMail(custEmail, "Your Aniket Farmhouse booking is confirmed",
                            "Hello " + (custName.isEmpty() ? "there" : custName) + ",\n\n"
                                    + "Good news — your booking (" + bookingId + ") is confirmed.\n"
                                    + "  Package: " + pkg + "\n"
                                    + "  Dates:   " + dates + "\n\n"
                                    + "To secure your dates, please make the partial/advance payment on:\n\n    "
                                    + paymentNumber + "\n\n"
                                    + "We look forward to hosting you.\n\n— Aniket Farmhouse");
                }

                Map<String, Object> ok = new HashMap<>();
                ok.put("ok", true);
                ok.put("bookingId", bookingId);
                ok.put("status", "confirmed");
                return ok;
            }
        }
        return error("Booking not found");
    }

    /* ---------------------------- helpers ---------------------------- */

    private static class Found {
        List<Object> row;
        int sheetRow;
    }

    private Found findUser(String email) throws Exception {
        if (email == null || email.isEmpty()) return null;
        List<List<Object>> rows = sheets.read(SheetsService.USERS + "!A2:F");
        for (int i = 0; i < rows.size(); i++) {
            List<Object> row = rows.get(i);
            String e = row.size() > 1 ? String.valueOf(row.get(1)) : "";
            if (e.equalsIgnoreCase(email)) {
                Found f = new Found();
                f.row = row;
                f.sheetRow = i + 2;
                return f;
            }
        }
        return null;
    }

    /** Sends an email. Returns false if SMTP isn't configured or the send failed (logged either way). */
    private boolean sendMail(String to, String subject, String body) {
        JavaMailSender mailSender = mailProvider.getIfAvailable();
        if (mailSender == null || mailFrom == null || mailFrom.isBlank()) {
            log.warn("SMTP not configured — not emailing '{}' to {}.", subject, to);
            return false;
        }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(mailFrom);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
            log.info("Emailed '{}' to {}.", subject, to);
            return true;
        } catch (Exception e) {
            log.error("Email '{}' to {} failed: {}", subject, to, e.toString());
            return false;
        }
    }

    private static String role(String r) {
        return (r == null || r.isBlank()) ? "client" : r;
    }

    private static String cell(List<Object> row, int i) {
        return row != null && row.size() > i && row.get(i) != null ? String.valueOf(row.get(i)) : "";
    }

    private static String str(Object o) {
        return o == null ? "" : String.valueOf(o);
    }

    private static String now() {
        return OffsetDateTime.now().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
    }

    private String sixDigitCode() {
        return String.format("%06d", rng.nextInt(1_000_000));
    }

    private static final String ALPHABET =
            "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

    private String randomSuffix(int n) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(ALPHABET.charAt(rng.nextInt(ALPHABET.length())));
        return sb.toString();
    }

    private static Map<String, Object> error(String msg) {
        Map<String, Object> m = new HashMap<>();
        m.put("ok", false);
        m.put("error", msg);
        return m;
    }
}
