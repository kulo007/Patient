import { Linking, Platform } from 'react-native';

export const externalIntegrations = {
  makePhoneCall: async (phoneNumber: string) => {
    const url = `tel:${phoneNumber}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      throw new Error(`Device cannot initiate call to ${phoneNumber}`);
    }
  },

  openMapsNavigation: async (latitude: number, longitude: number, label: string) => {
    const scheme = Platform.select({
      ios: 'maps:0,0?q=',
      android: 'geo:0,0?q=',
    });
    const latLng = `${latitude},${longitude}`;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`,
    });

    if (url && (await Linking.canOpenURL(url))) {
      await Linking.openURL(url);
    } else {
      const webUrl = `https://www.google.com/maps/search/?api=1&query=${latLng}`;
      await Linking.openURL(webUrl);
    }
  },
};
