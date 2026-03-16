package com.taxibooking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookingRequest {
    @NotBlank
    private String taxiId;
    @NotNull
    private Double pickupLat;
    @NotNull
    private Double pickupLng;
    private String pickupAddress;
    @NotNull
    private Double dropLat;
    @NotNull
    private Double dropLng;
    private String dropAddress;
}
