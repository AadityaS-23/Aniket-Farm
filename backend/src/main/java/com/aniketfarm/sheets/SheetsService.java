package com.aniketfarm.sheets;


import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.googleapis.json.GoogleJsonResponseException;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.sheets.v4.Sheets;
import com.google.api.services.sheets.v4.SheetsScopes;
import com.google.api.services.sheets.v4.model.*;
import com.google.auth.http.HttpCredentialsAdapter;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.auth.oauth2.ServiceAccountCredentials;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;


import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;


/**
 * Thin wrapper over the Google Sheets API v4 using a service account.
 * Creates the Users / Bookings / Enquiries tabs (with headers) if missing.
 *
 * On a configuration problem it prints ONE clear line (not a stack trace)
 * explaining exactly what to fix, then aborts startup.
 */
@Service
public class SheetsService {


    public static final String USERS = "Users";
    public static final String BOOKINGS = "Bookings";
    public static final String ENQUIRIES = "Enquiries";


    public static final List<Object> USERS_HEADERS =
            Arrays.asList("name", "email", "phone", "passwordHash", "role", "createdAt");
    public static final List<Object> BOOKINGS_HEADERS =
            Arrays.asList("bookingId", "name", "email", "phone", "package", "checkin",
                    "checkout", "guests", "nights", "total", "notes", "status", "createdAt");
    public static final List<Object> ENQUIRIES_HEADERS =
            Arrays.asList("name", "email", "phone", "message", "createdAt");


    @Value("${app.google.spreadsheet-id:}")
    private String spreadsheetId;


    @Value("${app.google.service-account-key-path:./service-account.json}")
    private String keyPath;


    @Value("${app.google.service-account-json:}")
    private String keyJson;


    @Value("${app.google.application-name:Aniket Farmhouse}")
    private String applicationName;


    private Sheets sheets;


    @PostConstruct
    public void init() {
        try {
            // 1. spreadsheet id present?
            if (spreadsheetId == null || spreadsheetId.isBlank()) {
                fail("GOOGLE_SPREADSHEET_ID is not set.\n"
                        + "  Set it to your Google Sheet's ID — the long token in its URL between /d/ and /edit —\n"
                        + "  in the SAME terminal you run Maven from (or in Eclipse: Run Configurations -> Environment).");
            }


            // 2 + 3. load credentials — from the inline JSON env var if given
            // (hosting: GOOGLE_SA_JSON), else from the key file (local: GOOGLE_SA_KEY_PATH).
            GoogleCredentials creds;
            String saEmail = "(unknown)";
            try (InputStream in = openCredentials()) {
                creds = GoogleCredentials.fromStream(in)
                        .createScoped(Collections.singletonList(SheetsScopes.SPREADSHEETS));
                if (creds instanceof ServiceAccountCredentials sac) {
                    saEmail = sac.getClientEmail();
                }
            } catch (StartupProblem sp) {
                throw sp; // already a clear, actionable message
            } catch (Exception e) {
                fail("Could not read the service-account key.\n"
                        + "  If you set GOOGLE_SA_JSON, make sure it is the full, unmodified key JSON\n"
                        + "  (the whole { ... } object, including the private_key).\n"
                        + "  If you set GOOGLE_SA_KEY_PATH, make sure it points to that JSON file.\n"
                        + "  Details: " + e.getMessage());
                return; // unreachable (fail throws) — keeps the compiler happy
            }


            sheets = new Sheets.Builder(
                    GoogleNetHttpTransport.newTrustedTransport(),
                    GsonFactory.getDefaultInstance(),
                    new HttpCredentialsAdapter(creds))
                    .setApplicationName(applicationName)
                    .build();


            // 4. first real call — this proves id / API-enabled / sharing all work
            try {
                ensureTab(USERS, USERS_HEADERS);
                ensureTab(BOOKINGS, BOOKINGS_HEADERS);
                ensureTab(ENQUIRIES, ENQUIRIES_HEADERS);
            } catch (GoogleJsonResponseException g) {
                int code = g.getStatusCode();
                String detail = g.getDetails() != null && g.getDetails().getMessage() != null
                        ? g.getDetails().getMessage() : g.getMessage();
                if (code == 404) {
                    fail("Google could not find a spreadsheet with this ID (404):\n"
                            + "    " + spreadsheetId + "\n"
                            + "  Check GOOGLE_SPREADSHEET_ID — copy the token between /d/ and /edit from the Sheet URL.");
                } else if (code == 403 && detail != null && detail.toLowerCase().contains("has not been used")) {
                    fail("The Google Sheets API is not enabled for this project (403).\n"
                            + "  Enable it: Google Cloud Console -> APIs & Services -> Library -> Google Sheets API -> Enable.\n"
                            + "  (Then wait a minute and try again.)");
                } else if (code == 403) {
                    fail("Permission denied by Google (403).\n"
                            + "  Share the Sheet with the service account as Editor:\n"
                            + "    " + saEmail + "\n"
                            + "  (Open the Sheet -> Share -> paste that email -> Editor -> Send.)");
                } else {
                    fail("Google Sheets API returned error " + code + ":\n    " + detail);
                }
            }
        } catch (StartupProblem sp) {
            banner(sp.getMessage());
            throw new IllegalStateException("Google Sheets setup incomplete — see the message above.", sp);
        } catch (Exception e) {
            banner("Unexpected error talking to Google Sheets: " + e);
            throw new IllegalStateException(e.getMessage(), e);
        }
    }


