import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Easing,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
  Alert,
  Button,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";

const { width, height } = Dimensions.get("window");

// Separate Camera Component
type CameraModalProps = {
  visible: boolean;
  onClose: () => void;
  onPhotoTaken: (photo: any) => void;
};

export default function CameraModal({
  visible,
  onClose,
  onPhotoTaken,
}: CameraModalProps) {
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);

  async function handleTakePhoto() {
    if (cameraRef.current && !isTakingPhoto) {
      setIsTakingPhoto(true);
      try {
        // @ts-ignore - takePictureAsync exists on cameraRef
        const photo = await cameraRef.current.takePictureAsync();
        Alert.alert("Login", "Photo taken successfully!");
        onPhotoTaken(photo);
        onClose();
      } catch (e) {
        Alert.alert("Error", "Failed to take photo.");
      } finally {
        setIsTakingPhoto(false);
      }
    }
  }

  function toggleCameraFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  if (!permission) {
    // Camera permissions are still loading.
    return (
      <Modal visible={visible} animationType="slide">
        <View style={cameraStyles.container}>
          <Text style={cameraStyles.message}>
            Loading camera permissions...
          </Text>
        </View>
      </Modal>
    );
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <Modal visible={visible} animationType="slide">
        <View style={cameraStyles.container}>
          <Text style={cameraStyles.message}>
            We need your permission to show the camera
          </Text>
          <Button onPress={requestPermission} title="Grant Permission" />
          <TouchableOpacity style={cameraStyles.button} onPress={onClose}>
            <Text style={cameraStyles.text}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1 }}>
        <CameraView
          ref={cameraRef}
          style={cameraStyles.camera}
          facing={facing}
        />
        <View style={cameraStyles.buttonContainer}>
          <TouchableOpacity
            style={cameraStyles.button}
            onPress={toggleCameraFacing}
          >
            <Text style={cameraStyles.text}>Flip</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[cameraStyles.button, cameraStyles.captureButton]}
            onPress={handleTakePhoto}
            disabled={isTakingPhoto}
          >
            <Text style={cameraStyles.text}>
              {isTakingPhoto ? "Capturing..." : "Capture"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={cameraStyles.button} onPress={onClose}>
            <Text style={cameraStyles.text}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const cameraStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black",
  },
  message: {
    textAlign: "center",
    paddingBottom: 10,
    color: "white",
    fontSize: 18,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    position: "absolute",
    bottom: 40,
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.7)",
    width: "100%",
    padding: 20,
    justifyContent: "space-between",
    alignItems: "center",
  },
  button: {
    padding: 15,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  captureButton: {
    backgroundColor: "#ff00cc",
    paddingHorizontal: 30,
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
});
