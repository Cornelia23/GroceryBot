package edu.brown.cs.student;

import edu.brown.cs.student.main.server.Handlers.StoreLocatorHandler;
import edu.brown.cs.student.main.server.Models.Store;
import edu.brown.cs.student.main.server.Services.StoreLocator;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.io.FileWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import static org.junit.jupiter.api.Assertions.*;

public class TestStoreLocatorHandler {
  private StoreLocatorHandler handler;
  private Path tempWalmartFile;
  private Path tempWholeFoodsFile;

  @BeforeEach
  public void setUp() throws IOException {
    // Create temporary CSV files
    tempWalmartFile = Files.createTempFile("test-walmart", ".csv");
    tempWholeFoodsFile = Files.createTempFile("test-whole-foods", ".csv");

    // Write test data
    try (FileWriter writer = new FileWriter(tempWalmartFile.toFile())) {
      writer.write("Latitude,Longitude,name,Street Address,City,State,ZIP Code,Phone Number\n");
      writer.write("41.8240,-71.4128,Walmart: Providence,123 Main St,Providence,RI,02903,(401) 555-0123\n");
    }
    try (FileWriter writer = new FileWriter(tempWholeFoodsFile.toFile())) {
      writer.write("Latitude,Longitude,name,Street Address,City,State,ZIP Code,Phone Number\n");
      writer.write("41.8259,-71.4019,Whole Foods: Providence,601 North Main St,Providence,RI,02904,(401) 555-0456\n");
    }

    StoreLocator storeLocator = new StoreLocator(Arrays.asList(
        tempWalmartFile.toString(),
        tempWholeFoodsFile.toString()
    ));
    handler = new StoreLocatorHandler(storeLocator);
  }

  @Test
  public void testValidRequest() {
    // Create a simple request implementation
    TestRequest request = new TestRequest();
    request.addQueryParam("latitude", "41.8240");
    request.addQueryParam("longitude", "-71.4128");

    TestResponse response = new TestResponse();

    Object result = handler.handle(request, response);

    assertTrue(result.toString().contains("Walmart: Providence"));
    assertEquals("application/json", response.getType());
  }

  @Test
  public void testInvalidCoordinates() {
    TestRequest request = new TestRequest();
    request.addQueryParam("latitude", "invalid");
    request.addQueryParam("longitude", "-71.4128");

    TestResponse response = new TestResponse();

    Object result = handler.handle(request, response);

    assertEquals(400, response.getStatus());
    assertTrue(result.toString().contains("error"));
  }

  @Test
  public void testMissingLatitude() {
    TestRequest request = new TestRequest();
    request.addQueryParam("longitude", "-71.4128");

    TestResponse response = new TestResponse();
    Object result = handler.handle(request, response);

    assertEquals(400, response.getStatus());
    assertTrue(result.toString().contains("error"));
  }

  @Test
  public void testMissingLongitude() {
    TestRequest request = new TestRequest();
    request.addQueryParam("latitude", "41.8240");

    TestResponse response = new TestResponse();
    Object result = handler.handle(request, response);

    assertEquals(400, response.getStatus());
    assertTrue(result.toString().contains("error"));
  }

  @Test
  public void testOutOfRangeCoordinates() {
    TestRequest request = new TestRequest();
    request.addQueryParam("latitude", "34.0522");  // Los Angeles
    request.addQueryParam("longitude", "-118.2437");

    TestResponse response = new TestResponse();
    Object result = handler.handle(request, response);

    assertEquals("application/json", response.getType());
    assertTrue(result.toString().contains("[]"));  // Should return empty array
  }

  @Test
  public void testResponseFormat() {
    TestRequest request = new TestRequest();
    request.addQueryParam("latitude", "41.8240");
    request.addQueryParam("longitude", "-71.4128");

    TestResponse response = new TestResponse();
    Object result = handler.handle(request, response);

    String jsonResult = result.toString();
    assertTrue(jsonResult.contains("\"id\""));
    assertTrue(jsonResult.contains("\"name\""));
    assertTrue(jsonResult.contains("\"address\""));
    assertTrue(jsonResult.contains("\"distance\""));
  }
}

// Simple Request implementation for testing
class TestRequest extends spark.Request {
  private final Map<String, String> queryParams = new HashMap<>();

  public void addQueryParam(String key, String value) {
    queryParams.put(key, value);
  }

  @Override
  public String queryParams(String param) {
    return queryParams.get(param);
  }
}

// Simple Response implementation for testing
class TestResponse extends spark.Response {
  private String type;
  private int status = 200;

  @Override
  public void type(String contentType) {
    this.type = contentType;
  }

  @Override
  public void status(int statusCode) {
    this.status = statusCode;
  }

  public String getType() {
    return type;
  }

  public int getStatus() {
    return status;
  }
}