    private void ensureTab(String title, List<Object> headers) throws Exception {
        Spreadsheet meta = sheets.spreadsheets().get(spreadsheetId).execute();
        boolean exists = false;
        for (Sheet s : meta.getSheets()) {
            if (title.equals(s.getProperties().getTitle())) { exists = true; break; }
        }
        if (!exists) {
            AddSheetRequest add = new AddSheetRequest()
                    .setProperties(new SheetProperties().setTitle(title));
            BatchUpdateSpreadsheetRequest req = new BatchUpdateSpreadsheetRequest()
                    .setRequests(Collections.singletonList(new Request().setAddSheet(add)));
            sheets.spreadsheets().batchUpdate(spreadsheetId, req).execute();
        }
        // ensure header row is present
        List<List<Object>> firstRow = read(title + "!1:1");
        if (firstRow.isEmpty() || firstRow.get(0).isEmpty()) {
            update(title + "!A1", headers);
        }
    }


    /** Read a range; never returns null. */
    public List<List<Object>> read(String range) throws Exception {
        ValueRange resp = sheets.spreadsheets().values().get(spreadsheetId, range).execute();
        List<List<Object>> values = resp.getValues();
        return values == null ? new ArrayList<>() : values;
    }


    /** Append one row to the end of a tab. */
    public void append(String tab, List<Object> row) throws Exception {
        ValueRange body = new ValueRange().setValues(Collections.singletonList(row));
        sheets.spreadsheets().values()
                .append(spreadsheetId, tab + "!A1", body)
                .setValueInputOption("RAW")
                .setInsertDataOption("INSERT_ROWS")
                .execute();
    }


    /** Write a single row of cells starting at an A1 anchor. */
    public void update(String a1, List<Object> row) throws Exception {
        ValueRange body = new ValueRange().setValues(Collections.singletonList(row));
        sheets.spreadsheets().values()
                .update(spreadsheetId, a1, body)
                .setValueInputOption("RAW")
                .execute();
    }


    /**
     * Opens the service-account key as a stream. Prefers the inline JSON env var
     * (GOOGLE_SA_JSON) used on hosting; falls back to the key file (GOOGLE_SA_KEY_PATH)
     * used locally. Throws a clear StartupProblem when neither is available.
     */
    private InputStream openCredentials() {
        if (keyJson != null && !keyJson.isBlank()) {
            return new ByteArrayInputStream(keyJson.getBytes(StandardCharsets.UTF_8));
        }
        File keyFile = new File(keyPath);
        if (!keyFile.isFile()) {
            fail("No service-account key found.\n"
                    + "  Hosting (Railway/Render/etc.): set GOOGLE_SA_JSON to the FULL JSON of the key\n"
                    + "  you downloaded from Google Cloud (Service account -> Keys -> Add key -> JSON).\n"
                    + "  Local machine: set GOOGLE_SA_KEY_PATH to that JSON file's full path. Looked for it at:\n"
                    + "    " + keyFile.getAbsolutePath());
        }
        try {
            return new FileInputStream(keyFile);
        } catch (Exception e) {
            fail("Could not open the key file at " + keyFile.getAbsolutePath() + ": " + e.getMessage());
            return null; // unreachable (fail throws)
        }
    }


    /* ---- clear-error helpers ---- */


    private static class StartupProblem extends RuntimeException {
        StartupProblem(String msg) { super(msg); }
    }


    private static void fail(String msg) {
        throw new StartupProblem(msg);
    }


    private static void banner(String msg) {
        System.err.println();
        System.err.println("============ Aniket Farmhouse — Google Sheets setup ============");
        System.err.println(msg);
        System.err.println("===============================================================");
        System.err.println();
    }
}



