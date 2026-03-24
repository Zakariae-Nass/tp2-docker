import { useEffect, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import L from "leaflet";
import "leaflet.markercluster";

const COLORS = { N: "#3b82f6", S: "#ef4444", E: "#22c55e", W: "#f59e0b" };

const LABELS = { N: "Nord", S: "Sud", E: "Est", W: "Ouest" };

function clusterIcon(cluster) {
  const count = cluster.getChildCount();
  const size = count < 10 ? "small" : count < 100 ? "medium" : "large";
  return L.divIcon({
    html: `<div><span style="color:white;font-weight:bold;">${count}</span></div>`,
    className: `marker-cluster marker-cluster-${size}`,
    iconSize: L.point(40, 40),
  });
}

function ClusterLayer({ stations }) {
  const map = useMap();

  useEffect(() => {
    if (!stations.length) return;

    const group = L.markerClusterGroup({ maxClusterRadius: 40, iconCreateFunction: clusterIcon });

    stations.forEach((s) => {
      const color = COLORS[s.direction] || "#888";
      const icon = L.divIcon({
        className: "",
        html: `<div style="
          width:10px;height:10px;border-radius:50%;
          background:${color};
        "></div>`,
        iconSize: [10, 10],
        iconAnchor: [5, 5],
      });

      L.marker([s.location.coordinates[1], s.location.coordinates[0]], { icon })
        .bindPopup(`
          <strong>Station ${s.stationId}</strong><br/>
          Autoroute : I-${s.freeway}<br/>
          Direction : ${LABELS[s.direction] || s.direction}<br/>
          District : ${s.district}
        `)
        .addTo(group);
    });

    map.addLayer(group);
    return () => map.removeLayer(group);
  }, [map, stations]);

  return null;
}

function Legend() {
  return (
    <div style={{
      position: "absolute", bottom: 30, right: 10, zIndex: 1000,
      background: "white", padding: "10px 14px", borderRadius: 8,
      boxShadow: "0 2px 8px rgba(0,0,0,0.2)", fontSize: 13, lineHeight: "1.8",
    }}>
      <strong>Direction</strong>
      {Object.entries(COLORS).map(([dir, color]) => (
        <div key={dir} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
          {LABELS[dir]}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [stations, setStations] = useState([]);

  useEffect(() => {
    fetch("http://localhost:4000/api/stations")
      .then((r) => r.json())
      .then(setStations);
  }, []);

  return (
    <div style={{ height: "100vh", width: "100vw", position: "relative" }}>
      <MapContainer
        center={[33.95, -118.2]}
        zoom={11}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap contributors"
        />
        <ClusterLayer stations={stations} />
      </MapContainer>
      <Legend />
    </div>
  );
}
