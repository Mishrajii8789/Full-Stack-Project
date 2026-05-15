package com.fullstack.lostFoundApplication.config;

import com.fullstack.lostFoundApplication.bean.CampusZone;
import com.fullstack.lostFoundApplication.bean.LostfoundUser;
import com.fullstack.lostFoundApplication.dao.CampusZoneRepository;
import com.fullstack.lostFoundApplication.dao.ItemMatchRepository;
import com.fullstack.lostFoundApplication.dao.LostfoundUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private LostfoundUserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private CampusZoneRepository zoneRepository;
    @Autowired private ItemMatchRepository itemMatchRepository;

    @Override
    public void run(String... args) {
        ensureSuperAdmin();
        seedUsers();
        seedCampusZones();
        cleanStaleMatches();
    }

    /**
     * Delete all stored matches where category=0 AND keyword=0.
     * These are false matches (e.g. smartphone-bag) created before the hard gate was added.
     */
    @Transactional
    private void cleanStaleMatches() {
        long deleted = itemMatchRepository.findAll().stream()
            .filter(m -> m.getCategoryScore() == 0 && m.getKeywordScore() == 0)
            .peek(m -> itemMatchRepository.delete(m))
            .count();
        if (deleted > 0) System.out.println("=== Cleaned " + deleted + " stale false matches from DB ===");
    }

    /**
     * Always ensure KrishnaDas exists as super-admin.
     * Runs on every startup so it works even if DB was seeded before this change.
     */
    private void ensureSuperAdmin() {
        if (!userRepository.existsById("KrishnaDas")) {
            LostfoundUser superAdmin = new LostfoundUser();
            superAdmin.setUsername("KrishnaDas");
            superAdmin.setPassword(passwordEncoder.encode("Krishna@123"));
            superAdmin.setRole("Admin");
            superAdmin.setEmail("krishna@example.com");
            superAdmin.setPersonalName("Krishna Das");
            userRepository.save(superAdmin);
            System.out.println("=== Super-admin KrishnaDas created. Password: Krishna@123 ===");
        } else {
            System.out.println("=== Super-admin KrishnaDas already exists. ===");
        }
    }

    private void seedUsers() {
        if (userRepository.count() <= 1) {
            // Only super-admin exists, seed test users
            createUserIfAbsent("Lotus",    "Mango",  "Admin",   "lotus@example.com",    "Lotus Admin");
            createUserIfAbsent("Tulip",    "Apple",  "Student", "tulip@example.com",    "Tulip Student");
            createUserIfAbsent("Jasmine",  "Orange", "Student", "jasmine@example.com",  "Jasmine Student");
            createUserIfAbsent("Marigold", "Pears",  "Student", "marigold@example.com", "Marigold Student");
            System.out.println("Test users seeded.");
        }
    }

    private void createUserIfAbsent(String username, String password, String role, String email, String name) {
        if (!userRepository.existsById(username)) {
            LostfoundUser user = new LostfoundUser();
            user.setUsername(username);
            user.setPassword(passwordEncoder.encode(password));
            user.setRole(role);
            user.setEmail(email);
            user.setPersonalName(name);
            userRepository.save(user);
        }
    }

    private void seedCampusZones() {
        if (zoneRepository.count() > 0) return;

        Object[][] zones = {
            {"Library",        "LIB",  "Academic Block",  "CSB,ECE,ADM",    "Central library and reading rooms"},
            {"CS Block",       "CSB",  "Academic Block",  "LIB,ECE,CAN",    "Computer Science department"},
            {"ECE Block",      "ECE",  "Academic Block",  "LIB,CSB,ADM",    "Electronics & Communication dept"},
            {"Admin Block",    "ADM",  "Admin Building",  "LIB,ECE,PARK",   "Administrative offices"},
            {"Canteen",        "CAN",  "Central Area",    "CSB,HSA,HSB,AUD","Main campus canteen"},
            {"Hostel A",       "HSA",  "Hostel Zone",     "HSB,CAN,BUS",    "Boys hostel block A"},
            {"Hostel B",       "HSB",  "Hostel Zone",     "HSA,CAN,BUS",    "Girls hostel block B"},
            {"Bus Stop",       "BUS",  "Campus Gate",     "HSA,HSB,PARK",   "Main campus bus stop"},
            {"Auditorium",     "AUD",  "Central Area",    "CAN,SPORT,LIB",  "Main auditorium"},
            {"Sports Ground",  "SPORT","Recreation Area", "AUD,HSA,HSB",    "Sports complex and ground"},
            {"Parking Lot",    "PARK", "Campus Gate",     "ADM,BUS",        "Main parking area"},
            {"Medical Center", "MED",  "Health Block",    "HSA,HSB,ADM",    "Campus health center"}
        };

        for (Object[] z : zones) {
            CampusZone zone = new CampusZone(
                (String) z[0], (String) z[1], (String) z[2],
                (String) z[3], (String) z[4]
            );
            zoneRepository.save(zone);
        }
        System.out.println("Campus zones seeded: " + zoneRepository.count());
    }
}
