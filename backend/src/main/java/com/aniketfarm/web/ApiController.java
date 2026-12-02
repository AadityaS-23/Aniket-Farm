package com.aniketfarm.web;

import com.aniketfarm.service.FarmService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

/**
 * Single action-based endpoint. The frontend posts JSON { action, ...payload }
 * as a text/plain body (which avoids a CORS preflight), so we read the raw body
 * and parse it ourselves — keeping the frontend api() call one line.
 */
@RestController
public class ApiController {

    private final FarmService farm;
    private final ObjectMapper mapper = new ObjectMapper();

    public ApiController(FarmService farm) {
        this.farm = farm;
    }

    @PostMapping("/api")
    public Map<String, Object> handle(@RequestBody(required = false) String rawBody) {
        Map<String, Object> body;
        try {
            body = (rawBody == null || rawBody.isBlank())
                    ? new HashMap<>()
                    : mapper.readValue(rawBody, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            return err("Malformed request.");
        }

        String action = str(body.get("action"));
        try {
            switch (action) {
                case "login":   return farm.login(body);
                case "signup":  return farm.signup(body);
                case "forgot":  return farm.forgot(body);
                case "contact": return farm.contact(body);
                case "book":    return farm.book(body);
                case "list":    return farm.list(body);
                case "reset":   return farm.reset(body);
                case "booked":  return farm.booked(body);
                case "confirm": return farm.confirm(body);
                default:        return err("Unknown action");
            }
        } catch (Exception e) {
            return err(String.valueOf(e.getMessage()));
        }
    }

    private static Map<String, Object> err(String msg) {
        Map<String, Object> m = new HashMap<>();
        m.put("ok", false);
        m.put("error", msg);
        return m;
    }

    private static String str(Object o) {
        return o == null ? "" : String.valueOf(o);
    }
}
