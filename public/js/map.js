if(typeof listingCoordinates!=="undefined" && Array.isArray(listingCoordinates) && listingCoordinates.length===2 && document.getElementById("map") && typeof L!=="undefined"){
const [longitude, latitude] = listingCoordinates;

const map = L.map("map").setView([latitude, longitude], 9);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

L.marker([latitude, longitude])
    .addTo(map)
    .bindPopup("This is the listing location.")
    .openPopup();
}