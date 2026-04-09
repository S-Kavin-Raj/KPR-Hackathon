import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import '../styles/Map.css';

/**
 * MapComponent - Shows current location and incident markers
 * Features:
 * - Current user location (blue marker)
 * - Accident locations (red markers)
 * - Nearby hospitals (green markers)
 * - Nearby police stations (orange markers)
 */
export const MapComponent = ({ currentLocation, incidents, hospitals = [], police = [] }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) return;

    // Create map
    const map = L.map(mapRef.current).setView(
      currentLocation ? [currentLocation.lat, currentLocation.lng] : [40.7128, -74.006],
      13
    );

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
    };
  }, []);

  // Update current location marker
  useEffect(() => {
    if (!mapInstanceRef.current || !currentLocation) return;

    // Remove old marker
    if (markersRef.current.current) {
      mapInstanceRef.current.removeLayer(markersRef.current.current);
    }

    // Add user location marker
    const userMarker = L.circleMarker([currentLocation.lat, currentLocation.lng], {
      radius: 8,
      fillColor: '#2196F3',
      color: '#fff',
      weight: 3,
      opacity: 1,
      fillOpacity: 0.8,
    })
      .addTo(mapInstanceRef.current)
      .bindPopup('<b>Your Location</b><br/>You are here');

    markersRef.current.current = userMarker;

    // Center map on current location
    mapInstanceRef.current.setView([currentLocation.lat, currentLocation.lng], 13);
  }, [currentLocation]);

  // Update incident markers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Remove old incident markers
    Object.keys(markersRef.current).forEach((key) => {
      if (key.startsWith('incident_')) {
        mapInstanceRef.current.removeLayer(markersRef.current[key]);
        delete markersRef.current[key];
      }
    });

    // Add incident markers
    incidents.forEach((incident) => {
      const icon = L.divIcon({
        html: `<div class="incident-marker incident-${incident.severity}">
          <span class="incident-icon">🚨</span>
        </div>`,
        className: '',
        iconSize: [40, 40],
        popupAnchor: [0, -20],
      });

      const marker = L.marker([incident.location.lat, incident.location.lng], { icon })
        .addTo(mapInstanceRef.current)
        .bindPopup(
          `<b>Incident: ${incident.id}</b><br/>
          Severity: ${incident.severity}<br/>
          Status: ${incident.status}<br/>
          Time: ${new Date(incident.created_at).toLocaleTimeString()}`
        );

      markersRef.current[`incident_${incident.id}`] = marker;
    });
  }, [incidents]);

  // Update hospital markers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Remove old hospital markers
    Object.keys(markersRef.current).forEach((key) => {
      if (key.startsWith('hospital_')) {
        mapInstanceRef.current.removeLayer(markersRef.current[key]);
        delete markersRef.current[key];
      }
    });

    // Add hospital markers
    hospitals.forEach((hospital) => {
      const icon = L.divIcon({
        html: `<div class="facility-marker hospital-marker">
          <span class="facility-icon">🏥</span>
        </div>`,
        className: '',
        iconSize: [35, 35],
        popupAnchor: [0, -17],
      });

      const marker = L.marker([hospital.lat, hospital.lng], { icon })
        .addTo(mapInstanceRef.current)
        .bindPopup(
          `<b>${hospital.name}</b><br/>
          Beds: ${hospital.beds_available}/${hospital.beds_available + 5}<br/>
          Contact: ${hospital.contact}`
        );

      markersRef.current[`hospital_${hospital.id}`] = marker;
    });
  }, [hospitals]);

  // Update police markers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Remove old police markers
    Object.keys(markersRef.current).forEach((key) => {
      if (key.startsWith('police_')) {
        mapInstanceRef.current.removeLayer(markersRef.current[key]);
        delete markersRef.current[key];
      }
    });

    // Add police markers
    police.forEach((station) => {
      const icon = L.divIcon({
        html: `<div class="facility-marker police-marker">
          <span class="facility-icon">🚓</span>
        </div>`,
        className: '',
        iconSize: [35, 35],
        popupAnchor: [0, -17],
      });

      const marker = L.marker([station.lat, station.lng], { icon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`<b>${station.name}</b><br/>Contact: ${station.contact}`);

      markersRef.current[`police_${station.id}`] = marker;
    });
  }, [police]);

  return (
    <div className="map-container">
      <div id="map" ref={mapRef} className="map-element" />
      <div className="map-legend">
        <div className="legend-item">
          <span className="legend-icon" style={{ color: '#2196F3' }}>●</span>
          <span>Your Location</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon" style={{ color: '#d32f2f' }}>●</span>
          <span>Incident</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon" style={{ color: '#4caf50' }}>●</span>
          <span>Hospital</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon" style={{ color: '#ff9800' }}>●</span>
          <span>Police</span>
        </div>
      </div>
    </div>
  );
};

export default MapComponent;
