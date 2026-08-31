/**
 * Drishti Emergency SOS
 * Gets GPS and tries to send it to the backend.
 * If the backend is unavailable, it stays in demo mode.
 */

const DrishtiSOS = (() => {
  const BACKEND_URL = "http://localhost:3000/api/sos";

  function getLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        position => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        error => reject(error),
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  }

  async function triggerSOS(trustedContacts = []) {
    let location;

    try {
      location = await getLocation();
    } catch (error) {
      return {
        ok: false,
        message: "Could not get your location. Please allow location permission."
      };
    }

    const payload = {
      location,
      contacts: trustedContacts,
      timestamp: Date.now()
    };

    try {
      const response = await fetch(BACKEND_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("SOS backend error");
      }

      return {
        ok: true,
        message: "SOS sent. Your trusted contacts were alerted with your location."
      };
    } catch (error) {
      console.warn("SOS backend unavailable. Demo mode:", error);

      return {
        ok: true,
        message:
          `SOS triggered in demo mode. Location ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}.`
      };
    }
  }

  return { triggerSOS };
})();
