package edu.brown.cs.student.main.server.Handlers;

import com.squareup.moshi.JsonAdapter;
import com.squareup.moshi.Moshi;
import com.squareup.moshi.Types;
import edu.brown.cs.student.main.server.Models.Store;
import edu.brown.cs.student.main.server.Services.StoreLocator;
import spark.Request;
import spark.Response;
import spark.Route;
import java.util.List;

public class StoreLocatorHandler implements Route {
    private final StoreLocator storeLocator;
    private final Moshi moshi;

    public StoreLocatorHandler(StoreLocator storeLocator) {
        this.storeLocator = storeLocator;
        this.moshi = new Moshi.Builder().build();
    }

    @Override
    public Object handle(Request request, Response response) {
        response.type("application/json");

        try {
            double latitude = Double.parseDouble(request.queryParams("latitude"));
            double longitude = Double.parseDouble(request.queryParams("longitude"));
            List<Store> nearestStores = storeLocator.findNearestStores(latitude, longitude, 5);
            
            JsonAdapter<List<Store>> adapter = moshi.adapter(Types.newParameterizedType(List.class, Store.class));
            return adapter.toJson(nearestStores);
        } catch (NumberFormatException e) {
            response.status(400);
            return "{\"error\": \"Invalid coordinates provided\"}";
        } catch (Exception e) {
            response.status(500);
            return "{\"error\": \"" + e.getMessage() + "\"}";
        }
    }
} 