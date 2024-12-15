package edu.brown.cs.student.main.server;

import static spark.Spark.after;

import edu.brown.cs.student.main.server.Handlers.GroceryItemHandler;
import edu.brown.cs.student.main.server.Handlers.MockedPriceProvider;
import edu.brown.cs.student.main.server.Handlers.SerpAPIHandler;
import edu.brown.cs.student.main.server.Handlers.StoreLocatorHandler;
import edu.brown.cs.student.main.server.Services.RapidAPIService;
import edu.brown.cs.student.main.server.Services.SerpAPIService;
import edu.brown.cs.student.main.server.Services.StoreLocator;
import spark.Spark;

import java.io.File;
import java.net.URISyntaxException;
import java.net.URL;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/** Main server class to handle network/api logic */
public class Server {

  static final int port = 3233;

  private final RapidAPIService rapidAPIService;
  private final SerpAPIService serpAPIService;
  private final StoreLocator storeLocator;

  /**
   * Main constructor for the class
   */
  public Server() {
    // Initialize RapidAPI service
    String rapidAPIKey = "0dfff6f405mshd642af18e768f92p1f325cjsnbbde3c0ea060";
    String rapidAPIHost = "grocery-api2.p.rapidapi.com";
    String serpAPIKey = "d04a5d942d154b8d636fef62dfbb2af7b48aee4e6e445f864883ea203ade985d";
    this.rapidAPIService = new RapidAPIService(rapidAPIKey, rapidAPIHost);
    this.serpAPIService = new SerpAPIService(serpAPIKey);

    // Set up SparkJava server
    Spark.port(port);

    after(
        (request, response) -> {
          response.header("Access-Control-Allow-Origin", "*");
          response.header("Access-Control-Allow-Methods", "*");
        });

    // Define routes for the grocery functionality
    Spark.get("/grocery", new GroceryItemHandler(rapidAPIService));
    Spark.get("/price", new MockedPriceProvider(rapidAPIService));
    Spark.get("/serpapi", new SerpAPIHandler(serpAPIService));

    try {
        List<String> storeFiles = Arrays.asList(
            "walmart-locations.csv",
            "whole-foods-locations.csv"
        );
        storeLocator = new StoreLocator(storeFiles.stream()
            .map(this::getResourcePath)
            .collect(Collectors.toList()));
    } catch (Exception e) {
        System.err.println("Failed to load store locations: " + e.getMessage());
        System.err.println("Current working directory: " + System.getProperty("user.dir"));
        throw e;
    }
    Spark.get("/stores/nearest", new StoreLocatorHandler(storeLocator));

    Spark.awaitInitialization();
  }

  /**
   * Run when ./run is called
   *
   * @param args - should be empty/disregarded
   */
  public static void main(String[] args) {
    Server serv = new Server();
    System.out.println("http://localhost:" + port);
    System.out.println("Server started; exiting main...");
  }

  private String getResourcePath(String resourceName) {
    System.out.println("Looking for resource: " + resourceName);
    URL resourceUrl = getClass().getClassLoader().getResource(resourceName);
    if (resourceUrl == null) {
        throw new RuntimeException("Resource not found: " + resourceName);
    }
    String path = resourceUrl.getPath();
    System.out.println("Found resource at: " + path);
    return path;
  }

}
