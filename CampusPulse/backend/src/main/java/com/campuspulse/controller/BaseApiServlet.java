package com.campuspulse.controller;

import com.campuspulse.filter.AuthFilter;
import com.campuspulse.service.ServiceException;
import com.campuspulse.util.JsonUtil;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;

/**
 * Base Servlet providing PATCH support, session user helpers, and unified error handling.
 */
public abstract class BaseApiServlet extends HttpServlet {

    @Override
    protected void service(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        if ("PATCH".equalsIgnoreCase(req.getMethod())) {
            doPatch(req, resp);
        } else {
            super.service(req, resp);
        }
    }

    protected void doPatch(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        JsonUtil.sendError(resp, HttpServletResponse.SC_METHOD_NOT_ALLOWED, "PATCH not supported on this endpoint");
    }

    protected Integer getCurrentUserId(HttpServletRequest req) {
        Object attr = req.getAttribute(AuthFilter.ATTR_USER_ID);
        return attr instanceof Integer ? (Integer) attr : null;
    }

    protected String getCurrentUserRole(HttpServletRequest req) {
        Object attr = req.getAttribute(AuthFilter.ATTR_USER_ROLE);
        return attr != null ? attr.toString() : null;
    }

    protected boolean isAdmin(HttpServletRequest req) {
        return "ADMIN".equalsIgnoreCase(getCurrentUserRole(req));
    }

    protected void handleException(HttpServletResponse resp, Exception e) throws IOException {
        if (e instanceof ServiceException) {
            ServiceException se = (ServiceException) e;
            JsonUtil.sendError(resp, se.getStatusCode(), se.getMessage());
        } else if (e instanceof IllegalArgumentException) {
            JsonUtil.sendError(resp, HttpServletResponse.SC_BAD_REQUEST, e.getMessage());
        } else if (e instanceof SQLException) {
            e.printStackTrace();
            JsonUtil.sendError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Database operation failed. Please try again.");
        } else {
            e.printStackTrace();
            JsonUtil.sendError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Unexpected server error occurred.");
        }
    }
}
