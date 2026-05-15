package com.fullstack.lostFoundApplication.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.util.HashMap;
import java.util.Map;

/**
 * Database connection test controller
 */
@RestController
@RequestMapping("/lostfound/test")
public class DatabaseTestController {

    @Autowired
    private DataSource dataSource;

    @GetMapping("/db-connection")
    public ResponseEntity<Map<String, Object>> testDatabaseConnection() {
        Map<String, Object> response = new HashMap<>();
        
        try (Connection connection = dataSource.getConnection()) {
            response.put("connected", true);
            response.put("database", connection.getCatalog());
            response.put("url", connection.getMetaData().getURL());
            response.put("username", connection.getMetaData().getUserName());
            
            // Test if lostfound_user table exists
            boolean tableExists = connection.getMetaData()
                .getTables(null, null, "lostfound_user", null)
                .next();
            response.put("tableExists", tableExists);
            
            if (tableExists) {
                // Count users in table
                var stmt = connection.prepareStatement("SELECT COUNT(*) FROM lostfound_user");
                var rs = stmt.executeQuery();
                if (rs.next()) {
                    response.put("userCount", rs.getInt(1));
                }
                
                // Check if specific user exists
                var userStmt = connection.prepareStatement("SELECT username, role FROM lostfound_user WHERE username = ?");
                userStmt.setString(1, "Mishra_69");
                var userRs = userStmt.executeQuery();
                if (userRs.next()) {
                    response.put("mishra69Exists", true);
                    response.put("mishra69Role", userRs.getString("role"));
                } else {
                    response.put("mishra69Exists", false);
                }
            }
            
        } catch (Exception e) {
            response.put("connected", false);
            response.put("error", e.getMessage());
        }
        
        return ResponseEntity.ok(response);
    }
}