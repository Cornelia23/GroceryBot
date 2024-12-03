package edu.brown.cs.student.main.server.Handlers;

import edu.brown.cs.student.main.server.Services.RapidAPIService;
import spark.Request;
import spark.Response;
import spark.Route;
import java.util.HashMap;
import java.util.Map;
import com.squareup.moshi.JsonAdapter;
import com.squareup.moshi.Moshi;

public class PriceProviderHandler implements Route {
    private final RapidAPIService rapidAPIService;
    private final Moshi moshi = new Moshi.Builder().build();

    public PriceProviderHandler(RapidAPIService rapidAPIService) {
        this.rapidAPIService = rapidAPIService;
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
            // For now, let's return a simple price (you can modify this to use RapidAPI)
            Map<String, Double> result = new HashMap<>();
            result.put("price", 4.99); // Replace with actual API call
            return serializeResponse(result);
        } catch (Exception e) {
            response.status(500);
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Error getting price: " + e.getMessage());
            return serializeResponse(errorResponse);
        }
    }

    private String serializeResponse(Map<?, ?> response) {
        JsonAdapter<Map> adapter = moshi.adapter(Map.class);
        return adapter.toJson(response);
    }
} 