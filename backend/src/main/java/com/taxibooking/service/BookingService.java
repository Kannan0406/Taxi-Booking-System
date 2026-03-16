package com.taxibooking.service;

import com.taxibooking.dto.BookingRequest;
import com.taxibooking.model.Booking;
import com.taxibooking.model.Taxi;
import com.taxibooking.repository.BookingRepository;
import com.taxibooking.algorithm.TaxiGraph;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final TaxiSimulationService taxiSimulationService;

    public BookingService(BookingRepository bookingRepository, TaxiSimulationService taxiSimulationService) {
        this.bookingRepository = bookingRepository;
        this.taxiSimulationService = taxiSimulationService;
    }

    public Booking createBooking(String userId, BookingRequest request, Taxi taxi) {
        double distance = TaxiGraph.haversineDistance(
                request.getPickupLat(), request.getPickupLng(),
                request.getDropLat(), request.getDropLng());
        double fare = Math.round(distance * taxi.getPricePerKm() * 100.0) / 100.0;

        Booking booking = Booking.builder()
                .userId(userId)
                .taxiId(taxi.getId())
                .driverName(taxi.getDriverName())
                .vehicleType(taxi.getVehicleType())
                .vehicleNumber(taxi.getVehicleNumber())
                .pickupLat(request.getPickupLat())
                .pickupLng(request.getPickupLng())
                .pickupAddress(request.getPickupAddress())
                .dropLat(request.getDropLat())
                .dropLng(request.getDropLng())
                .dropAddress(request.getDropAddress())
                .distance(Math.round(distance * 100.0) / 100.0)
                .fare(fare)
                .status("CONFIRMED")
                .build();

        return bookingRepository.save(booking);
    }

    public List<Booking> getBookingHistory(String userId) {
        return bookingRepository.findByUserIdOrderByBookedAtDesc(userId);
    }

    public Optional<Booking> cancelBooking(String bookingId, String userId) {
        Optional<Booking> optBooking = bookingRepository.findById(bookingId);
        if (optBooking.isEmpty() || !optBooking.get().getUserId().equals(userId)) {
            return Optional.empty();
        }

        Booking booking = optBooking.get();
        booking.setStatus("CANCELLED");
        return Optional.of(bookingRepository.save(booking));
    }

    public Optional<Booking> findById(String bookingId) {
        return bookingRepository.findById(bookingId);
    }
}
