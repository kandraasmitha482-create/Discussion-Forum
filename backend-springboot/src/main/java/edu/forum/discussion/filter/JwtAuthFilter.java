package edu.forum.discussion.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Map;

public class JwtAuthFilter extends OncePerRequestFilter {

    private final String jwtSecret;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public JwtAuthFilter(String jwtSecret) {
        this.jwtSecret = jwtSecret;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            try {
                String[] parts = token.split("\\.");
                if (parts.length == 3) {
                    String expectedSig = hmacSha256(parts[0] + "." + parts[1]);
                    if (expectedSig.equals(parts[2])) {
                        String payloadJson = new String(
                                Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
                        @SuppressWarnings("unchecked")
                        Map<String, Object> claims = objectMapper.readValue(payloadJson, Map.class);
                        long exp = ((Number) claims.get("exp")).longValue();
                        if (exp > System.currentTimeMillis() / 1000) {
                            String role = (String) claims.get("role");
                            String username = (String) claims.get("username");
                            var auth = new UsernamePasswordAuthenticationToken(
                                    username, null,
                                    List.of(new SimpleGrantedAuthority("ROLE_" + role)));
                            SecurityContextHolder.getContext().setAuthentication(auth);
                        }
                    }
                }
            } catch (Exception ignored) {
                // Invalid token — leave unauthenticated; Spring Security will reject if needed
            }
        }
        filterChain.doFilter(request, response);
    }

    private String hmacSha256(String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("JWT verification failed", ex);
        }
    }
}
