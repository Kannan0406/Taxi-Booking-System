package com.taxibooking.service;

import com.taxibooking.model.Taxi;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

import org.springframework.stereotype.Service;

@Service
public class TaxiSimulationService {

    private static final String[] DRIVER_NAMES = {
            "Rajesh Kumar", "Sunil Sharma", "Amit Patel", "Vijay Singh", "Deepak Verma",
            "Ramesh Yadav", "Manoj Gupta", "Sanjay Reddy", "Prakash Joshi", "Arun Nair",
            "Suresh Iyer", "Kiran Mehta", "Anil Desai", "Ravi Shankar", "Mohit Kapoor"
    };

    private static final String[] VEHICLE_PREFIXES = {"KA", "MH", "TN", "DL", "AP", "TS", "KL", "GJ"};
    private static final String[] VEHICLE_TYPES = {"Auto", "Mini", "Sedan", "SUV", "Premium"};
    private static final double[][] PRICE_RANGES = {
            {8, 12},   // Auto
            {10, 15},  // Mini
            {14, 20},  // Sedan
            {18, 25},  // SUV
            {25, 35}   // Premium
    };

    public List<Taxi> generateNearbyTaxis(double userLat, double userLng, int count) {
        long seed = Math.round(userLat * 100) + Math.round(userLng * 100);
        Random random = new Random(seed);

        List<Taxi> taxis = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            double offsetLat = (random.nextDouble() - 0.5) * 0.06 + 0.01;
            double offsetLng = (random.nextDouble() - 0.5) * 0.06 + 0.01;
            double taxiLat = userLat + offsetLat;
            double taxiLng = userLng + offsetLng;

            int typeIndex = random.nextInt(VEHICLE_TYPES.length);
            String vehicleType = VEHICLE_TYPES[typeIndex];
            double[] priceRange = PRICE_RANGES[typeIndex];
            double pricePerKm = priceRange[0] + random.nextDouble() * (priceRange[1] - priceRange[0]);
            double rating = 3.0 + random.nextDouble() * 2.0;

            String vehicleNumber = generateVehicleNumber(random);
            String phoneNumber = "9" + String.format("%09d", random.nextInt(1000000000));

            Taxi taxi = Taxi.builder()
                    .id("taxi_" + seed + "_" + i)
                    .driverName(DRIVER_NAMES[random.nextInt(DRIVER_NAMES.length)])
                    .vehicleNumber(vehicleNumber)
                    .vehicleType(vehicleType)
                    .latitude(taxiLat)
                    .longitude(taxiLng)
                    .pricePerKm(Math.round(pricePerKm * 100.0) / 100.0)
                    .rating(Math.round(rating * 10.0) / 10.0)
                    .available(true)
                    .phoneNumber(phoneNumber)
                    .build();

            taxis.add(taxi);
        }
        return taxis;
    }

    private String generateVehicleNumber(Random random) {
        String prefix = VEHICLE_PREFIXES[random.nextInt(VEHICLE_PREFIXES.length)];
        int regNo = 1 + random.nextInt(99);
        String series = String.valueOf((char) ('A' + random.nextInt(26))) + (char) ('A' + random.nextInt(26));
        int num = 1000 + random.nextInt(9000);
        return String.format("%s %02d %s %d", prefix, regNo, series, num);
    }
}
