"use client";

import { useEffect } from "react";

export default function LocationDetector() {
  useEffect(() => {
    // Only run once — check if location is already saved
    const alreadyDetected = sessionStorage.getItem("learnly_location_detected");
    if (alreadyDetected) return;

    // Check if user already has location set
    fetch("/api/user/me")
      .then((r) => r.json())
      .then((user) => {
        if (user.country) {
          // Already has location, skip
          sessionStorage.setItem("learnly_location_detected", "1");
          return;
        }

        // Request browser geolocation
        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(
          async (position) => {
            try {
              await fetch("/api/user/location", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                }),
              });
              sessionStorage.setItem("learnly_location_detected", "1");
            } catch {
              // Silently fail — user can set manually in settings
            }
          },
          () => {
            // User denied geolocation — that's fine, they can set it in settings
            sessionStorage.setItem("learnly_location_detected", "1");
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 86400000 }
        );
      })
      .catch(() => {});
  }, []);

  return null;
}
