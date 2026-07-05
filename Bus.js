const buses = [
  {
    id: 101,
    name: 'TN58 MDU 101',
    position: [9.9252, 78.1198],
    speed: 24,
    occupancy: 25,
    nextStop: 'Goripalayam',
    eta: 5,
    route: 'R1',
    color: '#2563EB',
  },
  {
    id: 205,
    name: 'TN58 MDU 205',
    position: [9.927, 78.123],
    speed: 18,
    occupancy: 55,
    nextStop: 'Periyar Bus Stand',
    eta: 8,
    route: 'R2',
    color: '#16A34A',
  },
  {
    id: 307,
    name: 'TN58 MDU 307',
    position: [9.923, 78.116],
    speed: 29,
    occupancy: 90,
    nextStop: 'Meenakshi Temple',
    eta: 4,
    route: 'R3',
    color: '#EA580C',
  },
  {
    id: 412,
    name: 'TN58 MDU 412',
    position: [9.931, 78.128],
    speed: 21,
    occupancy: 55,
    nextStop: 'Madurai Airport',
    eta: 11,
    route: 'R4',
    color: '#7C3AED',
  },
];

const routes = [
  {
    id: 1,
    name: 'Route 1 - Mattuthavani ↔ Periyar Bus Stand',
    source: 'Mattuthavani Bus Stand',
    destination: 'Periyar Bus Stand',
    distance: '7.4 km',
    travelTime: '20 min',
    fare: '₹15',
    stops: 6,
    coords: [[9.9252, 78.1198], [9.9275, 78.1212], [9.9298, 78.1235]],
  },
  {
    id: 2,
    name: 'Route 2 - Mattuthavani ↔ Thirupparankundram',
    source: 'Mattuthavani Bus Stand',
    destination: 'Thirupparankundram',
    distance: '12.1 km',
    travelTime: '28 min',
    fare: '₹20',
    stops: 8,
    coords: [[9.927, 78.123], [9.93, 78.125], [9.936, 78.129]],
  },
  {
    id: 3,
    name: 'Route 3 - Periyar ↔ Anna Nagar',
    source: 'Periyar Bus Stand',
    destination: 'Anna Nagar',
    distance: '6.8 km',
    travelTime: '18 min',
    fare: '₹12',
    stops: 5,
    coords: [[9.923, 78.116], [9.919, 78.113], [9.915, 78.108]],
  },
  {
    id: 4,
    name: 'Route 4 - Mattuthavani ↔ Madurai Airport',
    source: 'Mattuthavani Bus Stand',
    destination: 'Madurai Airport',
    distance: '15.2 km',
    travelTime: '32 min',
    fare: '₹25',
    stops: 9,
    coords: [[9.931, 78.128], [9.935, 78.132], [9.94, 78.136]],
  },
];

const schedules = [
  { route: 'R1', time: '07:10', period: 'Morning', status: 'On time' },
  { route: 'R2', time: '12:20', period: 'Afternoon', status: 'Delayed 3 min' },
  { route: 'R3', time: '17:45', period: 'Evening', status: 'On time' },
  { route: 'R1', time: '18:35', period: 'Evening', status: 'On time' },
  { route: 'R2', time: '09:15', period: 'Morning', status: 'On time' },
  { route: 'R3', time: '14:00', period: 'Afternoon', status: 'Boarding' },
];

const notifications = [
  { title: 'Route change', message: 'Route via Goripalayam is temporarily rerouted for local festival traffic.', type: 'warning' },
  { title: 'Delay alert', message: 'Bus TN58 MDU 205 is running 4 minutes behind schedule near Teppakulam.', type: 'danger' },
  { title: 'Service update', message: 'Free Wi-Fi restored on all Madurai city express routes.', type: 'success' },
];

const busStops = ['Mattuthavani Bus Stand', 'Periyar Bus Stand', 'Anna Nagar', 'Goripalayam', 'Teppakulam', 'Thirupparankundram', 'Meenakshi Temple', 'Madurai Airport'];

const loadingScreen = document.getElementById('loadingScreen');
const themeToggle = document.getElementById('themeToggle');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const scrollTop = document.getElementById('scrollTop');
const routeForm = document.getElementById('routeForm');
const routeResults = document.getElementById('routeResults');
const recentSearches = document.getElementById('recentSearches');
const scheduleSearch = document.getElementById('scheduleSearch');
const scheduleList = document.getElementById('scheduleList');
const filterButtons = document.querySelectorAll('.filter-btn');
const notificationList = document.getElementById('notificationList');
const etaBus = document.getElementById('etaBus');
const etaStop = document.getElementById('etaStop');
const etaDisplay = document.getElementById('etaDisplay');
const occupancyList = document.getElementById('occupancyList');
const detailLocation = document.getElementById('detailLocation');
const detailSpeed = document.getElementById('detailSpeed');
const detailOccupancy = document.getElementById('detailOccupancy');
const detailNextStop = document.getElementById('detailNextStop');
const detailEta = document.getElementById('detailEta');

