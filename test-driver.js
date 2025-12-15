// Script temporal para agregar un conductor de prueba en Firestore
// Ejecutar en la consola del navegador en localhost:5173

const testDriver = {
    driverId: 'test-driver-001',
    name: 'Conductor de Prueba',
    location: {
        latitude: 10.4806,
        longitude: -66.9036
    },
    status: 'online',
    vehicleInfo: {
        model: 'Toyota Corolla',
        color: 'Blanco',
        plate: 'ABC-123'
    },
    phoneNumber: '+58-412-1234567',
    rating: 4.8,
    photoURL: null,
    updatedAt: new Date()
};

// Para agregar este conductor de prueba, ejecuta esto en la consola del navegador:
// NOTA: Necesitas tener Firebase importado. Si estás en la página admin, ya lo tienes disponible.

/*
import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

await setDoc(doc(db, 'online_drivers', 'test-driver-001'), testDriver);
console.log('✅ Conductor de prueba agregado');
*/

export default testDriver;
