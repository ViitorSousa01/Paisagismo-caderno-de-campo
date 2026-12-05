import { Capacitor } from '@capacitor/core'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Geolocation } from '@capacitor/geolocation'
import { Haptics, ImpactStyle } from '@capacitor/haptics'
import { Share } from '@capacitor/share'

export const isNativeAndroid = () =>
  Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android'

export type FieldLocation = {
  latitude: number
  longitude: number
  accuracy: number
  capturedAt: string
}

/** Requests location only after an explicit user action. No background tracking. */
export async function captureFieldLocation(): Promise<FieldLocation> {
  let permission = await Geolocation.checkPermissions()
  if (permission.location !== 'granted' && permission.coarseLocation !== 'granted') {
    permission = await Geolocation.requestPermissions()
  }
  if (permission.location !== 'granted' && permission.coarseLocation !== 'granted') {
    throw new Error('Permissão de localização não concedida.')
  }
  const position = await Geolocation.getCurrentPosition({
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 30000
  })
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracy: position.coords.accuracy,
    capturedAt: new Date(position.timestamp).toISOString()
  }
}

/** Opens the camera after the user chooses to attach a field photo. */
export async function captureFieldPhoto() {
  let permission = await Camera.checkPermissions()
  if (permission.camera !== 'granted') permission = await Camera.requestPermissions()
  if (permission.camera !== 'granted') throw new Error('Permissão da câmera não concedida.')
  return Camera.getPhoto({
    source: CameraSource.Camera,
    resultType: CameraResultType.DataUrl,
    quality: 65,
    width: 1280,
    height: 1280,
    correctOrientation: true,
    saveToGallery: false
  })
}

export async function shareFieldReport(title: string, text: string) {
  return Share.share({ title, text, dialogTitle: 'Compartilhar relatório VerdeOS' })
}

export async function confirmFieldAction() {
  if (Capacitor.isNativePlatform()) {
    await Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined)
  }
}
