package com.taxibooking.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "bookings")
public class Booking {

    @Id
    private String id;
    private String userId;
    private String taxiId;
    private String driverName;
    private String vehicleType;
    private String vehicleNumber;
    private double pickupLat;
    private double pickupLng;
    private String pickupAddress;
    private double dropLat;
    private double dropLng;
    private String dropAddress;
    private double distance;
    private double fare;
    private String status; // CONFIRMED, COMPLETED, CANCELLED
    @Builder.Default
    private LocalDateTime bookedAt = LocalDateTime.now();
}
