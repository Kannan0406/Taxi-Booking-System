package com.taxibooking.service;

import com.taxibooking.dto.TaxiResponse;
import com.taxibooking.model.Taxi;
import com.taxibooking.algorithm.TaxiGraph;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class GraphService {

    public List<Taxi> findOptimalTaxis(double userLat, double userLng, List<Taxi> taxis) {
        return TaxiGraph.findOptimalTaxis(userLat, userLng, taxis);
    }

    public TaxiResponse.Recommendation generateRecommendation(List<Taxi> sortedTaxis) {
        if (sortedTaxis == null || sortedTaxis.isEmpty()) {
            return TaxiResponse.Recommendation.builder().build();
        }

        Taxi bestOverall = sortedTaxis.get(0);
        Taxi nearest = sortedTaxis.stream()
                .min(Comparator.comparingDouble(Taxi::getDistanceFromUser))
                .orElse(bestOverall);
        Taxi cheapest = sortedTaxis.stream()
                .min(Comparator.comparingDouble(Taxi::getEstimatedFare))
                .orElse(bestOverall);

        return TaxiResponse.Recommendation.builder()
                .bestOverallTaxiId(bestOverall.getId())
                .bestOverallReason(String.format("Best combination of distance (%.2f km) and price (₹%.2f/km) via optimal route",
                        bestOverall.getDistanceFromUser(), bestOverall.getPricePerKm()))
                .nearestTaxiId(nearest.getId())
                .nearestReason(String.format("Nearest taxi at %.2f km away", nearest.getDistanceFromUser()))
                .cheapestTaxiId(cheapest.getId())
                .cheapestReason(String.format("Cheapest ride at ₹%.2f estimated fare", cheapest.getEstimatedFare()))
                .build();
    }
}
