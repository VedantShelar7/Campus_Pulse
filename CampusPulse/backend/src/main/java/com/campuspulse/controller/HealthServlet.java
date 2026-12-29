package com.campuspulse.controller;

import com.campuspulse.util.DatabaseConnection;
import com.campuspulse.util.JsonUtil;

import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Health check endpoint verifying Servlet container and MySQL JDBC connectivity.
 */
public class HealthServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("service", "Campus Pulse API");
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement("SELECT 1");
             ResultSet rs = ps.executeQuery()) {
            status.put("database", rs.next() ? "CONNECTED" : "ERROR");
            JsonUtil.sendSuccess(resp, HttpServletResponse.SC_OK, "Healthy", status);
        } catch (Exception e) {
            status.put("database", "DISCONNECTED");
            status.put("details", e.getMessage());
            JsonUtil.sendJson(resp, HttpServletResponse.SC_SERVICE_UNAVAILABLE, status);
        }
    }
}
