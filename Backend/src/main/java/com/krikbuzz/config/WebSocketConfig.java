package com.krikbuzz.config;
import com.krikbuzz.service.LiveSocketHub;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.*;
@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {
 private final LiveSocketHub hub;
 public WebSocketConfig(LiveSocketHub h){hub=h;}
 @Override public void registerWebSocketHandlers(WebSocketHandlerRegistry r){r.addHandler(hub,"/ws").setAllowedOriginPatterns("*");}
}