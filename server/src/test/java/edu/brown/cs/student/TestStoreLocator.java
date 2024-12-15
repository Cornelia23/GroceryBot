package edu.brown.cs.student;

import edu.brown.cs.student.main.server.Models.Store;
import edu.brown.cs.student.main.server.Services.StoreLocator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.io.FileWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

public class TestStoreLocator {
  private Path tempWalmartFile;
  private Path tempWholeFoodsFile;
  private StoreLocator storeLocator;

  @BeforeEach
  public void setUp() throws IOException {
    // Create temporary CSV files
    tempWalmartFile = Files.createTempFile("test-walmart", ".csv");
    tempWholeFoodsFile = Files.createTempFile("test-whole-foods", ".csv");

    // Write test data
    try (FileWriter writer = new FileWriter(tempWalmartFile.toFile())) {
      writer.write("Latitude,Longitude,name,Street Address,City,State,ZIP Code,Phone Number\n");
      writer.write("41.8240,-71.4128,Walmart: Providence,123 Main St,Providence,RI,02903,(401) 555-0123\n");
      writer.write("42.8240,-71.4128,Walmart: Boston,456 Mass Ave,Boston,MA,02115,(617) 555-0123\n");
    }
    try (FileWriter writer = new FileWriter(tempWholeFoodsFile.toFile())) {
      writer.write("Latitude,Longitude,name,Street Address,City,State,ZIP Code,Phone Number\n");
      writer.write("41.8259,-71.4019,Whole Foods: Providence,601 North Main St,Providence,RI,02904,(401) 555-0456\n");
      writer.write("42.8259,-71.4019,Whole Foods: Cambridge,200 Alewife Brook Pkwy,Cambridge,MA,02138,(617) 555-0456\n");
    }

    storeLocator = new StoreLocator(Arrays.asList(
        tempWalmartFile.toString(),
        tempWholeFoodsFile.toString()
    ));
  }

  @Test
  public void testDistanceFilter() {
    List<Store> stores = storeLocator.findNearestStores(41.8240, -71.4128, 3);
    assertTrue(stores.stream().allMatch(store -> store.getDistance() <= 10.0));
  }

  @Test
  public void testStoreLimit() {
    List<Store> stores = storeLocator.findNearestStores(41.8240, -71.4128, 1);
    long walmartCount = stores.stream()
        .filter(store -> store.getName().contains("Walmart:"))
        .count();
    long wholeFoodsCount = stores.stream()
        .filter(store -> store.getName().contains("Whole Foods:"))
        .count();
    assertEquals(1, walmartCount);
    assertEquals(1, wholeFoodsCount);
  }

  @Test
  public void testNoNearbyStores() {
    // Test coordinates far from any test stores (e.g., Los Angeles)
    List<Store> stores = storeLocator.findNearestStores(34.0522, -118.2437, 3);
    assertTrue(stores.isEmpty());
  }

  @Test
  public void testDistanceCalculation() {
    List<Store> stores = storeLocator.findNearestStores(41.8240, -71.4128, 3);
    stores.stream()
        .filter(store -> store.getName().equals("Walmart: Providence"))
        .findFirst()
        .ifPresent(store -> assertEquals(0.0, store.getDistance(), 0.1));
  }
}