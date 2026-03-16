package com.taxibooking.controller;

import com.taxibooking.dto.TaxiResponse;
import com.taxibooking.model.Taxi;
import com.taxibooking.service.GraphService;
import com.taxibooking.service.TaxiSimulationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/taxis")
public class TaxiController {

    private final TaxiSimulationService taxiSimulationService;
    private final GraphService graphService;

    public TaxiController(TaxiSimulationService taxiSimulationService, GraphService graphService) {
        this.taxiSimulationService = taxiSimulationService;
        this.graphService = graphService;
    }

    @GetMapping("/nearby")
    public ResponseEntity<TaxiResponse> getNearbyTaxis(
            @RequestParam double lat,
            @RequestParam double lng) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || auth.getPrincipal() == null) {
                return ResponseEntity.status(401).build();
            }

            List<Taxi> taxis = taxiSimulationService.generateNearbyTaxis(lat, lng, 10);
            List<Taxi> sortedTaxis = graphService.findOptimalTaxis(lat, lng, taxis);
            TaxiResponse.Recommendation recommendation = graphService.generateRecommendation(sortedTaxis);

            TaxiResponse response = TaxiResponse.builder()
                    .taxis(sortedTaxis)
                    .recommendation(recommendation)
                    .build();

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }
}
