package com.fullstack.lostFoundApplication.dao;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.fullstack.lostFoundApplication.bean.LostfoundUser;

public interface LostfoundUserRepository extends JpaRepository<LostfoundUser, String> {
	@Query("SELECT a from LostfoundUser a where a.role = 'Student' OR a.role = 'STUDENT'")
	public List<LostfoundUser> getAllStudents();
}
