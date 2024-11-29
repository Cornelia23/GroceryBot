package edu.brown.cs.student.main.server.Services;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

public class RapidAPIService {
  private final String apiKey;
  private final String apiHost;

  public RapidAPIService(String apiKey, String apiHost) {
    this.apiKey = apiKey;
    this.apiHost = apiHost;
  }

  public String queryItem(String itemName) throws Exception {
    String urlString = "https://" + apiHost + "/amazon?query=" + itemName;

    URL url = new URL(urlString);
    HttpURLConnection conn = (HttpURLConnection) url.openConnection();
    conn.setRequestMethod("GET");
    conn.setRequestProperty("X-RapidAPI-Key", apiKey);
    conn.setRequestProperty("X-RapidAPI-Host", apiHost);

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
