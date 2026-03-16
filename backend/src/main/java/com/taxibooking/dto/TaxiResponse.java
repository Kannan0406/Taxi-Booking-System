package com.taxibooking.dto;

import com.taxibooking.model.Taxi;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaxiResponse {
    private List<Taxi> taxis;
    private Recommendation recommendation;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Recommendation {
        private String bestOverallTaxiId;
        private String bestOverallReason;
        private String nearestTaxiId;
        private String nearestReason;
        private String cheapestTaxiId;
        private String cheapestReason;
    }
}
