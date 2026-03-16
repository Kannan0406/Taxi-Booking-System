package com.taxibooking.controller;

import com.taxibooking.dto.BookingRequest;
import com.taxibooking.model.Booking;
import com.taxibooking.model.Taxi;
import com.taxibooking.service.BookingService;
import com.taxibooking.service.TaxiSimulationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final TaxiSimulationService taxiSimulationService;

    public BookingController(BookingService bookingService, TaxiSimulationService taxiSimulationService) {
        this.bookingService = bookingService;
        this.taxiSimulationService = taxiSimulationService;
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@Valid @RequestBody BookingRequest request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || auth.getPrincipal() == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }
            String userId = (String) auth.getPrincipal();

            // Regenerate taxis using pickup location to find the matching taxi
            List<Taxi> taxis = taxiSimulationService.generateNearbyTaxis(
                    request.getPickupLat(), request.getPickupLng(), 10);
            Taxi matchingTaxi = taxis.stream()
                    .filter(t -> t.getId().equals(request.getTaxiId()))
                    .findFirst()
                    .orElse(null);

            if (matchingTaxi == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Taxi not found. Please refresh and select a taxi from the current list.");
            }

            Booking booking = bookingService.createBooking(userId, request, matchingTaxi);
            return ResponseEntity.status(HttpStatus.CREATED).body(booking);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Booking failed: " + e.getMessage());
        }
    }

    @GetMapping("/history")
    public ResponseEntity<List<Booking>> getBookingHistory() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || auth.getPrincipal() == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }
            String userId = (String) auth.getPrincipal();

            List<Booking> bookings = bookingService.getBookingHistory(userId);
            return ResponseEntity.ok(bookings);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable String id) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || auth.getPrincipal() == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }
            String userId = (String) auth.getPrincipal();

            return bookingService.cancelBooking(id, userId)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).body("Booking not found or unauthorized"));
                    
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Cancel failed: " + e.getMessage());
        }
    }
}
