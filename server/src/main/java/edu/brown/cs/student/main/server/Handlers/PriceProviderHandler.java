package edu.brown.cs.student.main.server.Handlers;

import spark.Request;
import spark.Response;
import spark.Route;

public interface PriceProviderHandler extends Route {
    @Override
    Object handle(Request request, Response response);
}