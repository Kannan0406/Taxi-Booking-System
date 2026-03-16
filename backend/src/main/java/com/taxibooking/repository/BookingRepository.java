package com.taxibooking.repository;

import com.taxibooking.model.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BookingRepository extends MongoRepository<Booking, String> {
    List<Booking> findByUserIdOrderByBookedAtDesc(String userId);
}
