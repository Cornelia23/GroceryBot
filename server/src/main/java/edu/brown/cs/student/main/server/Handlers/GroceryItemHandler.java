package edu.brown.cs.student.main.server.Handlers;

import edu.brown.cs.student.main.server.Services.RapidAPIService;
import spark.Request;
import spark.Response;
import spark.Route;

public class GroceryItemHandler implements Route {
  private final RapidAPIService rapidAPIService;

  public GroceryItemHandler(RapidAPIService rapidAPIService) {
    this.rapidAPIService = rapidAPIService;
  }

  @Override
  public Object handle(Request request, Response response) {
    String itemName = request.queryParams("item");
    if (itemName == null || itemName.isEmpty()) {
      response.status(400);
      return "Item name is required";
    }

    try {
      String itemData = rapidAPIService.queryItem(itemName);
      return itemData;
    } catch (Exception e) {
      response.status(500);
      return "Error querying item: " + e.getMessage();
    }
  }
}

