package com.example.savify_backend.service;

import com.example.savify_backend.entities.BloodRequest;
import com.example.savify_backend.entities.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Sends blood-request alert emails to matched donors asynchronously.
 */
@Service
public class EmailService {

    private final JavaMailSender javaMailSender;

    /**
     * The "from" address injected from application.yaml -> app.mail.from,
     */
    @Value("${app.mail.from}")
    private String fromAddress;

    public EmailService(JavaMailSender javaMailSender) {
        this.javaMailSender = javaMailSender;
    }

    /**
     * Sends one alert email to every matched donor.
     *
     * The method is @Async — it runs on a background thread so the blood-request
     * HTTP response is returned to the hospital dashboard immediately.
     *
     * @param donors  list of donors matched by the PostGIS proximity search
     * @param request the newly created BloodRequest entity
     */
    @Async
    public void sendAlertEmails(List<User> donors, BloodRequest request) {
        for (User donor : donors) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(fromAddress);
                message.setTo(donor.getEmail());
                message.setSubject(buildSubject(request));
                message.setText(buildBody(donor, request));

                javaMailSender.send(message);

                System.out.println("[EmailService] Alert email sent to: " + donor.getEmail());
            } catch (Exception e) {
                // Log and continue — one failed email must not block the rest
                System.err.println("[EmailService] Failed to send email to " + donor.getEmail()
                        + " — " + e.getMessage());
            }
        }
    }

    private String buildSubject(BloodRequest request) {
        return String.format("[URGENT] %s Blood Needed — %s",
                request.getBloodType().name().replace("_", " "),
                request.getHospital().getName());
    }

    private String buildBody(User donor, BloodRequest request) {
        return String.format(
                """
                        Hello %s,

                        A new blood request matching your blood type has been posted near you.

                        ── Request Details ──────────────────────────────
                        Hospital : %s
                        Blood Type: %s
                        Units Needed: %d
                        Urgency  : %s
                        Address  : %s
                        ─────────────────────────────────────────────────

                        If you are available, please head to the hospital as soon as possible.
                        You can toggle your availability status on the Savify donor dashboard.

                        Thank you for saving lives,
                        The Savify Team
                        """,
                donor.getName(),
                request.getHospital().getName(),
                request.getBloodType().name().replace("_", " "),
                request.getUnitsRequired(),
                request.getUrgency().name(),
                request.getAddress());
    }

}
