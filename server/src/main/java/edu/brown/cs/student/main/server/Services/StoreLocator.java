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

    public StoreLocator(List<String> csvPaths) {
        this.stores = new ArrayList<>();
        for (String path : csvPaths) {
            this.stores.addAll(loadStoresFromCSV(path));
        }
        System.out.println("Initialized StoreLocator with " + stores.size() + " total stores");
    }

    private List<Store> loadStoresFromCSV(String csvPath) {
        List<Store> stores = new ArrayList<>();
        System.out.println("Loading stores from: " + csvPath);
        try (BufferedReader reader = new BufferedReader(new FileReader(csvPath))) {
            String header = reader.readLine(); // Skip header
            System.out.println("CSV Header: " + header);
            String line;
            int lineCount = 0;
            while ((line = reader.readLine()) != null) {
                try {
                    String[] parts = line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)"); // Split on commas not within quotes
                    String storeName = parts[2].replace("\"", "");
                    String storeAddress = parts[3].replace("\"", "");
                    String storeCity = parts[4].replace("\"", "");
                    String storeState = parts[5].replace("\"", "");
                    String zipCode = String.format("%05d", Integer.parseInt(parts[6].replace("\"", "")));
                    
                    // Create a unique ID based on store properties
                    String id = (storeName + "-" + storeAddress + "-" + storeCity + "-" + storeState)
                        .toLowerCase()
                        .replace(" ", "-")
                        .replace(":", "")
                        .replace(",", "")
                        .replace(".", "");
                    
                    Store store = new Store(
                        id,
                        Double.parseDouble(parts[0]),
                        Double.parseDouble(parts[1]),
                        storeName,
                        storeAddress,
                        storeCity,
                        storeState,
                        zipCode
                    );
                    if (csvPath.contains("whole-foods")) {
                        System.out.println("Created Whole Foods store: " + 
                            "\nName: " + store.getName() +
                            "\nAddress: " + store.getAddress() +
                            "\nCity: " + store.getCity() +
                            "\nState: " + store.getState() +
                            "\nZip: " + store.getZipCode() +
                            "\nLat/Long: " + store.getLatitude() + ", " + store.getLongitude() +
                            "\n-------------------");
                    }
                    stores.add(store);
                    lineCount++;
                } catch (Exception e) {
                    System.err.println("Error parsing line: " + line);
                    System.err.println("Error details: " + e.getMessage());
                }
            }
            System.out.println("Successfully loaded " + lineCount + " stores from " + csvPath);
        } catch (IOException e) {
            System.err.println("Error reading CSV file: " + e.getMessage());
        }
        return stores;
    }

    public List<Store> findNearestStores(double latitude, double longitude, int limitPerType) {
        System.out.println("Starting store search...");
        
        List<Store> storesWithDistances = stores.stream()
            .map(store -> {
                double distance = calculateDistance(
                    latitude, longitude,
                    store.getLatitude(), store.getLongitude()
                );
                store.setDistance(distance);
                return store;
            })
            .filter(store -> store.getDistance() <= 10.0)
            .collect(Collectors.toList());

        System.out.println("Found " + storesWithDistances.size() + " total stores within 10 miles");

        // Separate and sort Whole Foods stores first
        List<Store> wholeFoodsStores = storesWithDistances.stream()
            .filter(store -> {
                System.out.println("Checking store name: " + store.getName());
                boolean isWholeFoods = store.getName().contains("Whole Foods:");
                if (isWholeFoods) {
                    System.out.println("Found Whole Foods store: " + store.getName());
                } else {
                    System.out.println("Not a Whole Foods store: " + store.getName());
                }
                return isWholeFoods;
            })
            .sorted(Comparator.comparingDouble(Store::getDistance))
            .limit(limitPerType)
            .collect(Collectors.toList());

        System.out.println("Found " + wholeFoodsStores.size() + " Whole Foods stores");

        // Then separate and sort Walmart stores
        List<Store> walmartStores = storesWithDistances.stream()
            .filter(store -> {
                boolean isWalmart = store.getName().contains("Walmart:");
                if (isWalmart) {
                    System.out.println("Found Walmart store: " + store.getName());
                }
                return isWalmart;
            })
            .sorted(Comparator.comparingDouble(Store::getDistance))
            .limit(limitPerType)
            .collect(Collectors.toList());

        System.out.println("Found " + walmartStores.size() + " Walmart stores");

        List<Store> combinedStores = new ArrayList<>();
        combinedStores.addAll(wholeFoodsStores);
        combinedStores.addAll(walmartStores);

        return combinedStores;
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 3959; // Earth's radius in miles
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double distance = R * c;
        return distance;
    }
} 