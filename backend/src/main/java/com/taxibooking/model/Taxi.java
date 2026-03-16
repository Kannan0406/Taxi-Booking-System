package com.taxibooking.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Taxi {

    private String id;
    private String driverName;
    private String vehicleNumber;
    private String vehicleType; // "Auto", "Mini", "Sedan", "SUV", "Premium"
    private double latitude;
    private double longitude;
    private double pricePerKm;
    private double rating;
    private boolean available;
    private String phoneNumber;
    private double distanceFromUser;
    private double estimatedFare;
    private double graphScore;
}