let selectedRouteId = 1;
let activeFilter = 'All';
let map;
let markers = [];
let routeLayer;
let currentTheme = localStorage.getItem('transit-theme') || 'modern-blue';

function init() {
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeSelection();
  initMap();
  renderRouteResults();
  renderRecentSearches();
  renderSchedules();
  renderNotifications();
  renderOccupancy();
  populateEtaControls();
  setupCounters();
  window.addEventListener('scroll', handleScroll);
  setTimeout(() => loadingScreen.classList.add('hidden'), 700);
  setInterval(simulateBusMovement, 2200);
  window.addEventListener('resize', () => map.invalidateSize());
}

function updateThemeSelection() {
  document.querySelectorAll('.theme-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.theme === currentTheme);
  });
}

document.querySelectorAll('.theme-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    currentTheme = chip.dataset.theme;
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('transit-theme', currentTheme);
    updateThemeSelection();
  });
});

menuToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

routeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const source = document.getElementById('sourceInput').value.trim();
  const destination = document.getElementById('destinationInput').value.trim();
  if (!source || !destination) return;
  const searchKey = `${source} → ${destination}`;
  addRecentSearch(searchKey);
  renderRecentSearches();
  renderRouteResults(source, destination);
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');
    activeFilter = button.dataset.filter;
    renderSchedules();
  });
});

scheduleSearch.addEventListener('input', renderSchedules);

etaBus.addEventListener('change', updateEta);
etaStop.addEventListener('change', updateEta);

function initMap() {
  map = L.map('map').setView([9.9252, 78.1198], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);

  renderBusMarkers();
}

function renderBusMarkers() {
  markers.forEach((marker) => marker.remove());
  markers = buses.map((bus) => {
    const marker = L.marker(bus.position, {
      icon: L.divIcon({
        html: `<div style="background:${bus.color};" class="marker-pin"></div>`,
        className: 'custom-marker',
        iconSize: [24, 24],
      }),
    }).addTo(map);

    marker.on('click', () => updateBusDetail(bus));
    return marker;
  });

  updateBusDetail(buses[0]);
}

function simulateBusMovement() {
  buses.forEach((bus) => {
    const shift = (Math.random() - 0.5) * 0.002;
    bus.position[0] += shift;
    bus.position[1] += shift * 0.8;
    bus.speed = Math.max(12, Math.min(35, bus.speed + (Math.random() - 0.5) * 4));
    bus.occupancy = Math.max(20, Math.min(95, bus.occupancy + Math.round((Math.random() - 0.5) * 8)));
    bus.eta = Math.max(2, bus.eta + Math.round((Math.random() - 0.5) * 2));
  });
  renderBusMarkers();
}

function updateBusDetail(bus) {
  detailLocation.textContent = `${bus.name} • Madurai`;
  detailSpeed.textContent = `${bus.speed} km/h`;
  detailOccupancy.textContent = `${getOccupancyLabel(bus.occupancy)} (${bus.occupancy}%)`;
  detailNextStop.textContent = bus.nextStop;
  detailEta.textContent = `${bus.eta} min`;
}

function renderRouteResults(source = 'Mattuthavani Bus Stand', destination = 'Periyar Bus Stand') {
  const filtered = routes.filter((route) => {
    const matchesSource = route.source.toLowerCase().includes(source.toLowerCase());
    const matchesDestination = route.destination.toLowerCase().includes(destination.toLowerCase());
    return matchesSource || matchesDestination || (!source && !destination);
  });

  if (!filtered.length) {
    routeResults.innerHTML = '<div class="route-card"><p>No route found. Try another connection.</p></div>';
    return;
  }

  routeResults.innerHTML = filtered
    .map((route) => {
      const isActive = route.id === selectedRouteId;
      return `
        <article class="route-card ${isActive ? 'active' : ''}" data-id="${route.id}">
          <div class="route-meta">
            <h3>${route.name}</h3>
            <span class="pill">${route.fare}</span>
          </div>
          <p>${route.source} → ${route.destination}</p>
          <div class="row">
            <span><i class="fas fa-route"></i> ${route.distance}</span>
            <span><i class="fas fa-clock"></i> ${route.travelTime}</span>
            <span><i class="fas fa-stop-circle"></i> ${route.stops} stops</span>
          </div>
          <div class="row">
            <button class="btn btn-secondary select-route" data-id="${route.id}">Highlight route</button>
          </div>
        </article>
      `;
    })
    .join('');

  document.querySelectorAll('.select-route').forEach((button) => {
    button.addEventListener('click', () => {
      selectedRouteId = Number(button.dataset.id);
      highlightRoute(selectedRouteId);
      renderRouteResults(source, destination);
    });
  });

  highlightRoute(selectedRouteId);
}

