import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import RecordVoice from './components/RecordVoice';
import VoicePlayer from './components/VoicePlayer';

// 🔁 Replace with your backend IP (same WiFi)
const API_BASE = 'http://10.167.67.88:5000/api/voice';

export default function App() {
  const [location, setLocation] = useState(null);
  const [nearbyNotes, setNearbyNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNearbyNotes = useCallback(async (lat, lng) => {
    try {
      const res = await fetch(`${API_BASE}/nearby?lat=${lat}&lng=${lng}`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      // ✅ Ensure data is always an array
      if (Array.isArray(data)) {
        setNearbyNotes(data);
      } else {
        console.error('Expected array, got:', data);
        setNearbyNotes([]);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      Alert.alert('Error', 'Failed to load voice notes');
      setNearbyNotes([]); // ✅ Fallback to empty array
    }
  }, []);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Location access required');
        setLoading(false);
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
      await fetchNearbyNotes(loc.coords.latitude, loc.coords.longitude);
      setLoading(false);
    })();
  }, [fetchNearbyNotes]);

  const handleUpload = () => {
    if (location) {
      fetchNearbyNotes(location.latitude, location.longitude);
    }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;
  if (!location) return <View style={styles.center}><ActivityIndicator size="large" /></View>;

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation
        showsMyLocationButton
      >
        {/* ✅ Safe check before mapping */}
        {Array.isArray(nearbyNotes) && nearbyNotes.map(note => (
          <Marker
            key={note._id}
            coordinate={{ latitude: note.latitude, longitude: note.longitude }}
            title="🗣️ Voice Note"
            description={`${new Date(note.createdAt).toLocaleString()}`}
          />
        ))}
      </MapView>
      <RecordVoice location={location} onUpload={handleUpload} />
      <VoicePlayer notes={nearbyNotes} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});