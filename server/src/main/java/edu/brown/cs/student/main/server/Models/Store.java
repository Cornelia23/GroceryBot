package edu.brown.cs.student.main.server.Models;

public class Store {
    private final String id;
    private final double latitude;
    private final double longitude;
    private final String name;
    private final String address;
    private final String city;
    private final String state;
    private final String zipCode;
    private double distance;

    public Store(String id, double latitude, double longitude, String name, String address, 
                String city, String state, String zipCode) {
        this.id = id;
        this.latitude = latitude;
        this.longitude = longitude;
        this.name = name;
        this.address = address;
        this.city = city;
        this.state = state;
        this.zipCode = zipCode;
    }

    public String getId() { return id; }
    public double getLatitude() { return latitude; }
    public double getLongitude() { return longitude; }
    public String getName() { return name; }
    public String getAddress() { return address; }
    public String getCity() { return city; }
    public String getState() { return state; }
    public String getZipCode() { return zipCode; }
    public double getDistance() { return distance; }
    public void setDistance(double distance) { this.distance = distance; }
} 