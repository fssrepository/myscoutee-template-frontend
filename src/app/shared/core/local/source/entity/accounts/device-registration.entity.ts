export interface DeviceRegistrationRecord {
  deviceId: string;
  platform: 'web-pwa' | 'web-browser' | 'huawei-native' | 'ios-native';
  notificationsEnabled: boolean;
  registeredAtIso: string;
  lastSeenAtIso: string;
}
