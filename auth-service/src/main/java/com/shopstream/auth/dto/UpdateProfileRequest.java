package com.shopstream.auth.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateProfileRequest {
    private String name;
    private String phone;
    private String defaultAddress;
    private String defaultCity;
    private String defaultState;
    private String defaultPin;
}