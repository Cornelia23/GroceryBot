package edu.brown.cs.student.main.server.Services;

import edu.brown.cs.student.main.server.Models.Store;
import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

public class StoreLocator {
    private final List<Store> stores;

    public StoreLocator(String csvPath) {
        this.stores = loadStoresFromCSV(csvPath);
    }

    private List<Store> loadStoresFromCSV(String csvPath) {
        List<Store> stores = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(new FileReader(csvPath))) {
            String line;
            reader.readLine(); // Skip header
            while ((line = reader.readLine()) != null) {
                String[] parts = line.split(",");
                stores.add(new Store(
                    Double.parseDouble(parts[0]), // latitude
                    Double.parseDouble(parts[1]), // longitude
                    parts[2], // name
                    parts[3], // address
                    parts[4], // city
                    parts[5], // state
                    parts[6]  // zipCode
                ));
            }
        } catch (IOException e) {
            e.printStackTrace();
        }
        return stores;
    }

    public List<Store> findNearestStores(double latitude, double longitude, int limit) {
        List<Store> nearbyStores = stores.stream()
            .map(store -> {
                store.setDistance(calculateDistance(
                    latitude, longitude,
                    store.getLatitude(), store.getLongitude()
                ));
                return store;
            })
            .filter(store -> store.getDistance() <= 10.0)  // Only include stores within 10 miles
            .sorted(Comparator.comparingDouble(Store::getDistance))
            .limit(limit)
            .collect(Collectors.toList());

        if (nearbyStores.isEmpty()) {
            throw new IllegalStateException("No stores within 10 miles");
        }

        return nearbyStores;
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 3959; // Earth's radius in miles
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
} 