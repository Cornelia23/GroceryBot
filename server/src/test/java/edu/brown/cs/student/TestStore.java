package edu.brown.cs.student;

import edu.brown.cs.student.main.server.Models.Store;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public class TestStore {
  @Test
  public void testStoreCreation() {
    Store store = new Store(
        "walmart-main-st-providence-ri",
        41.8240,
        -71.4128,
        "Walmart: Providence",
        "123 Main St",
        "Providence",
        "RI",
        "02903"
    );

    assertEquals("walmart-main-st-providence-ri", store.getId());
    assertEquals(41.8240, store.getLatitude());
    assertEquals(-71.4128, store.getLongitude());
    assertEquals("Walmart: Providence", store.getName());
    assertEquals("123 Main St", store.getAddress());
    assertEquals("Providence", store.getCity());
    assertEquals("RI", store.getState());
    assertEquals("02903", store.getZipCode());
  }

  @Test
  public void testDistanceSetterGetter() {
    Store store = new Store(
        "test-store",
        0.0,
        0.0,
        "Test Store",
        "Test Address",
        "Test City",
        "TS",
        "12345"
    );

    store.setDistance(5.5);
    assertEquals(5.5, store.getDistance());
  }

  @Test
  public void testZipCodeLeadingZeros() {
    Store store = new Store(
        "test-store",
        0.0,
        0.0,
        "Test Store",
        "Test Address",
        "Test City",
        "MA",
        "02115"
    );
    assertEquals("02115", store.getZipCode());
  }

  @Test
  public void testNegativeCoordinates() {
    Store store = new Store(
        "test-store",
        -41.8240,
        -71.4128,
        "Test Store",
        "Test Address",
        "Test City",
        "RI",
        "02903"
    );
    assertEquals(-41.8240, store.getLatitude());
    assertEquals(-71.4128, store.getLongitude());
  }

  @Test
  public void testDistanceInitialization() {
    Store store = new Store(
        "test-store",
        0.0,
        0.0,
        "Test Store",
        "Test Address",
        "Test City",
        "TS",
        "12345"
    );
    assertEquals(0.0, store.getDistance());
  }
}