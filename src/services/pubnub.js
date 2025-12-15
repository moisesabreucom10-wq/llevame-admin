// PubNub Service para el panel admin
// Recibe ubicaciones en tiempo real (~50-100ms)

import PubNub from 'pubnub';

// Configuración de PubNub
const PUBNUB_SUBSCRIBE_KEY = 'sub-c-b69d8600-06ee-4671-a8f4-aa2ae598ec9a';
const DRIVERS_CHANNEL = 'drivers-location';

class PubNubAdminService {
    constructor() {
        this.pubnub = null;
        this.drivers = new Map(); // Cache de conductores
        this.onUpdate = null;
    }

    init(adminId = 'admin-panel') {
        if (this.pubnub) return;

        this.pubnub = new PubNub({
            subscribeKey: PUBNUB_SUBSCRIBE_KEY,
            userId: adminId
        });

        console.log('[PubNub Admin] ✅ Inicializado');
    }

    // Suscribirse a actualizaciones
    subscribe(onDriversUpdate) {
        if (!this.pubnub) {
            this.init();
        }

        this.onUpdate = onDriversUpdate;

        this.pubnub.addListener({
            message: (event) => {
                this.handleMessage(event.message);
            },
            status: (event) => {
                if (event.category === 'PNConnectedCategory') {
                    console.log('[PubNub Admin] ✅ Conectado al canal');
                }
            }
        });

        this.pubnub.subscribe({
            channels: [DRIVERS_CHANNEL]
        });

        console.log('[PubNub Admin] 📡 Escuchando ubicaciones...');
    }

    handleMessage(message) {
        if (message.type === 'location_update') {
            // Actualizar conductor en cache
            this.drivers.set(message.driverId, {
                id: message.driverId,
                name: message.name,
                status: message.status,
                location: message.location,
                vehicleInfo: message.vehicleInfo,
                phoneNumber: message.phoneNumber,
                rating: message.rating,
                photoURL: message.photoURL,
                lastUpdate: message.timestamp
            });

            console.log('[PubNub Admin] 📍', message.name,
                message.location?.lat?.toFixed(5),
                message.location?.lng?.toFixed(5));

        } else if (message.type === 'driver_offline') {
            // Marcar conductor como offline
            const driver = this.drivers.get(message.driverId);
            if (driver) {
                driver.status = 'offline';
                this.drivers.set(message.driverId, driver);
            }
            console.log('[PubNub Admin] 🔴 Conductor offline:', message.driverId);
        }

        // Notificar cambios
        if (this.onUpdate) {
            const onlineDrivers = Array.from(this.drivers.values())
                .filter(d => d.status === 'online' || d.status === 'in_trip');
            this.onUpdate(onlineDrivers);
        }
    }

    unsubscribe() {
        if (this.pubnub) {
            this.pubnub.unsubscribe({
                channels: [DRIVERS_CHANNEL]
            });
            console.log('[PubNub Admin] 👋 Desuscrito');
        }
    }

    // Obtener conductores actuales del cache
    getDrivers() {
        return Array.from(this.drivers.values())
            .filter(d => d.status === 'online' || d.status === 'in_trip');
    }
}

export const pubnubAdminService = new PubNubAdminService();
export default pubnubAdminService;
