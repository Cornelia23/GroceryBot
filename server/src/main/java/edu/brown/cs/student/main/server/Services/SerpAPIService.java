package edu.brown.cs.student.main.server.Services;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

public class SerpAPIService {
  private final String apiKey;

  public SerpAPIService(String apiKey) {
    this.apiKey = apiKey;
  }

  public String queryItem(String itemName) throws Exception {
    String urlString = "https://serpapi.com/search.json?engine=google_shopping&q=" + 
    itemName + "&location=United+States&google_domain=google.com&gl=us&hl=en&api_key=" + apiKey;
    URL url = new URL(urlString);
    HttpURLConnection conn = (HttpURLConnection) url.openConnection();
    conn.setRequestMethod("GET");

    int responseCode = conn.getResponseCode();
    if (responseCode != HttpURLConnection.HTTP_OK) {
      throw new Exception("Failed to fetch data: HTTP code " + responseCode);
    }

    try (BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()))) {
      StringBuilder response = new StringBuilder();
      String line;
      while ((line = reader.readLine()) != null) {
        response.append(line);
      }
      return response.toString();
    }
  }
}

