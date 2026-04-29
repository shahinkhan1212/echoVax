import React, { useState } from 'react';
import { View, Button, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { Audio } from 'expo-av';

const API_BASE = 'http://10.167.67.88:5000/api/voice';

export default function RecordVoice({ location, onUpload }) {
  const [recording, setRecording] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function startRecording() {
    const { granted } = await Audio.requestPermissionsAsync();
    if (!granted) return Alert.alert('Permission needed', 'Microphone required');
    await Audio.setAudioModeAsync({ allowsRecordingIOS: true });
    const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    setRecording(recording);
  }

  async function stopRecording() {
    setUploading(true);
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    const formData = new FormData();
    formData.append('audio', { uri, name: 'voice.m4a', type: 'audio/m4a' });
    formData.append('latitude', location.latitude.toString());
    formData.append('longitude', location.longitude.toString());

    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.ok) {
        Alert.alert('Success', 'Voice note shared');
        onUpload?.();
      } else {
        Alert.alert('Error', 'Upload failed');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error');
    } finally {
      setUploading(false);
      setRecording(null);
    }
  }

  return (
    <View style={styles.container}>
      {uploading ? (
        <ActivityIndicator size="large" color="#4CAF50" />
      ) : (
        <Button
          title={recording ? '⏹️ Stop' : '🎙️ Record'}
          onPress={recording ? stopRecording : startRecording}
          color={recording ? '#f44336' : '#2196F3'}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 80,
    alignSelf: 'center',
    backgroundColor: 'white',
    borderRadius: 30,
    paddingHorizontal: 12,
    elevation: 5,
  }
});