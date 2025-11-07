/** map terdiri dari 2 layer
 * layer pertama = peta/map
 * layer kedua = marker
 * */

let map;
let markers = [];

// melakukan inisialisasi map / menampilkan map
function initMap() {
    // Clear existing map if it exists
    if (map) {
        map.remove();
    }
    
    // Clear existing markers
    markers.forEach(marker => {
        if (map) map.removeLayer(marker);
    });
    markers = [];

    map = L.map("map").setView([-6.2, 106.8], 13);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
   
    renderMapMarkers();
}

//menambahkan marker
function renderMapMarkers() {
    if (!map) return;

    // Clear existing markers
    markers.forEach(marker => {
        map.removeLayer(marker);
    });
    markers = [];

    reports.forEach((r) => {
        if (r.coordinates && r.coordinates.lat && r.coordinates.lng) {
            const marker = L.marker([r.coordinates.lat, r.coordinates.lng])
                .addTo(map)
                .bindPopup(`
                    <b>${r.title}</b><br>
                    <i>${CATEGORY_TEXT[r.category]}</i><br>
                    Status: ${STATUS_TEXT[r.status]}
                `);
            
            markers.push(marker);
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initMap();
});