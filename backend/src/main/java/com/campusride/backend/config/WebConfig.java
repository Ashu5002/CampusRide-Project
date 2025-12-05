package com.campusride.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    /**
     * Serve application static files under the /static/** path only.
     * DO NOT use "/**" because that will shadow controller mappings like /api/**.
     *
     * Option: remove this method entirely to use Spring Boot's default static handling.
     */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/static/**")
                .addResourceLocations("classpath:/static/", "classpath:/public/")
                .setCachePeriod(3600);
    }
    
    // NOTE: CORS configuration is correctly handled in SecurityConfig.java, 
    // so no separate CORS mapping is needed here unless you remove it from SecurityConfig.
}