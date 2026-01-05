package com.cosmos.backend.controller;

import com.cosmos.backend.domain.WeatherResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.ResponseEntity;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {

    private final String WEATHER_API_KEY = "4179acc5ce394f3eb8175037252604";
    private final String WEATHER_API_URL = "http://api.weatherapi.com/v1/current.json";
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public WeatherController() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    @GetMapping
    public ResponseEntity<WeatherResponse> getWeather(
            @RequestParam(name = "lat") double lat,
            @RequestParam(name = "lon") double lon) {

        String url = WEATHER_API_URL + "?key=" + WEATHER_API_KEY + "&q=" + lat + "," + lon;

        String result = restTemplate.getForObject(url, String.class);

        try {
            JsonNode root = objectMapper.readTree(result);

            WeatherResponse response = new WeatherResponse(
                    root.path("location").path("name").asText(),
                    root.path("location").path("country").asText(),
                    root.path("location").path("localtime").asText(),
                    root.path("current").path("temp_c").asDouble(),
                    root.path("current").path("condition").path("text").asText(),
                    root.path("current").path("condition").path("icon").asText(),
                    root.path("current").path("wind_degree").asDouble(),
                    root.path("current").path("gust_mph").asDouble()
            );

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}