function highlightRoute(routeId) {
  const route = routes.find((item) => item.id === routeId);
  if (!route) return;
  if (routeLayer) map.removeLayer(routeLayer);
  routeLayer = L.polyline(route.coords, { color: '#35c4ff', weight: 5, opacity: 0.8 }).addTo(map);
  map.fitBounds(routeLayer.getBounds(), { padding: [40, 40] });
}

function addRecentSearch(searchKey) {
  const searches = JSON.parse(localStorage.getItem('transit-recent-searches') || '[]');
  const updated = [searchKey, ...searches.filter((item) => item !== searchKey)].slice(0, 4);
  localStorage.setItem('transit-recent-searches', JSON.stringify(updated));
}

function renderRecentSearches() {
  const searches = JSON.parse(localStorage.getItem('transit-recent-searches') || '[]');
  recentSearches.innerHTML = searches.length
    ? searches.map((item) => `<li>${item}</li>`).join('')
    : '<li>No recent searches yet.</li>';
}

function renderSchedules() {
  const searchTerm = scheduleSearch.value.toLowerCase();
  const filtered = schedules.filter((item) => {
    const matchesSearch = item.route.toLowerCase().includes(searchTerm);
    const matchesFilter = activeFilter === 'All' || item.period === activeFilter;
    return matchesSearch && matchesFilter;
  });

  scheduleList.innerHTML = filtered.length
    ? filtered
        .map(
          (item) => `
            <article class="schedule-card">
              <div class="row">
                <h3>Route ${item.route}</h3>
                <span class="pill">${item.status}</span>
              </div>
              <p>${item.period} departure • ${item.time}</p>
            </article>
          `
        )
        .join('')
    : '<div class="schedule-card"><p>No schedules match your search.</p></div>';
}

function renderNotifications() {
  notificationList.innerHTML = notifications
    .map(
      (item) => `
        <article class="notification-card">
          <div class="row">
            <h3>${item.title}</h3>
            <span class="pill">${item.type}</span>
          </div>
          <p>${item.message}</p>
        </article>
      `
    )
    .join('');
}

function populateEtaControls() {
  etaBus.innerHTML = buses.map((bus) => `<option value="${bus.id}">${bus.name}</option>`).join('');
  etaStop.innerHTML = busStops.map((stop) => `<option value="${stop}">${stop}</option>`).join('');
  updateEta();
}

function updateEta() {
  const bus = buses.find((item) => item.id === Number(etaBus.value));
  const stop = etaStop.value;
  const minutes = Math.max(3, bus.eta + (stop.length % 4));
  etaDisplay.textContent = `${bus.name} to ${stop} • arriving in ${minutes} minutes`;
}

function renderOccupancy() {
  occupancyList.innerHTML = buses
    .map((bus) => {
      const category = getOccupancyCategory(bus.occupancy);
      return `
        <article class="occupancy-card-item">
          <div class="row">
            <h3>${bus.name}</h3>
            <span class="pill">${getOccupancyLabel(bus.occupancy)}</span>
          </div>
          <div class="circular-indicator ${category}">${bus.occupancy}%</div>
          <div class="progress-bar">
            <div class="progress-fill ${category}" style="width:${bus.occupancy}%"></div>
          </div>
        </article>
      `;
    })
    .join('');
}

function getOccupancyCategory(value) {
  if (value < 45) return 'low';
  if (value < 75) return 'medium';
  return 'high';
}

function getOccupancyLabel(value) {
  return value < 45 ? 'Low' : value < 75 ? 'Medium' : 'High';
}

function setupCounters() {
  document.querySelectorAll('[data-count]').forEach((counter) => {
    const target = Number(counter.dataset.count);
    let start = 0;
    const duration = 1100;
    const startTime = performance.now();
    const tick = (time) => {
      const progress = Math.min((time - startTime) / duration, 1);
      const value = Math.floor(progress * target);
      counter.textContent = value.toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function handleScroll() {
  scrollTop.classList.toggle('show', window.scrollY > 460);
}

scrollTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

window.addEventListener('load', init);
