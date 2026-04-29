import React, { useState } from 'react';
import { View, FlatList, TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { Audio } from 'expo-av';
import { BACKEND_IP, BACKEND_PORT } from '../config';

export default function VoicePlayer({ notes }) {
  const [sound, setSound] = useState(null);
  const [playingId, setPlayingId] = useState(null);

  async function playAudio(id, url) {
    // Fix URL: replace localhost or 127.0.0.1 with actual backend IP
    let fixedUrl = url
      .replace('http://localhost:5000', `http://${BACKEND_IP}:${BACKEND_PORT}`)
      .replace('http://10.167.67.88:5000', `http://${BACKEND_IP}:${BACKEND_PORT}`);
    
    console.log('Playing URL:', fixedUrl);
    
    if (sound) {
      await sound.unloadAsync();
      setSound(null);
      setPlayingId(null);
    }
    try {
      const { sound: newSound } = await Audio.Sound.createAsync({ uri: fixedUrl });
      setSound(newSound);
      setPlayingId(id);
      await newSound.playAsync();
      newSound.setOnPlaybackStatusUpdate(status => {
        if (status.didJustFinish) {
          setPlayingId(null);
          setSound(null);
        }
      });
    } catch (err) {
      console.error('Play error:', err);
      Alert.alert('Error', 'Cannot play audio: ' + err.message);
    }
  }

  if (!notes.length) return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>No voice notes nearby</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        horizontal
        data={notes}
        keyExtractor={item => item._id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.time}>{new Date(item.createdAt).toLocaleTimeString()}</Text>
            <TouchableOpacity
              style={[styles.playBtn, playingId === item._id && styles.playing]}
              onPress={() => playAudio(item._id, item.audioUrl)}
            >
              <Text style={styles.playText}>
                {playingId === item._id ? '⏸️ Playing' : '▶️ Play'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 10 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', bottom: 20, left: 0, right: 0, height: 100 },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 12,
    marginHorizontal: 6,
    width: 140,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  time: { fontSize: 11, color: '#666', textAlign: 'center', marginBottom: 8 },
  playBtn: { backgroundColor: '#4CAF50', borderRadius: 20, paddingVertical: 8, alignItems: 'center' },
  playing: { backgroundColor: '#ff9800' },
  playText: { color: 'white', fontWeight: 'bold' },
  empty: { position: 'absolute', bottom: 30, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 20, padding: 10 },
  emptyText: { color: 'white' }
});