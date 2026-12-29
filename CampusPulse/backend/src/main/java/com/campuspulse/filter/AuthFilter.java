package com.campuspulse.filter;

import com.campuspulse.dao.UserDAO;
import com.campuspulse.model.User;
import com.campuspulse.util.JsonUtil;

import javax.servlet.Filter;
import javax.servlet.FilterChain;
import javax.servlet.FilterConfig;
import javax.servlet.ServletException;
import javax.servlet.ServletRequest;
import javax.servlet.ServletResponse;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.sql.SQLException;

/**
 * Enforces session authentication and role-based access control on /api/* endpoints.
 */
public class AuthFilter implements Filter {

    public static final String ATTR_USER_ID = "currentUserId";
    public static final String ATTR_USER_ROLE = "currentUserRole";

    private final UserDAO userDAO = new UserDAO();

    @Override
    public void init(FilterConfig filterConfig) {
        // No initialization needed
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest req = (HttpServletRequest) request;
        HttpServletResponse resp = (HttpServletResponse) response;

        String contextPath = req.getContextPath();
        String uri = req.getRequestURI();
        String path = uri.substring(contextPath.length());

        if (isPublicEndpoint(path)) {
            chain.doFilter(request, response);
            return;
        }

        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            JsonUtil.sendError(resp, HttpServletResponse.SC_UNAUTHORIZED,
                    "Authentication required. Please log in.");
            return;
        }

        int userId = (Integer) session.getAttribute("userId");
        try {
            User user = userDAO.findById(userId);
            if (user == null || !"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
                session.invalidate();
                JsonUtil.sendError(resp, HttpServletResponse.SC_FORBIDDEN,
                        "Your account is inactive or no longer exists.");
                return;
            }

            // Refresh role from database so role changes take effect immediately
            req.setAttribute(ATTR_USER_ID, user.getUserId());
            req.setAttribute(ATTR_USER_ROLE, user.getRole());

            if (path.startsWith("/api/admin") && !"ADMIN".equalsIgnoreCase(user.getRole())) {
                JsonUtil.sendError(resp, HttpServletResponse.SC_FORBIDDEN,
                        "Administrator privileges are required to access this resource.");
                return;
            }
        } catch (SQLException e) {
            JsonUtil.sendError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Database error while verifying session.");
            return;
        }

        chain.doFilter(request, response);
    }

    private boolean isPublicEndpoint(String path) {
        return "/api/auth/login".equals(path)
                || "/api/auth/register".equals(path)
                || "/api/auth/logout".equals(path)
                || "/api/auth/me".equals(path)
                || "/api/auth/forgot-password".equals(path)
                || "/api/polls/public".equals(path)
                || "/api/health".equals(path);
    }

    @Override
    public void destroy() {
        // No cleanup needed
    }
}
