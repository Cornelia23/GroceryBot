package edu.brown.cs.student.main.server.Handlers;

import edu.brown.cs.student.main.server.Services.SerpAPIService;
import spark.Request;
import spark.Response;
import com.squareup.moshi.JsonAdapter;
import com.squareup.moshi.Moshi;

import java.util.HashMap;
import java.util.Map;

public class SerpAPIHandler implements PriceProviderHandler {
  private final SerpAPIService serpAPIService;
  private final Moshi moshi = new Moshi.Builder().build();

  public SerpAPIHandler(SerpAPIService serpAPIService) {
    this.serpAPIService = serpAPIService;
  }

  @Override
  public Object handle(Request request, Response response) {
    response.type("application/json");

    String itemName = request.queryParams("item");
    if (itemName == null || itemName.isEmpty()) {
      response.status(400);
      Map<String, String> errorResponse = new HashMap<>();
      errorResponse.put("error", "Item name is required");
      return serializeResponse(errorResponse);
    }

    try {
      String apiResponse = serpAPIService.queryItem(itemName);
      return apiResponse; // Directly return JSON from SerpAPI
    } catch (Exception e) {
      response.status(500);
      Map<String, String> errorResponse = new HashMap<>();
      errorResponse.put("error", "Error querying SerpAPI: " + e.getMessage());
      return serializeResponse(errorResponse);
    }
  }

  private String serializeResponse(Map<?, ?> response) {
    JsonAdapter<Map> adapter = moshi.adapter(Map.class);
    return adapter.toJson(response);
  }
}

