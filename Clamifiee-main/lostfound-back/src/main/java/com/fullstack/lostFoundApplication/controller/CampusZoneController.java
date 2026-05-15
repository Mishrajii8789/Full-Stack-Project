package com.fullstack.lostFoundApplication.controller;

import com.fullstack.lostFoundApplication.bean.CampusZone;
import com.fullstack.lostFoundApplication.dao.CampusZoneRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/lostfound/zones")
public class CampusZoneController {

    @Autowired private CampusZoneRepository zoneRepository;

    @GetMapping
    public List<CampusZone> getAllZones() {
        return zoneRepository.findAll();
    }
}
