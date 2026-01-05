package com.cosmos.backend.domain;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class WeatherResponse {
    private String locationName;
    private String country;
    private String localtime;
    private double tempC;
    private String conditionText;
    private String conditionIcon;
    private double windDirection;
    private double gustSpeed;
}
