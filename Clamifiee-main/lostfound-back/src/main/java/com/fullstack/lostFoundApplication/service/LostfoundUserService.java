package com.fullstack.lostFoundApplication.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.fullstack.lostFoundApplication.bean.LostfoundUser;
import com.fullstack.lostFoundApplication.dao.LostfoundUserRepository;

@Service
public class LostfoundUserService implements UserDetailsService{
	
	private static final Logger logger = LoggerFactory.getLogger(LostfoundUserService.class);
	
	@Autowired
	private LostfoundUserRepository repository;
	
	private String userId;
	private String role;
	private LostfoundUser user;
	
	//Save a new user in database
	public void save(LostfoundUser user1) {
		logger.info("Attempting to save user: {}", user1.getUsername());
		try {
			LostfoundUser savedUser = repository.save(user1);
			logger.info("User saved successfully: {}", savedUser.getUsername());
		} catch (Exception e) {
			logger.error("Error saving user: {}", e.getMessage(), e);
			throw e;
		}
	}

	public LostfoundUserRepository getRepository() {
		return repository;
	}

	public String getUserId() {
		return userId;
	}

	public String getRole() {
		return role;
	}

	public LostfoundUser getUser() {
		return user;
	}

	public LostfoundUser getUserByUsername(String username) {
		if (username == null) return null;
		logger.info("Looking for user: {}", username.trim());
		LostfoundUser user = repository.findById(username.trim()).orElse(null);
		logger.info("User found: {}", user != null ? "Yes" : "No");
		return user;
	}
	//Validate an existing user from database
	@Override
	public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
		// Trim the username to handle any whitespace issues
		String trimmedUsername = username != null ? username.trim() : null;
		logger.info("Loading user by username: {}", trimmedUsername);
		
		this.user = repository.findById(trimmedUsername)
			.orElseThrow(() -> {
				logger.error("User not found: {}", trimmedUsername);
				return new UsernameNotFoundException("User not found: " + trimmedUsername);
			});
		this.userId = user.getUsername();
		this.role = user.getRole();
		logger.info("User loaded successfully: {} with role: {}", user.getUsername(), user.getRole());
		return this.user;
	}
	
	public List<LostfoundUser> getAllStudents(){
		logger.info("Getting all students from database");
		List<LostfoundUser> students = repository.getAllStudents();
		logger.info("Found {} students", students.size());
		return students;
	}
	
	public void deleteUser(String id) {
		repository.deleteById(id);
	}
}
