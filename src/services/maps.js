const GOOGLE_MAPS_API_KEY = 'AIzaSyCj31yOYezP6JjFU9NHPW1toRCQuICTKZs';

let googleMapsPromise = null;

export const loadGoogleMaps = () => {
    if (window.google && window.google.maps) {
        return Promise.resolve(window.google);
    }

    if (googleMapsPromise) {
        return googleMapsPromise;
    }

    googleMapsPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places,marker,geometry`;
        script.async = true;
        script.defer = true;

        script.onload = () => {
            if (window.google && window.google.maps) {
                resolve(window.google);
            } else {
                reject(new Error("Google Maps script loaded but window.google is undefined"));
            }
        };

        script.onerror = (error) => {
            console.error("Google Maps script load error:", error);
            reject(new Error("Failed to load Google Maps script"));
        };

        document.head.appendChild(script);
    });

    return googleMapsPromise;
};
