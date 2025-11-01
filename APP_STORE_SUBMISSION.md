# App Store Submission Guide

Complete guide for submitting your app to the Apple App Store and Google Play Store.

## Prerequisites

### For iOS (Apple App Store):
1. **Apple Developer Account** - $99/year subscription
   - Sign up at [developer.apple.com](https://developer.apple.com)
   - Enable 2-factor authentication
2. **Xcode** (optional, but helpful) - Download from Mac App Store
3. **Apple ID** with access to App Store Connect

### For Android (Google Play):
1. **Google Play Developer Account** - $25 one-time fee
   - Sign up at [play.google.com/console](https://play.google.com/console)
2. **Google Account** with access to Play Console

## Quick Start

### 1. Install EAS CLI

**Recommended: Use npm for global installation** (Bun may have compatibility issues with global packages):

```bash
npm install -g eas-cli
```

Or using yarn:
```bash
yarn global add eas-cli
```

**Note:** If you prefer to use Bun, try:
```bash
bun install -g eas-cli
```

However, if you encounter a 404 error with Bun, use npm instead as it's more reliable for global CLI tools.

### 2. Login to Expo

```bash
eas login
```

Create an account at [expo.dev](https://expo.dev) if you don't have one.

### 3. Configure Your Project

```bash
eas build:configure
```

This creates an `eas.json` file with build configurations.

---

## iOS App Store Submission

### Step 1: Configure iOS Settings

Your `app.json` already has iOS configuration:
- Bundle Identifier: `app.rork.lock-screen-sticky-notes-770xfeto`
- Version: `1.1.0`

Make sure your app icon meets requirements:
- **Icon**: 1024x1024px PNG (no transparency)
- Currently using: `./assets/images/StickyIcon.png`

### Step 2: Configure EAS Build

After running `eas build:configure`, your `eas.json` will include iOS build profiles. You may need to customize it:

```json
{
  "build": {
    "production": {
      "ios": {
        "buildConfiguration": "Release"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@example.com",
        "ascAppId": "your-app-id",
        "appleTeamId": "your-team-id"
      }
    }
  }
}
```

### Step 3: Build iOS App

#### Cloud Build (Recommended - No setup required)

```bash
eas build --platform ios --profile production
```

This builds your app in Expo's cloud infrastructure. No additional tools needed.

#### Local Build (Requires additional setup)

To build locally on your Mac, you need additional tools:

**Prerequisites:**
1. **Xcode** (from Mac App Store)
2. **Fastlane** - Install via Ruby:
   ```bash
   sudo gem install fastlane -NV
   ```
3. **CocoaPods** - Install via Ruby:
   ```bash
   sudo gem install cocoapods
   ```
4. **Xcode Command Line Tools**:
   ```bash
   xcode-select --install
   ```

**Verify installations:**
```bash
fastlane --version
pod --version
```

**Then build locally:**
```bash
eas build --platform ios --profile production --local
```

**Note:** Local builds are faster but require a Mac with Xcode installed. Cloud builds are recommended for most users as they don't require any setup.

**Build Time:** 
- Cloud builds: 10-30 minutes
- Local builds: 5-15 minutes (depending on your Mac)

#### Troubleshooting: "folly/coro/Coroutine.h file not found" Error

If you encounter this error during iOS builds, a fix has been applied to your project. The `plugins/with-disable-folly-coroutines.js` plugin automatically disables Folly coroutines during the build process.

**If the error persists:**

1. **Option 1: Temporarily disable New Architecture** (Quick fix)
   
   In `app.json`, change:
   ```json
   "newArchEnabled": true,
   ```
   to:
   ```json
   "newArchEnabled": false,
   ```
   
   Then rebuild. Note: You'll need to re-enable it later if you need new architecture features.

2. **Option 2: Verify the plugin is loaded**
   
   Make sure `./plugins/with-disable-folly-coroutines.js` is in your `app.json` plugins array.

### Step 4: Submit to App Store

#### Option A: Automatic Submission (Recommended)

```bash
eas submit --platform ios
```

This will:
1. Upload your build to App Store Connect
2. Create or update your app listing
3. Submit for review (optional)

You'll need to provide:
- Apple ID credentials
- App-specific password (if 2FA is enabled)
- Team ID (found in Apple Developer account)

#### Option B: Manual Submission

1. **Download the build**:
   ```bash
   eas build:list --platform ios
   eas build:download [build-id]
   ```

2. **Upload via App Store Connect**:
   - Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
   - Select your app
   - Go to "TestFlight" or "App Store" tab
   - Click "+" to add new build
   - Upload the `.ipa` file or use Transporter app

### Step 5: App Store Listing

In App Store Connect, complete:

1. **App Information**:
   - Name: "Sticky Notes Clone" (or your preferred name)
   - Category: Productivity / Utilities
   - Age Rating
   - Privacy Policy URL (required)

2. **Pricing**:
   - Price tier (Free or paid)
   - Availability countries

3. **App Store Listing**:
   - Screenshots (required):
     - iPhone: 6.5" (iPhone 14 Pro Max): 1290x2796px
     - iPhone: 5.5" (iPhone 8 Plus): 1242x2208px
     - iPad Pro 12.9": 2048x2732px
   - Description (up to 4000 characters)
   - Keywords (up to 100 characters)
   - Support URL
   - Marketing URL (optional)

4. **Version Information**:
   - "What's New" description
   - Screenshots
   - Preview video (optional)

5. **App Review Information**:
   - Contact information
   - Demo account credentials (if needed)
   - Notes for reviewer

### Step 6: Submit for Review

1. In App Store Connect, click "Submit for Review"
2. Answer export compliance questions
3. Wait for review (typically 24-48 hours)

---

## Android (Google Play) Submission

### Step 1: Configure Android Settings

Your `app.json` already has Android configuration:
- Package Name: `app.rork.lock_screen_sticky_notes_770xfeto`
- Version: `1.1.0`
- Adaptive Icon configured

### Step 2: Build Android App

```bash
eas build --platform android --profile production
```

**Options:**
- `--profile production` - Production build (default)
- `--profile preview` - Preview/test build
- `--local` - Build locally (requires Android Studio)

**Build Time:** 10-30 minutes (cloud builds)

### Step 3: Create App in Play Console

1. Go to [play.google.com/console](https://play.google.com/console)
2. Click "Create app"
3. Fill in:
   - App name: "Sticky Notes Clone"
   - Default language
   - App or game
   - Free or paid
   - Declarations (content rating, data safety, etc.)

### Step 4: Submit to Google Play

#### Option A: Automatic Submission

```bash
eas submit --platform android
```

You'll need:
- Google Play service account JSON key
- OR Google credentials with Play Console access

#### Option B: Manual Submission

1. **Download the build**:
   ```bash
   eas build:list --platform android
   eas build:download [build-id]
   ```

2. **Upload via Play Console**:
   - Go to Play Console → Your app
   - Navigate to "Production" → "Create new release"
   - Upload the `.aab` (Android App Bundle) file
   - Or upload `.apk` file

### Step 5: Google Play Listing

Complete these sections in Play Console:

1. **Store Listing**:
   - App name (50 characters max)
   - Short description (80 characters max)
   - Full description (4000 characters max)
   - Screenshots (required):
     - Phone: At least 2, max 8 (16:9 or 9:16)
     - Tablet: At least 2, max 8 (recommended)
   - Feature graphic: 1024x500px
   - Icon: 512x512px
   - App category
   - Contact details

2. **Content Rating**:
   - Complete questionnaire
   - Get rating certificate

3. **Data Safety**:
   - Declare data collection and sharing practices
   - Privacy policy URL (required)

4. **Target Audience**:
   - Age groups
   - Content guidelines

5. **App Access**:
   - Pricing and distribution
   - Countries/regions

### Step 6: Review and Release

1. Complete all required sections
2. Review warnings and errors
3. Click "Review release"
4. Submit for review (typically 1-7 days)

---

## Tips and Best Practices

### Before Submitting

1. **Test thoroughly**:
   ```bash
   # Test on real devices
   eas build --profile preview --platform ios
   eas build --profile preview --platform android
   ```

2. **Update version numbers**:
   - Update `version` in `app.json`
   - Update `buildNumber` (iOS) or `versionCode` (Android)

3. **Prepare assets**:
   - High-quality screenshots
   - App icon (1024x1024px for iOS, 512x512px for Android)
   - Feature graphic (Android)
   - Preview videos (optional but recommended)

4. **Privacy Policy**:
   - Required for both stores
   - Host on a public URL
   - Update in `app.json` or app settings

### Common Issues

**iOS:**
- **Build failures**: Check bundle identifier matches App Store Connect
- **Missing capabilities**: Add required permissions in `app.json` → `ios`
- **Icon issues**: Ensure 1024x1024px PNG without transparency

**Android:**
- **Package name conflicts**: Must be unique across Google Play
- **Version code**: Must increment with each release
- **Signing**: EAS handles this automatically

### Updating Your App

For subsequent releases:

1. **Update version** in `app.json`:
   ```json
   {
     "expo": {
       "version": "1.2.0",
       "ios": {
         "buildNumber": "2"
       },
       "android": {
         "versionCode": 2
       }
     }
   }
   ```

2. **Build new version**:
   ```bash
   eas build --platform ios --profile production
   eas build --platform android --profile production
   ```

3. **Submit update**:
   ```bash
   eas submit --platform ios
   eas submit --platform android
   ```

---

## Resources

- [Expo EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [Expo EAS Submit Documentation](https://docs.expo.dev/submit/introduction/)
- [Apple App Store Connect](https://appstoreconnect.apple.com)
- [Google Play Console](https://play.google.com/console)
- [Expo App Store Deployment Guide](https://docs.expo.dev/submit/ios/)
- [Expo Google Play Deployment Guide](https://docs.expo.dev/submit/android/)

---

## Need Help?

- **EAS Build Issues**: Check [Expo's troubleshooting guide](https://docs.expo.dev/build/troubleshooting/)
- **App Store Review**: See [Apple's review guidelines](https://developer.apple.com/app-store/review/guidelines/)
- **Play Store Review**: See [Google's policy center](https://play.google.com/about/developer-content-policy/)

