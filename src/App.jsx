import React, { useState, useEffect, useRef } from 'react';
import { collection, getDocs, doc, getDoc, setDoc, updateDoc, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, createUserWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from './firebase';
import {
  LayoutDashboard,
  Users,
  Car,
  LogOut,
  Search,
  Map,
  Star,
  Mail,
  Lock,
  ArrowRight,
  Shield,
  BarChart2,
  PieChart,
  Activity,
  Globe,
  Navigation,
  MessageSquare,
  Clock,
  MapPin,
  CreditCard
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { loadGoogleMaps } from './services/maps'; // Import Maps Service
import { UserCheck } from 'lucide-react';
import VerificationsPanel from './components/VerificationsPanel';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Intentar Login
      let userCredential;
      try {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } catch (authErr) {
        // En versiones recientes, Firebase unificó 'user-not-found' y 'wrong-password' en 'invalid-credential' por seguridad.
        if ((authErr.code === 'auth/invalid-credential' || authErr.code === 'auth/user-not-found') && (email === 'admin@llevame.com' || email === 'jefe@llevame.com' || email === 'gerente@llevame.com')) {
          try {
            userCredential = await createUserWithEmailAndPassword(auth, email, password);
          } catch (createErr) {
            if (createErr.code === 'auth/email-already-in-use') {
              throw new Error("Contraseña incorrecta. (El usuario ya existe, debes colocar su clave original). Prueba con otro correo maestro como ceo@llevame.com");
            }
            throw createErr;
          }
        } else {
          throw authErr;
        }
      }

      const user = userCredential.user;

      // 2. Verificar Rol en Firestore
      const userRef = doc(db, 'llevame_users', user.uid);
      const userSnap = await getDoc(userRef);

      let role = 'user';
      const masterEmails = ['admin@llevame.com', 'sebasmijahh@gmail.com', 'cliente1@gmail.com', 'jefe@llevame.com', 'gerente@llevame.com', 'ceo@llevame.com'];

      if (userSnap.exists()) {
        role = userSnap.data().role || 'user';
      } else {
        // Crear perfil si no existe
        const isMaster = masterEmails.includes(email);
        role = isMaster ? 'admin' : 'user';

        await setDoc(userRef, {
          email: user.email,
          role: role,
          createdAt: new Date().toISOString()
        });
      }

      // 3. Auto-Promoción (Master Key Fix)
      if (masterEmails.includes(email) && role !== 'admin') {
        await updateDoc(userRef, { role: 'admin' });
        role = 'admin';
      }

      // 4. Decisión de Acceso
      if (role !== 'admin') {
        await signOut(auth);
        throw new Error("ACCESO DENEGADO: No tienes permisos de Administrador.");
      }

      // Login Exitoso
    } catch (err) {
      console.error(err);
      let msg = "Error de autenticación";
      if (err.code === 'auth/invalid-credential') msg = "Contraseña incorrecta";
      if (err.code === 'auth/user-not-found') msg = "Usuario no encontrado";
      if (err.message.includes("ACCESO DENEGADO")) msg = err.message;
      setError(msg);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden font-sans">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1473652610582-8411b7dfdddf?q=80&w=2000&auto=format&fit=crop"
          alt="Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/90 via-purple-900/85 to-black/80 mix-blend-multiply" />
      </div>

      {/* Animated Particles/Blobs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
      </div>

      <div className="w-full max-w-md relative z-10 perspective-1000">
        <div className="text-center mb-10 transform transition-transform hover:scale-105 duration-500">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl mb-6 border border-white/20 ring-4 ring-white/5">
            <Car size={48} className="text-white drop-shadow-md" />
          </div>
          <h1 className="text-5xl font-black text-white mb-2 tracking-tighter drop-shadow-lg">
            LLEVAME
            <span className="block text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-400 mt-1 tracking-widest">
              ADMIN CONSOLE
            </span>
          </h1>
        </div>

        <div className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-8 border border-white/10 relative overflow-hidden group">
          {/* Glass Reflection */}
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

          {error && (
            <div className="mb-6 p-4 bg-red-500/20 text-red-100 text-sm rounded-xl border border-red-500/30 flex items-center gap-3 font-bold backdrop-blur-sm animate-bounce-short">
              <div className="w-2 h-2 bg-red-400 rounded-full shadow-[0_0_10px_rgba(248,113,113,0.8)]"></div>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            <div className="group/input">
              <label className="text-xs font-bold text-indigo-200 ml-4 mb-1.5 block uppercase tracking-wider group-focus-within/input:text-white transition-colors">Usuario</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-300 group-focus-within/input:text-white transition-colors" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-black/20 border border-white/10 rounded-2xl focus:outline-none focus:border-indigo-400/50 focus:bg-black/40 focus:ring-4 focus:ring-indigo-500/10 transition-all text-white placeholder-white/30 font-medium backdrop-blur-sm"
                  placeholder="admin@llevame.com"
                />
              </div>
            </div>

            <div className="group/input">
              <label className="text-xs font-bold text-indigo-200 ml-4 mb-1.5 block uppercase tracking-wider group-focus-within/input:text-white transition-colors">Contraseña</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-300 group-focus-within/input:text-white transition-colors" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-black/20 border border-white/10 rounded-2xl focus:outline-none focus:border-indigo-400/50 focus:bg-black/40 focus:ring-4 focus:ring-indigo-500/10 transition-all text-white placeholder-white/30 font-medium backdrop-blur-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button className="w-full py-4 mt-6 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-400 hover:to-pink-400 text-white font-black text-lg rounded-2xl shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all flex items-center justify-center gap-3 transform hover:-translate-y-1 active:scale-95 group/btn">
              ACCEDER
              <ArrowRight size={22} className="group-hover/btn:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>

        <p className="text-center text-white/30 text-xs mt-8 font-medium tracking-wide">
          SECURE ADMIN ACCESS • v1.0.0
        </p>
      </div>
    </div>
  );
};

function App() {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Dashboard State
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ totalUsers: 0, totalDrivers: 0, totalRiders: 0, recentTrips: 0 });
  const [usersList, setUsersList] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  /* --- NEW: EDIT USER LOGIC MOVED TO TOP --- */
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [updatingRole, setUpdatingRole] = useState(false);

  /* --- NEW: STATISTICS STATE with LEADERBOARDS --- */
  const [tripsStats, setTripsStats] = useState({
    completed: 0,
    cancelled: 0,
    total: 0,
    revenue: 0,
    longestTrip: null
  });
  const [leaderboards, setLeaderboards] = useState({ drivers: [], riders: [] });
  const [statsSubTab, setStatsSubTab] = useState('overview'); // 'overview' | 'riders' | 'drivers'
  const [sidebarVisible, setSidebarVisible] = useState(true); // Control de visibilidad del sidebar

  // --- USER STATS LOGIC ---
  const [userStats, setUserStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      if (!selectedUser || !isModalOpen || !db) {
        console.log('Skipping stats fetch:', { selectedUser: !!selectedUser, isModalOpen, db: !!db });
        return;
      }

      setLoadingStats(true);
      console.log('Fetching stats for user:', selectedUser.id);

      try {
        // Determine field based on user role (Driver vs Rider)
        const isDriver = selectedUser.userType === 'driver' || selectedUser.role === 'driver';
        const queryField = isDriver ? 'driverId' : 'userId';

        const q = query(collection(db, 'llevame_trips'), where(queryField, '==', selectedUser.id));
        const snapshot = await getDocs(q);
        const trips = snapshot.docs.map(d => d.data());

        console.log('Trips found:', trips.length);

        const completed = trips.filter(t => t.status === 'finished');

        // Calculate Metrics
        const totalAmount = completed.reduce((acc, t) => acc + (parseFloat(t.cost || t.price || 0)), 0);
        const totalDuration = completed.reduce((acc, t) => acc + (parseFloat(t.duration || 0)), 0); // In minutes?

        // Preferences
        const vehicles = {};
        const dests = {};

        completed.forEach(t => {
          const v = t.vehicleType || 'Estándar';
          vehicles[v] = (vehicles[v] || 0) + 1;

          const d = t.to?.address || t.destination?.address || 'Destino Desconocido';
          dests[d] = (dests[d] || 0) + 1;
        });

        // Top Vehicle
        const topVehicle = Object.entries(vehicles).sort((a, b) => b[1] - a[1])[0] || ['Ninguno', 0];

        // Top Destinations (Top 3)
        const topDestinations = Object.entries(dests)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([name, count]) => ({ name, count }));

        setUserStats({
          totalTrips: trips.length,
          completedTrips: completed.length,
          totalAmount,
          totalDuration, // minutes assumption
          topVehicle: topVehicle[0],
          vehicleBreakdown: vehicles,
          topDestinations
        });

        console.log('Stats loaded successfully');
      } catch (error) {
        console.error("Error fetching user stats:", error);
        setUserStats(null); // Reset on error
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();

    // Cleanup cuando se cierra el modal
    return () => {
      if (!isModalOpen) {
        setUserStats(null);
        setLoadingStats(false);
      }
    };
  }, [selectedUser, isModalOpen, db]);

  /* --- NEW: MAP STATE --- */
  const [liveDrivers, setLiveDrivers] = useState([]);
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef({});

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch Data Effect
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoadingData(true);
      try {
        const usersRef = collection(db, 'llevame_users');
        const snapshot = await getDocs(usersRef);

        let drivers = 0;
        let riders = 0;
        const list = [];

        snapshot.forEach(doc => {
          const data = doc.data();
          list.push({ id: doc.id, ...data });
          if (data.userType === 'driver') drivers++;
          else riders++;
        });

        setStats({
          totalUsers: snapshot.size,
          totalDrivers: drivers,
          totalRiders: riders,
          recentTrips: 0
        });
        setUsersList(list);
      } catch (error) {
        console.error("Fetch Error", error);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    // Fetch Trips for Stats & Leaderboards
    const fetchTrips = async () => {
      try {
        const tripSnap = await getDocs(collection(db, 'llevame_trips'));
        const usersSnap = await getDocs(collection(db, 'llevame_users'));

        // Create User Map for quick name/photo lookup
        const userMap = {};
        usersSnap.forEach(d => userMap[d.id] = d.data());

        let completed = 0, cancelled = 0, total = 0, revenue = 0;
        let maxDist = 0;
        let longest = null;

        // Aggregation Maps
        const driverMap = {};
        const riderMap = {};

        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        // Variables para estadísticas MENSUALES
        let monthlyCompleted = 0, monthlyCancelled = 0, monthlyTotal = 0, monthlyRevenue = 0;
        // Variables para estadísticas TOTALES (histórico)
        let allTimeCompleted = 0, allTimeCancelled = 0;

        tripSnap.forEach(t => {
          const data = t.data();
          total++;

          // Verificar si el viaje es del mes actual
          const tripDate = data.createdAt ? new Date(data.createdAt.seconds * 1000) : new Date();
          const isCurrentMonth = tripDate.getMonth() === currentMonth && tripDate.getFullYear() === currentYear;

          // Estadísticas TOTALES (para referencia)
          if (data.status === 'completed' || data.status === 'finished') {
            allTimeCompleted++;
          } else if (data.status === 'cancelled') {
            allTimeCancelled++;
          }

          // Estadísticas MENSUALES (las que se muestran)
          if (isCurrentMonth) {
            monthlyTotal++;
            if (data.status === 'completed' || data.status === 'finished') {
              monthlyCompleted++;
              monthlyRevenue += Number(data.fare || data.cost || data.price || 0);
            } else if (data.status === 'cancelled') {
              monthlyCancelled++;
            }
          }

          // Longest Trip (de todos los tiempos)
          const dist = Number(data.distanceValue || 0);
          if (dist > maxDist) {
            maxDist = dist;
            longest = { id: t.id, ...data };
          }

          // --- LEADERBOARD LOGIC (Monthly) ---
          if (isCurrentMonth && (data.status === 'completed' || data.status === 'finished')) {
            // Driver Stats
            if (data.driverId) {
              if (!driverMap[data.driverId]) driverMap[data.driverId] = { trips: 0, revenue: 0, id: data.driverId };
              driverMap[data.driverId].trips += 1;
              driverMap[data.driverId].revenue += Number(data.fare || data.cost || data.price || 0);
            }

            // Rider Stats
            if (data.riderId || data.userId) {
              const oderId = data.riderId || data.userId;
              if (!riderMap[oderId]) riderMap[oderId] = { trips: 0, spend: 0, id: oderId };
              riderMap[oderId].trips += 1;
              riderMap[oderId].spend += Number(data.fare || data.cost || data.price || 0);
            }
          }
        });

        // Process Maps to Arrays and Sort
        const sortedDrivers = Object.values(driverMap)
          .map(d => ({ ...d, ...userMap[d.id] })) // Merge with user profile
          .sort((a, b) => b.revenue - a.revenue) // Sort by Revenue desc
          .slice(0, 10); // Top 10

        const sortedRiders = Object.values(riderMap)
          .map(r => ({ ...r, ...userMap[r.id] }))
          .sort((a, b) => b.trips - a.trips) // Sort by trips count desc
          .slice(0, 10);

        // Guardar estadísticas MENSUALES (no totales)
        setTripsStats({
          completed: monthlyCompleted,
          cancelled: monthlyCancelled,
          total: monthlyTotal,
          revenue: monthlyRevenue,
          longestTrip: longest,
          allTimeCompleted,
          allTimeCancelled
        });
        setLeaderboards({ drivers: sortedDrivers, riders: sortedRiders });

      } catch (e) {
        console.error("Error fetching stats:", e);
      }
    };
    fetchTrips();
  }, [user]);

  // LIVE MAP LOGIC - PubNub para tiempo real + Firestore como fallback
  useEffect(() => {
    if (activeTab !== 'map' || !user) return;

    setLoadingData(true);
    let firestoreUnsub = null;

    // 1. PUBNUB: Escuchar actualizaciones en tiempo real (~50ms)
    import('./services/pubnub').then(({ pubnubAdminService }) => {
      pubnubAdminService.subscribe((drivers) => {
        console.log('⚡ PubNub update:', drivers.length, 'conductores');
        setLiveDrivers(drivers);
        setLoadingData(false);
      });
    });

    // 2. FIRESTORE: Carga inicial - solo conductores REALMENTE activos
    const q = query(collection(db, 'online_drivers'));
    firestoreUnsub = onSnapshot(q, (snap) => {
      const now = Date.now();
      const TWO_MINUTES = 2 * 60 * 1000;

      const drivers = snap.docs.map(d => ({
        id: d.id,
        ...d.data()
      })).filter(d => {
        // Debe tener status online o in_trip
        if (d.status !== 'online' && d.status !== 'in_trip') return false;

        // Debe haber actualizado en los últimos 2 minutos
        const updatedAt = d.updatedAt?.toMillis?.() || d.updatedAt?.seconds * 1000 || 0;
        const isRecent = (now - updatedAt) < TWO_MINUTES;

        return isRecent;
      });

      // Solo usar Firestore si PubNub no ha enviado datos aún
      if (drivers.length > 0) {
        console.log('📦 Firestore (recientes):', drivers.length, 'conductores');
        setLiveDrivers(prev => prev.length === 0 ? drivers : prev);
      }
      setLoadingData(false);
    }, (error) => {
      console.error('❌ Error Firestore:', error);
    });

    // 3. Initialize Map
    loadGoogleMaps().then(google => {
      if (!mapInstance.current && mapRef.current) {
        mapInstance.current = new google.maps.Map(mapRef.current, {
          center: { lat: 10.4806, lng: -66.9036 },
          zoom: 12,
          mapTypeControl: true,
          streetViewControl: false,
        });
        console.log('🗺️ Mapa inicializado');

        // AUTO-CENTRAR en la ubicación del usuario
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const userPos = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
              };
              mapInstance.current.panTo(userPos);
              mapInstance.current.setZoom(14);
              console.log('📍 Mapa centrado en tu ubicación');

              // Marcador de tu ubicación
              new google.maps.Marker({
                position: userPos,
                map: mapInstance.current,
                title: "Tu ubicación",
                icon: {
                  path: google.maps.SymbolPath.CIRCLE,
                  scale: 8,
                  fillColor: '#3B82F6',
                  fillOpacity: 1,
                  strokeWeight: 3,
                  strokeColor: 'white',
                }
              });
            },
            (error) => {
              console.log('⚠️ No se pudo obtener ubicación, usando Caracas por defecto');
            },
            { timeout: 5000 }
          );
        }
      }
    }).catch(e => console.error("❌ Error mapa:", e));

    // Cleanup
    return () => {
      if (firestoreUnsub) firestoreUnsub();
      import('./services/pubnub').then(({ pubnubAdminService }) => {
        pubnubAdminService.unsubscribe();
      });
    };
  }, [activeTab, user]);

  // UPDATE MARKERS
  useEffect(() => {
    console.log('🔄 Update Markers Effect triggered:', {
      activeTab,
      hasMap: !!mapInstance.current,
      hasGoogle: !!window.google,
      driversCount: liveDrivers.length
    });

    if (activeTab === 'map' && mapInstance.current && window.google) {
      const google = window.google;

      console.log('✅ Actualizando marcadores...', liveDrivers);

      // 1. Remove drivers that are no longer in the list (deleted)
      Object.keys(markersRef.current).forEach(driverId => {
        if (!liveDrivers.find(d => d.id === driverId)) {
          console.log('🗑️ Removiendo conductor:', driverId);
          markersRef.current[driverId].setMap(null);
          delete markersRef.current[driverId];
        }
      });

      // 2. Add/Update drivers
      liveDrivers.forEach(d => {
        console.log('👤 Procesando conductor:', {
          id: d.id,
          name: d.name,
          status: d.status,
          location: d.location
        });

        // Check valid location - soporte para múltiples formatos
        // La ubicación puede estar en: location, currentLocation, o position
        const locationData = d.location || d.currentLocation || d.position;
        const lat = locationData?.lat || locationData?.latitude;
        const lng = locationData?.lng || locationData?.longitude;

        if (!locationData || (!lat && lat !== 0) || (!lng && lng !== 0)) {
          console.warn('⚠️ Conductor sin ubicación válida:', d.name, { location: d.location, currentLocation: d.currentLocation });
          return;
        }

        const pos = { lat: Number(lat), lng: Number(lng) };
        console.log('📍 Posición del conductor:', d.name, pos);

        // Determine Color based on Status
        let color = '#9CA3AF'; // Gray (Offline/Unknown)
        let shadowColor = 'rgba(156, 163, 175, 0.4)';
        let zIndex = 100;

        if (d.status === 'online') {
          color = '#10B981'; // Green
          shadowColor = 'rgba(16, 185, 129, 0.5)';
          zIndex = 1000;
        }
        if (d.status === 'in_trip') {
          color = '#EF4444'; // Red
          shadowColor = 'rgba(239, 68, 68, 0.5)';
          zIndex = 2000;
        }

        // Determinar icono según tipo de vehículo
        const vehicleType = d.vehicleInfo?.type?.toLowerCase() || 'carro';
        const isMoto = vehicleType.includes('moto') || vehicleType.includes('motor');

        // Colores: Morado para moto, Azul para carro
        const borderColor = isMoto ? '#8B5CF6' : '#3B82F6';
        const driverName = d.name || 'Conductor';
        const initials = driverName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

        // Determinar color del anillo según estado
        let statusColor = '#9CA3AF'; // Gris por defecto
        if (d.status === 'online') statusColor = '#10B981'; // Verde
        if (d.status === 'in_trip') statusColor = '#EF4444'; // Rojo

        // Crear icono SVG simple con iniciales (funciona siempre)
        const createSimpleIcon = () => {
          const svg = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" width="50" height="50">
              <!-- Sombra -->
              <circle cx="25" cy="26" r="22" fill="rgba(0,0,0,0.2)"/>
              <!-- Anillo de estado -->
              <circle cx="25" cy="25" r="23" fill="none" stroke="${statusColor}" stroke-width="3"/>
              <!-- Círculo principal con color de vehículo -->
              <circle cx="25" cy="25" r="20" fill="${borderColor}"/>
              <!-- Círculo interior blanco -->
              <circle cx="25" cy="25" r="16" fill="white"/>
              <!-- Iniciales -->
              <text x="25" y="31" font-size="14" font-weight="bold" font-family="Arial, sans-serif" text-anchor="middle" fill="${borderColor}">${initials}</text>
              <!-- Badge de vehículo -->
              <circle cx="40" cy="40" r="8" fill="white" stroke="${borderColor}" stroke-width="1.5"/>
              <text x="40" y="44" font-size="9" text-anchor="middle">${isMoto ? '🏍' : '🚗'}</text>
            </svg>
          `;
          return `data:image/svg+xml,${encodeURIComponent(svg)}`;
        };

        // Sistema anti-superposición: ajustar posición ligeramente si hay conductores muy cerca
        const checkCollision = (newPos, existingMarkers, minDistance = 0.0001) => {
          let adjustedPos = { ...newPos };
          let collision = true;
          let attempts = 0;
          const maxAttempts = 8;

          while (collision && attempts < maxAttempts) {
            collision = false;
            for (const markerId in existingMarkers) {
              const marker = existingMarkers[markerId];
              const markerPos = marker.getPosition();
              if (markerPos) {
                const distance = Math.sqrt(
                  Math.pow(markerPos.lat() - adjustedPos.lat, 2) +
                  Math.pow(markerPos.lng() - adjustedPos.lng, 2)
                );

                if (distance < minDistance) {
                  // Ajustar posición en espiral
                  const angle = (attempts * Math.PI) / 4;
                  const offset = minDistance * 1.5;
                  adjustedPos = {
                    lat: newPos.lat + (Math.cos(angle) * offset),
                    lng: newPos.lng + (Math.sin(angle) * offset)
                  };
                  collision = true;
                  break;
                }
              }
            }
            attempts++;
          }

          return adjustedPos;
        };

        const finalPos = checkCollision(pos, markersRef.current);

        const markerOptions = {
          position: finalPos,
          title: d.name || 'Conductor',
          zIndex: zIndex,
          icon: {
            url: createSimpleIcon(),
            scaledSize: new google.maps.Size(50, 50),
            anchor: new google.maps.Point(25, 25),
            optimized: false
          },
          animation: null
        };

        // Crear función para generar el contenido del InfoWindow
        const getInfoWindowContent = (driver, markerColor) => {
          const statusText = driver.status === 'online' ? '🟢 DISPONIBLE' :
            driver.status === 'in_trip' ? '🔴 EN VIAJE' :
              '⚪ DESCONECTADO';

          // Generar iniciales si no hay foto
          const initials = driver.name ? driver.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : '?';

          const photoSection = driver.photoURL ?
            `<img src="${driver.photoURL}" alt="${driver.name}" style="width:60px; height:60px; border-radius:50%; object-fit:cover; border: 3px solid ${markerColor};">` :
            `<div style="width:60px; height:60px; border-radius:50%; background:linear-gradient(135deg, ${markerColor}, ${markerColor}dd); display:flex; align-items:center; justify-content:center; color:white; font-size:24px; font-weight:bold; border: 3px solid ${markerColor};">${initials}</div>`;

          return `
            <div style="padding:16px; min-width:250px; font-family: system-ui, -apple-system, sans-serif;">
              <div style="display:flex; gap:12px; margin-bottom:12px;">
                ${photoSection}
                <div style="flex:1;">
                  <div style="font-size:16px; font-weight:bold; color:#1f2937; margin-bottom:4px;">
                    ${driver.name || 'Conductor'}
                  </div>
                  <div style="font-size:12px; color:#6b7280; margin-bottom:6px;">
                    ${isMoto ? '🏍️' : '🚗'} ${driver.vehicleInfo?.model || 'Vehículo'} • ${driver.vehicleInfo?.plate || '---'}
                  </div>
                  <div style="display:inline-block; padding:4px 10px; background:${markerColor}15; border-radius:8px; font-size:11px; font-weight:bold; color:${markerColor};">
                    ${statusText}
                  </div>
                </div>
              </div>
              ${driver.phoneNumber ? `<div style="font-size:12px; color:#6b7280; margin-top:8px; padding:6px; background:#f3f4f6; border-radius:6px;">📱 ${driver.phoneNumber}</div>` : ''}
              ${driver.rating ? `<div style="font-size:12px; color:#6b7280; margin-top:6px; padding:6px; background:#f3f4f6; border-radius:6px;">⭐ Calificación: ${Number(driver.rating).toFixed(1)}/5.0</div>` : ''}
            </div>
          `;
        };

        if (markersRef.current[d.id]) {
          // Update existing marker - usar posición directa sin ajuste de colisión
          const currentPosition = markersRef.current[d.id].getPosition();
          const newLat = pos.lat;
          const newLng = pos.lng;

          // Solo actualizar si la posición cambió significativamente (más de 5 metros aprox)
          const positionChanged = !currentPosition ||
            Math.abs(currentPosition.lat() - newLat) > 0.00005 ||
            Math.abs(currentPosition.lng() - newLng) > 0.00005;

          if (positionChanged) {
            console.log('🔄 Animando marcador:', d.name);

            // ANIMACIÓN SUAVE: deslizar el marcador hacia la nueva posición
            const marker = markersRef.current[d.id];
            const startPos = marker.getPosition();
            const endPos = new google.maps.LatLng(pos.lat, pos.lng);
            const duration = 500; // 500ms de animación
            const startTime = performance.now();

            const animate = (currentTime) => {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);

              // Función de easing para movimiento más natural
              const easeProgress = progress < 0.5
                ? 2 * progress * progress
                : 1 - Math.pow(-2 * progress + 2, 2) / 2;

              const newLat = startPos.lat() + (endPos.lat() - startPos.lat()) * easeProgress;
              const newLng = startPos.lng() + (endPos.lng() - startPos.lng()) * easeProgress;

              marker.setPosition({ lat: newLat, lng: newLng });

              if (progress < 1) {
                requestAnimationFrame(animate);
              }
            };

            requestAnimationFrame(animate);
          }

          // Siempre actualizar opciones (status puede cambiar)
          markersRef.current[d.id].setOptions({
            ...markerOptions,
            position: markersRef.current[d.id].getPosition() // Mantener posición actual
          });

          // Actualizar el InfoWindow si existe
          if (markersRef.current[d.id].infoWindow) {
            markersRef.current[d.id].infoWindow.setContent(getInfoWindowContent(d, color));
          }
        } else {
          // Create new marker
          console.log('➕ Creando nuevo marcador:', d.name);
          const marker = new google.maps.Marker({
            ...markerOptions,
            map: mapInstance.current,
          });

          // Add InfoWindow
          const infoWindow = new google.maps.InfoWindow({
            content: getInfoWindowContent(d, color)
          });

          marker.addListener('click', () => infoWindow.open(mapInstance.current, marker));

          // Guardar referencia al InfoWindow en el marker
          marker.infoWindow = infoWindow;
          markersRef.current[d.id] = marker;
        }
      });
    }
  }, [liveDrivers, activeTab]);

  const [feedbackList, setFeedbackList] = useState([]);

  // FETCH FEEDBACK LOGIC (REALTIME)
  useEffect(() => {
    if (activeTab === 'feedback' && user) {
      setLoadingData(true);
      const q = query(collection(db, 'llevame_feedback'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const feedbackData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setFeedbackList(feedbackData);
        setLoadingData(false);
      }, (error) => {
        console.error("Error listening to feedback:", error);
        setLoadingData(false);
      });

      return () => unsubscribe();
    }
  }, [activeTab, user]);

  const handleLogout = () => signOut(auth);

  if (loadingAuth) return <div className="h-screen w-screen bg-indigo-900 flex items-center justify-center text-white font-bold animate-pulse">CARGANDO...</div>;

  if (!user) return <AdminLogin />;

  const filteredUsers = usersList.filter(u =>
    (u.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (u.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  /* --- RESTORED HANDLERS --- */
  const handleUserClick = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleUpdateRole = async (newRole) => {
    if (!selectedUser) return;
    setUpdatingRole(true);
    try {
      const userRef = doc(db, 'llevame_users', selectedUser.id);
      await updateDoc(userRef, { role: newRole });

      // Update local state to reflect change immediately
      setUsersList(prev => prev.map(u => u.id === selectedUser.id ? { ...u, role: newRole } : u));
      setSelectedUser(prev => ({ ...prev, role: newRole }));

      // Optional: Close modal after success or show success msg
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error updating role:", error);
      alert("Error al actualizar el rol");
    } finally {
      setUpdatingRole(false);
    }
  };

  const displayUsers = filteredUsers.filter(u => {
    if (activeTab === 'drivers') return u.userType === 'driver';
    if (activeTab === 'riders') return u.userType !== 'driver';
    if (activeTab === 'staff') return ['admin', 'manager'].includes(u.role);
    return true;
  });

  // Chart Data
  const chartData = {
    labels: ['Completados', 'Cancelados', 'En Curso'],
    datasets: [
      {
        label: '# Viajes',
        data: [tripsStats.completed, tripsStats.cancelled, tripsStats.total - tripsStats.completed - tripsStats.cancelled],
        backgroundColor: [
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 99, 132, 0.6)',
          'rgba(255, 206, 86, 0.6)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
      <div>
        <p className="text-gray-400 text-sm font-bold mb-1 uppercase tracking-wide">{title}</p>
        <h3 className="text-3xl font-black text-gray-800">{value}</h3>
      </div>
      <div className={`p - 4 rounded - xl ${color} text - white shadow - lg transform - rotate - 6`}>
        <Icon size={24} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      {/* Sidebar Colapsable */}
      <aside className={`bg-white border-r border-gray-100 flex flex-col fixed h-full z-10 shadow-sm transition-all duration-300 ${sidebarVisible ? 'w-64' : 'w-0'} hidden md:flex overflow-hidden`}>
        <div className={`w-64 ${sidebarVisible ? '' : 'opacity-0'}`}>
          {/* Logo */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                <Car size={24} className="text-white" />
              </div>
              <div>
                <h1 className="font-black text-2xl text-gray-900 tracking-tighter">LLEVAME</h1>
                <p className="text-xs text-indigo-600 font-bold">Admin Panel</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            <button onClick={() => setActiveTab('verifications')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-bold ${activeTab === 'verifications' ? 'bg-orange-50 text-orange-600 shadow-sm border border-orange-100' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
              <UserCheck size={20} /> Verificaciones
            </button>
            <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-bold ${activeTab === 'overview' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
              <LayoutDashboard size={20} /> General
            </button>
            <button onClick={() => setActiveTab('stats')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-bold ${activeTab === 'stats' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
              <BarChart2 size={20} /> Estadísticas
            </button>
            <button onClick={() => setActiveTab('map')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-bold ${activeTab === 'map' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
              <Map size={20} /> Mapa en Vivo
            </button>
            <button onClick={() => setActiveTab('staff')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-bold ${activeTab === 'staff' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
              <Shield size={20} /> Staff
            </button>
            <button onClick={() => setActiveTab('drivers')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-bold ${activeTab === 'drivers' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
              <Car size={20} /> Conductores
            </button>
            <button onClick={() => setActiveTab('riders')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-bold ${activeTab === 'riders' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
              <Users size={20} /> Pasajeros
            </button>
            <button onClick={() => setActiveTab('feedback')} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all font-bold ${activeTab === 'feedback' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
              <MessageSquare size={20} /> Sugerencias
            </button>
          </nav>

          <div className="p-4 border-t border-gray-100">
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-bold text-sm">
              <LogOut size={20} /> Cerrar Sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Botón Toggle Sidebar */}
      <button
        onClick={() => setSidebarVisible(!sidebarVisible)}
        className={`hidden md:block fixed top-4 z-20 bg-white shadow-lg hover:shadow-xl p-3 rounded-full transition-all duration-300 border border-gray-200 hover:border-indigo-300 group ${sidebarVisible ? 'left-60' : 'left-4'}`}
        title={sidebarVisible ? 'Ocultar menú' : 'Mostrar menú'}
      >
        <div className={`transition-transform duration-300 ${sidebarVisible ? '' : 'rotate-180'}`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-gray-600 group-hover:text-indigo-600">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </div>
      </button>

      {/* Main Content */}
      <main className={`flex-1 p-8 bg-gray-50/50 relative transition-all duration-300 ${sidebarVisible ? 'md:ml-64' : 'md:ml-0'}`}>

        {/* EDIT USER MODAL - COMPACT */}
        {isModalOpen && selectedUser && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)' }}
            onClick={() => setIsModalOpen(false)}
          >
            <div
              className="bg-white rounded-2xl shadow-xl w-full border border-gray-100"
              style={{ maxWidth: '400px', maxHeight: '80vh', overflow: 'hidden' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header compacto */}
              <div className="p-5 text-white text-center relative" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                {/* Botón cerrar */}
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-3 right-3 bg-white/20 hover:bg-white/30 p-1.5 rounded-full transition-colors"
                >
                  <LogOut size={14} className="rotate-45" />
                </button>

                {/* Foto de perfil */}
                <div
                  className="mx-auto rounded-full flex items-center justify-center text-2xl font-bold overflow-hidden mb-3"
                  style={{ width: '70px', height: '70px', backgroundColor: 'rgba(255,255,255,0.2)', border: '3px solid rgba(255,255,255,0.4)' }}
                >
                  {selectedUser.photoURL ? (
                    <img
                      src={selectedUser.photoURL}
                      alt=""
                      style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '50%' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.textContent = selectedUser.name?.[0] || '?';
                      }}
                    />
                  ) : (
                    <span>{selectedUser.name?.[0] || '?'}</span>
                  )}
                </div>

                {/* Nombre y email */}
                <h3 className="text-lg font-bold">{selectedUser.name || 'Usuario'}</h3>
                <p className="text-indigo-200 text-sm">{selectedUser.email}</p>

                {/* Badges */}
                <div className="flex justify-center gap-2 mt-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${selectedUser.role === 'admin' ? 'bg-pink-500' : selectedUser.userType === 'driver' ? 'bg-emerald-500' : 'bg-blue-500'}`}>
                    {selectedUser.role === 'admin' ? 'ADMIN' : selectedUser.userType === 'driver' ? 'CONDUCTOR' : 'PASAJERO'}
                  </span>
                </div>
              </div>

              {/* Contenido con scroll */}
              <div style={{ maxHeight: 'calc(80vh - 180px)', overflowY: 'auto' }}>
                <div className="p-5">
                  {/* Stats rápidos */}
                  {loadingStats ? (
                    <div className="flex justify-center py-6">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                    </div>
                  ) : userStats ? (
                    <div className="grid grid-cols-2 gap-3 mb-5">
                      <div className="bg-gray-50 p-3 rounded-xl text-center">
                        <div className="text-xl font-bold text-gray-800">${userStats.totalAmount.toFixed(0)}</div>
                        <div className="text-[10px] text-gray-500 uppercase font-semibold">{selectedUser.userType === 'driver' ? 'Generado' : 'Gastado'}</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-xl text-center">
                        <div className="text-xl font-bold text-gray-800">{userStats.completedTrips}</div>
                        <div className="text-[10px] text-gray-500 uppercase font-semibold">Viajes</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-400 text-sm">Sin datos de viajes</div>
                  )}

                  {/* Cambiar Rol */}
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-3">Cambiar Rol</h4>
                    <div className="flex gap-2">
                      {['user', 'driver', 'admin'].map((roleOption) => (
                        <button
                          key={roleOption}
                          onClick={() => handleUpdateRole(roleOption)}
                          disabled={updatingRole}
                          className={`flex-1 py-2 px-2 rounded-lg text-xs font-bold transition-all ${selectedUser.role === roleOption
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                            }`}
                        >
                          {roleOption === 'admin' ? 'Admin' : roleOption === 'driver' ? 'Conductor' : 'Usuario'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Header */}
        <header className="md:hidden flex justify-between items-center mb-6 bg-white p-4 rounded-2xl shadow-sm">
          <div className="flex items-center gap-2 text-indigo-600">
            <Car size={24} />
            <h1 className="font-black text-xl">LLEVAME</h1>
          </div>
          <button onClick={handleLogout}><LogOut className="text-red-500" /></button>
        </header>

        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-6">
            <div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                {activeTab === 'overview' ? 'Vista General' :
                  activeTab === 'verifications' ? 'Centro de Verificaciones' :
                  activeTab === 'stats' ? 'Centro de Estadísticas' :
                    activeTab === 'staff' ? 'Administración y Staff' :
                      activeTab === 'drivers' ? 'Gestión de Conductores' : 'Gestión de Pasajeros'}
              </h2>
              <p className="text-gray-500 font-medium">
                {activeTab === 'stats' ? 'Rankings y métricas mensuales.' : 'Gestiona tu flota y usuarios en tiempo real.'}
              </p>
            </div>

            {/* Search Bar */}
            {activeTab !== 'stats' && (
              <div className="relative w-full md:w-auto">
                <input
                  type="text"
                  placeholder="Buscar por nombre o correo..."
                  className="pl-12 pr-6 py-4 bg-white border-2 border-transparent focus:border-indigo-100 rounded-2xl shadow-sm focus:ring-4 focus:ring-indigo-50 outline-none w-full md:w-96 font-medium transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-4 top-4 text-indigo-400" size={20} />
              </div>
            )}
          </div>

          {/* --- CONTENT SWITCH --- */}

          {activeTab === 'verifications' ? (
            <VerificationsPanel />
          ) : activeTab === 'stats' ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Month indicator and refresh button */}
              <div className="flex items-center justify-between mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-2xl border border-indigo-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <Clock size={20} className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Período Actual</p>
                    <p className="text-lg font-black text-indigo-700">
                      {new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase())}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => window.location.reload()}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg"
                >
                  <Activity size={16} />
                  Refrescar Datos
                </button>
              </div>

              {/* SUB TABS - PREMIUM SEGMENTED CONTROL */}
              <div className="flex flex-wrap p-1.5 bg-gray-200/60 backdrop-blur-sm rounded-2xl w-fit mb-10 shadow-inner gap-1.5 ring-1 ring-black/5">
                {[
                  { id: 'overview', label: 'General', icon: Activity, color: 'text-indigo-600' },
                  { id: 'riders', label: 'Pasajeros Top', icon: Users, color: 'text-pink-600' },
                  { id: 'drivers', label: 'Conductores Top', icon: Car, color: 'text-purple-600' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setStatsSubTab(tab.id)}
                    className={`
                      relative flex items - center gap - 2.5 px - 6 py - 3 rounded - xl font - black text - sm transition - all duration - 300 ease - out
                      ${statsSubTab === tab.id
                        ? `bg-white ${tab.color} shadow-lg shadow-gray-200/50 ring-1 ring-black/5 transform scale-[1.02]`
                        : 'text-gray-500 hover:text-gray-700 hover:bg-white/40'
                      }
        `}
                  >
                    <tab.icon size={18} className={statsSubTab === tab.id ? 'animate-bounce-short' : 'opacity-70'} />
                    {tab.label}
                  </button>
                ))}
              </div>

              {statsSubTab === 'overview' && (
                <>
                  {/* KPI CARDS */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <StatCard title="Viajes Exitosos" value={tripsStats.completed} icon={Activity} color="bg-green-500" />
                    <StatCard title="Cancelados" value={tripsStats.cancelled} icon={LogOut} color="bg-red-500" />
                    <StatCard title="Ingresos Totales (Est.)" value={`$${tripsStats.revenue} `} icon={PieChart} color="bg-indigo-500" />
                    <StatCard title="Total Registros" value={tripsStats.total} icon={BarChart2} color="bg-blue-500" />
                  </div>

                  {/* CHARTS ROW */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    <div className="bg-white p-6 rounded-3xl shadow-lg shadow-indigo-100/50 border border-indigo-50">
                      <h3 className="text-lg font-bold mb-6 text-gray-800">Estado de Viajes</h3>
                      <div className="h-64 flex items-center justify-center">
                        <Doughnut data={chartData} options={{ maintainAspectRatio: false }} />
                      </div>
                    </div>
                    <div className="bg-white p-6 rounded-3xl shadow-lg shadow-indigo-100/50 border border-indigo-50">
                      <h3 className="text-lg font-bold mb-6 text-gray-800">Tendencia Semanal</h3>
                      <div className="h-64 flex items-center justify-center">
                        <Bar data={chartData} options={{ maintainAspectRatio: false }} />
                      </div>
                    </div>
                  </div>

                  {/* LONGEST TRIP CARD */}
                  {tripsStats.longestTrip && (
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-2xl font-black">🏆 Viaje Más Largo</h3>
                          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">RÉCORD</span>
                        </div>
                        <div className="grid grid-cols-2 gap-8">
                          <div>
                            <p className="text-indigo-200 text-sm font-bold uppercase">Distancia</p>
                            <p className="text-4xl font-black tracking-tight">{((tripsStats.longestTrip.distanceValue || 0) / 1000).toFixed(1)} km</p>
                          </div>
                          <div>
                            <p className="text-indigo-200 text-sm font-bold uppercase">Costo</p>
                            <p className="text-4xl font-black tracking-tight">${tripsStats.longestTrip.fare}</p>
                          </div>
                        </div>
                        <div className="mt-6 flex items-center gap-3 text-indigo-100 text-sm font-medium">
                          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
                            {tripsStats.longestTrip.riderName?.[0]}
                          </div>
                          Pasajero: {tripsStats.longestTrip.riderName || 'Anónimo'} • {new Date(tripsStats.longestTrip.createdAt?.seconds * 1000).toLocaleDateString()}
                        </div>
                      </div>
                      <Activity size={200} className="absolute -right-10 -bottom-10 text-white/10 rotate-12" />
                    </div>
                  )}
                </>
              )}

              {statsSubTab === 'drivers' && (
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                  <div className="p-6 border-b border-gray-100"><h3 className="font-black text-xl text-gray-800">Top Conductores (Este Mes)</h3></div>
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-indigo-400 text-xs uppercase font-black"><tr><th className="p-6">Conductor</th><th className="p-6">Viajes del Mes</th><th className="p-6">Ingresos Generados</th><th className="p-6">Rating</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {leaderboards.drivers.length === 0 ? <tr><td colSpan="4" className="p-8 text-center text-gray-400">Sin datos este mes.</td></tr> :
                        leaderboards.drivers.map((d, i) => (
                          <tr key={i} className="hover:bg-indigo-50/30">
                            <td className="p-6 font-bold flex items-center gap-3"><span className="text-indigo-300 w-6">#{i + 1}</span> {d.name || 'Desconocido'}</td>
                            <td className="p-6 font-mono font-bold text-indigo-600">{d.trips}</td>
                            <td className="p-6 font-mono text-green-600 font-bold">${d.revenue}</td>
                            <td className="p-6 font-bold text-yellow-600">★ {Number(d.rating || 5).toFixed(1)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}

              {statsSubTab === 'riders' && (
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                  <div className="p-6 border-b border-gray-100"><h3 className="font-black text-xl text-gray-800">Pasajeros Más Frecuentes (Este Mes)</h3></div>
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-pink-400 text-xs uppercase font-black"><tr><th className="p-6">Pasajero</th><th className="p-6">Viajes Realizados</th><th className="p-6">Gasto Total</th><th className="p-6">Rating</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {leaderboards.riders.length === 0 ? <tr><td colSpan="4" className="p-8 text-center text-gray-400">Sin datos este mes.</td></tr> :
                        leaderboards.riders.map((r, i) => (
                          <tr key={i} className="hover:bg-pink-50/30">
                            <td className="p-6 font-bold flex items-center gap-3"><span className="text-pink-300 w-6">#{i + 1}</span> {r.name || 'Desconocido'}</td>
                            <td className="p-6 font-mono font-bold text-pink-600">{r.trips}</td>
                            <td className="p-6 font-mono text-gray-600 font-bold">${r.spend}</td>
                            <td className="p-6 font-bold text-yellow-600">★ {Number(r.rating || 5).toFixed(1)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          ) : activeTab === 'map' ? (
            /* --- MAP VIEW --- */
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* 1. CLEAN HEADER (Outside Map) */}
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                    <Globe size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-gray-800">Monitoreo Satelital</h2>
                    <p className="text-sm text-gray-500 font-medium">Ubicación en tiempo real de la flota</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 px-6 py-3 bg-green-50 rounded-xl border border-green-200">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                  </span>
                  <span className="block text-2xl font-black text-green-600">{liveDrivers.filter(d => d.status === 'online' || d.status === 'in_trip').length}</span>
                  <span className="text-[10px] font-bold text-green-700 uppercase tracking-widest">Activos</span>
                </div>
              </div>

              {/* 2. MAP CONTAINER */}
              <div className="relative w-full">
                {/* Map Container con overlays DENTRO */}
                <div className="w-full rounded-2xl overflow-hidden shadow-xl border border-gray-200 relative" style={{ height: '500px' }}>
                  {/* Google Map */}
                  <div ref={mapRef} className="w-full h-full bg-gray-200" style={{ height: '500px', minHeight: '500px' }}></div>

                  {/* Stats Overlay - Dentro del mapa, esquina inferior izquierda */}
                  <div className="absolute bottom-3 left-3 z-10">
                    <div className="bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-md flex gap-3 text-sm">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        <span className="font-bold text-green-600">{liveDrivers.filter(d => d.status === 'online').length}</span>
                        <span className="text-gray-500 text-xs">online</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                        <span className="font-bold text-red-600">{liveDrivers.filter(d => d.status === 'in_trip').length}</span>
                        <span className="text-gray-500 text-xs">viaje</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                        <span className="font-bold text-gray-600">{liveDrivers.filter(d => d.status !== 'online' && d.status !== 'in_trip').length}</span>
                        <span className="text-gray-500 text-xs">off</span>
                      </div>
                    </div>
                  </div>

                  {/* Botón Mi Ubicación - Dentro del mapa, esquina inferior derecha */}
                  <button
                    onClick={() => {
                      if (navigator.geolocation && mapInstance.current) {
                        navigator.geolocation.getCurrentPosition(
                          (position) => {
                            const pos = {
                              lat: position.coords.latitude,
                              lng: position.coords.longitude,
                            };
                            mapInstance.current.panTo(pos);
                            mapInstance.current.setZoom(15);

                            new window.google.maps.Marker({
                              position: pos,
                              map: mapInstance.current,
                              title: "Tú",
                              icon: {
                                path: window.google.maps.SymbolPath.CIRCLE,
                                scale: 7,
                                fillColor: '#3B82F6',
                                fillOpacity: 1,
                                strokeWeight: 2,
                                strokeColor: 'white',
                              }
                            });
                          },
                          () => alert("No se pudo obtener tu ubicación.")
                        );
                      } else {
                        alert("Tu navegador no soporta geolocalización.");
                      }
                    }}
                    className="absolute bottom-3 right-3 z-10 bg-white text-gray-700 p-3 rounded-full shadow-lg hover:bg-gray-50 transition-all hover:scale-105 active:scale-95 border border-gray-200"
                    title="Mi Ubicación"
                  >
                    <Navigation size={20} className="fill-blue-500 text-blue-600" />
                  </button>
                </div>
              </div>
            </div>
          ) : activeTab === 'feedback' ? (
            /* --- FEEDBACK VIEW --- */
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="p-4 bg-yellow-400 rounded-2xl text-black shadow-lg shadow-yellow-200 transform -rotate-3">
                    <MessageSquare size={32} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-gray-800 tracking-tight">Buzón de Sugerencias</h2>
                    <p className="text-gray-500 font-medium mt-1">Feedback directo de tus usuarios</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-4xl font-black text-gray-900 block">{feedbackList.length}</span>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Sugerencias</span>
                </div>
              </div>

              <div className="grid gap-4">
                {feedbackList.length === 0 ? (
                  <div className="text-center p-12 bg-white rounded-3xl border border-dashed border-gray-300">
                    <p className="text-gray-400 font-bold">Aún no hay sugerencias.</p>
                  </div>
                ) : (
                  feedbackList.map((f) => (
                    <div key={f.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                            {f.userName?.[0]?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-800">{f.userName}</h4>
                            <p className="text-xs text-gray-400">{f.userEmail}</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-gray-400 bg-gray-50 px-3 py-1 rounded-full border border-gray-100 shadow-sm">
                          {f.createdAt?.seconds
                            ? new Date(f.createdAt.seconds * 1000).toLocaleString('es-VE', {
                              day: '2-digit', month: '2-digit', year: 'numeric',
                              hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
                            })
                            : 'Reciente'}
                        </span>
                      </div>
                      <div className="pl-[52px]">
                        <p className="text-gray-800 bg-gray-50 p-4 rounded-xl rounded-tl-none font-medium leading-relaxed border border-gray-100">
                          "{f.content}"
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`w - 2 h - 2 rounded - full ${f.status === 'new' ? 'bg-red-500' : 'bg-gray-300'} `}></span>
                          <span className="text-[10px] font-bold text-gray-400 uppercase">{f.status === 'new' ? 'Nuevo' : 'Leído'} • {f.platform || 'App'}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            // STANDARD VIEWS (Overview, Drivers, Riders, Staff)
            activeTab === 'overview' ? (
              /* Overview Content */
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <StatCard title="Total Usuarios" value={stats.totalUsers} icon={Users} color="bg-indigo-600" />
                <StatCard title="Conductores" value={stats.totalDrivers} icon={Car} color="bg-purple-600" />
                <StatCard title="Pasajeros" value={stats.totalRiders} icon={Map} color="bg-pink-500" />
                {/* You could add more overview widgets here */}
              </div>
            ) : (
              /* List Table (Shared for drivers, riders, staff) */
              <div className="bg-white rounded-3xl shadow-xl shadow-gray-100/50 border border-gray-100/50 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50/50 border-b border-gray-100">
                      <tr>
                        <th className="px-8 py-5 text-xs font-black text-indigo-300 uppercase tracking-wider text-left">Usuario</th>
                        <th className="px-8 py-5 text-xs font-black text-indigo-300 uppercase tracking-wider text-left">Rol</th>
                        <th className="px-8 py-5 text-xs font-black text-indigo-300 uppercase tracking-wider text-left">Reputación</th>
                        <th className="px-8 py-5 text-xs font-black text-indigo-300 uppercase tracking-wider text-left">Detalles</th>
                        <th className="px-8 py-5 text-xs font-black text-indigo-300 uppercase tracking-wider text-right">Editar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {loadingData ? (
                        <tr><td colSpan="5" className="p-12 text-center text-gray-400 animate-pulse font-medium">Conectando...</td></tr>
                      ) : displayUsers.length === 0 ? (
                        <tr><td colSpan="5" className="p-12 text-center text-gray-400 font-medium">No se encontraron usuarios.</td></tr>
                      ) : (
                        displayUsers.map(user => (
                          <tr key={user.id} onClick={() => handleUserClick(user)} className="hover:bg-indigo-50/50 transition-colors group cursor-pointer">
                            {/* ... Same Row Content (Abbreviated to avoid limit) ... */}
                            <td className="px-8 py-5"><div className="flex gap-4 items-center">
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center font-bold text-gray-400 uppercase overflow-hidden border-2 border-white shadow-sm group-hover:border-indigo-200 transition-colors flex-shrink-0" style={{ width: '48px', height: '48px', minWidth: '48px', minHeight: '48px', maxWidth: '48px', maxHeight: '48px' }}>
                                {user.photoURL ? (
                                  <img
                                    src={user.photoURL}
                                    alt=""
                                    className="object-cover rounded-full"
                                    style={{ width: '48px', height: '48px', maxWidth: '48px', maxHeight: '48px' }}
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                      e.target.parentElement.textContent = user.name?.[0] || '?';
                                    }}
                                  />
                                ) : (user.name?.[0] || '?')}
                              </div>
                              <div><p className="font-bold text-gray-900 leading-tight flex items-center gap-2">
                                {user.name || 'Sin Nombre'}
                                {user.role === 'admin' && <Shield size={14} className="text-indigo-600 fill-indigo-100" />}
                              </p><p className="text-xs text-gray-400 font-medium">{user.email}</p></div>
                            </div></td>
                            <td className="px-8 py-5">
                              <span className={`px-4 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${user.role === 'admin' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200' :
                                user.userType === 'driver' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                                  'bg-gray-100 text-gray-600 border-gray-200'
                                } `}>
                                {user.role === 'admin' ? 'ADMINISTRADOR' : (user.userType === 'driver' ? 'Conductor' : 'Pasajero')}
                              </span>
                            </td>
                            <td className="px-8 py-5">
                              {user.rating && (
                                <div className="flex items-center gap-1.5">
                                  <div className="bg-yellow-100 p-1 rounded-md text-yellow-600">
                                    <Star size={12} className="fill-yellow-500 text-yellow-500" />
                                  </div>
                                  <span className="font-bold text-gray-700">{Number(user.rating).toFixed(1)}</span>
                                </div>
                              )}
                            </td>
                            <td className="px-8 py-5">
                              <span className="font-mono text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded select-all tracking-tight border border-gray-100">{user.id}</span>
                            </td>
                            <td className="px-8 py-5 text-right">
                              <button className="w-10 h-10 rounded-full bg-white border-2 border-gray-100 flex items-center justify-center text-gray-300 group-hover:text-indigo-600 group-hover:border-indigo-100 transition-colors shadow-sm">
                                <ArrowRight size={18} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          )}

        </div>
      </main>
    </div>
  );
}

export default App;
// Force Reload Fix
