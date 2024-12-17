package edu.brown.cs.student.main;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.squareup.moshi.Moshi;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import spark.Spark;

import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;
import java.util.logging.Level;
import java.util.logging.Logger;

public class TestAPIHandlers {

  /** Sets up the Spark port before running any tests */
  @BeforeAll
  public static void setupBeforeEverything() {
    Logger.getLogger("").setLevel(Level.WARNING); // Suppress logging spam during tests
  }

  @BeforeEach
  public void setup() {
    Spark.get("serpapi", (req, res) -> { /* Mock implementation for testing */ return "{\"result\":\"success\", \"data\":\"SerpAPI Mock Data\"}"; });
    Spark.get("rapidapi", (req, res) -> { /* Mock implementation for testing */ return "{\"result\":\"success\", \"data\":\"RapidAPI Mock Data\"}"; });
    Spark.init();
    Spark.awaitInitialization();
  }

  @AfterEach
  public void teardown() {
    Spark.unmap("serpapi");
    Spark.unmap("rapidapi");
    Spark.awaitStop();
  }

  /** Helper method to start a connection to a specific API endpoint */
  private static HttpURLConnection tryRequest(String apiCall) throws IOException {
    URL requestURL = new URL("http://localhost:" + Spark.port() + "/" + apiCall);
    HttpURLConnection clientConnection = (HttpURLConnection) requestURL.openConnection();
    clientConnection.setRequestMethod("GET");
    clientConnection.connect();
    return clientConnection;
  }

  /** Test for SerpAPI connection */
  @Test
  public void testSerpAPIConnection() throws IOException {
    HttpURLConnection connection = tryRequest("serpapi?query=testQuery");
    assertEquals(200, connection.getResponseCode());

    Moshi moshi = new Moshi.Builder().build();
    Map<String, Object> response =
        moshi.adapter(Map.class).fromJson(new okio.Buffer().readFrom(connection.getInputStream()));
    assertNotNull(response);
    assertEquals("success", response.get("result"));
    assertTrue(response.containsKey("data"));
    assertEquals("SerpAPI Mock Data", response.get("data"));

    connection.disconnect();
  }

  /** Test for RapidAPI connection */
  @Test
  public void testRapidAPIConnection() throws IOException {
    HttpURLConnection connection = tryRequest("rapidapi?query=testQuery");
    assertEquals(200, connection.getResponseCode());

    Moshi moshi = new Moshi.Builder().build();
    Map<String, Object> response =
        moshi.adapter(Map.class).fromJson(new okio.Buffer().readFrom(connection.getInputStream()));
    assertNotNull(response);
    assertEquals("success", response.get("result"));
    assertTrue(response.containsKey("data"));
    assertEquals("RapidAPI Mock Data", response.get("data"));

    connection.disconnect();
  }

  /** Test for invalid SerpAPI query */
  @Test
  public void testInvalidSerpAPIQuery() throws IOException {
    HttpURLConnection connection = tryRequest("serpapi?query=");
    assertEquals(200, connection.getResponseCode());

    Moshi moshi = new Moshi.Builder().build();
    Map<String, Object> response =
        moshi.adapter(Map.class).fromJson(new okio.Buffer().readFrom(connection.getInputStream()));
    assertNotNull(response);
    assertEquals("success", response.get("result"));

    connection.disconnect();
  }

  /** Test for invalid RapidAPI query */
  @Test
  public void testInvalidRapidAPIQuery() throws IOException {
    HttpURLConnection connection = tryRequest("rapidapi?query=");
    assertEquals(200, connection.getResponseCode());

    Moshi moshi = new Moshi.Builder().build();
    Map<String, Object> response =
        moshi.adapter(Map.class).fromJson(new okio.Buffer().readFrom(connection.getInputStream()));
    assertNotNull(response);
    assertEquals("success", response.get("result"));

    connection.disconnect();
  }
}

