# DIGI-Teens

A digital education system focused on promoting digital wellbeing in Italian schools. Through a dedicated teacher application, educators can design personalized learning paths by selecting from a range of structured activities, while students engage with them through a separate interactive application enhanced with gamification elements. Both applications support classroom discussion and critical reflection by providing results, theoretical insights, and practical guidance to stimulate collective dialogue. This repository is focused on the student application.

---

## 📌 Overview

This project is composed of two independent applications that operate synchronously within a unified system architecture, sharing a common Firebase Realtime Database.

The system is designed to:

- Enable teachers to plan and customize digital wellbeing learning paths by selecting activities organized into topics and modules  
- Allow students to complete assigned activities through a dedicated interactive application enhanced with gamification elements  
- Synchronize activity planning, execution, and results in real time between teacher and student applications

---

## 🏗 System Architecture

### High-Level Description

The system consists of:

- **Teacher Application** – Allows educators to design and configure personalized digital wellbeing learning paths by selecting activities organized into topics and modules, choosing cooperative or competitive modes, and monitoring student progress and results. Everything about the teacher application is available in [this repository](https://github.com/digiteens/digiteens-teachers).

- **Student Application** – Enables students to complete assigned activities in an interactive and gamified environment, view their results, and engage in structured reflection supported by classroom discussion.

- **Firebase Realtime Database** – Serves as the shared persistence layer that stores activities, planning configurations, results, user data, class information, and gamification-related elements, ensuring real-time synchronization between both applications. Everything about the database configuration is available in [this repository](https://github.com/digiteens/digiteens-shared-data).

---

### How It Works

1. The teacher creates and configures a learning path using the Teacher Application, selecting activities and defining their execution mode.

2. The configured activities are saved to the Firebase Realtime Database, making them immediately available to the Student Application.

3. Students access and complete the assigned activities through the Student Application. Upon completion, results and related data are stored in the database.

4. The Teacher Application retrieves updated results and progress data from the database, enabling monitoring, discussion, and reflection in the classroom. Synchronization between applications occurs through real-time database updates.

```
+-------------+        +-------------+
|   Student   |        |   Teacher   |
| Application |        | Application |
+-------------+        +-------------+
        \                    /
         \                  /
          \                /
           +--------------+
           |   Firebase   |
           |   Database   |
           +--------------+
```

You can find more details about the Teacher Application at this link: [Teacher Application](https://github.com/digiteens/digiteens-teachers).
You can find more details about the Firebase Database at this link: [Firebase Database](https://github.com/digiteens/digiteens-shared-data).

---

# Student Mobile Application

The Student Mobile Application is the interactive component of the digital wellbeing education system designed for classroom use. It enables students to engage with the learning paths created by their teacher, complete structured activities, and reflect on their results within a gamified environment.

---

## 📱 Application Overview

The application is structured around three main tabs:

### 🏠 Main Tab – Learning Path

Students can:

- View the learning path assigned by the teacher
- Explore activities organized by module and topic
- Access open activities and complete them
- View results for completed activities when available

Activities vary significantly in format and interaction style. They may include:

- Open-ended or multiple-choice questions
- Narrative-based interactive adventures
- Goal-oriented checklists
- Reflective diary entries

Result pages adapt dynamically depending on the activity type and may include:

- Class statistics
- Personal performance summaries
- Word clouds
- Visual data representations
- Theoretical insight “pills” providing key digital wellbeing concepts and reflection prompts

---

### 👥 Class Tab

Students can view a class overview featuring customized avatars of classmates. This section reinforces community and collective engagement.

---

### 👤 Profile Tab

Students can:

- View personal profile information
- Log out
- See earned badges
- Access the in-app shop

The shop allows students to:

- Customize their avatar
- Purchase new avatar elements
- Use in-game currency earned by participating in activities

---

### ⚙️ Sidebar & Settings

A slide-out sidebar provides quick access to:

- Light / Dark mode toggle
- Sound activation or deactivation

---

### 🔐 Authentication

Non-authenticated users can only access the login screen. Full functionality is available only after successful authentication via Firebase Authentication.

---

## 🖼 Screenshots

<p align="center">
  <img src="screenshots/screen1.png" width="30%" />
  <img src="screenshots/screen2.png" width="30%" />
  <img src="screenshots/screen3.png" width="30%" />
</p>

## 🎯 Purpose

This application is responsible for:

- Fetching assigned learning paths and activities from Firebase Realtime Database
- Managing user interaction with activities and submitting results in real time
- Handling gamification features such as badges, virtual currency, and avatar customization
- Synchronizing user progress and results with the shared backend infrastructure

---

## 🧩 Technology Stack

- **Language:** JavaScript
- **Framework:** React Native
- **Platform:** Mobile (Expo)
- **Backend / Database:** Firebase Realtime Database
- **Authentication:** Firebase Authentication
- **Package Manager:** npm
- **Runtime:** Node.js

---

## 📂 Project Structure

```
student-mobile/
│
├── app/                          # Expo Router screens & navigation
│   ├── _layout.tsx              # Root layout with tab navigation
│   ├── quest.tsx                # Quest/Activity listing screen
│   ├── shop.tsx                 # Shop/Marketplace screen
│   ├── sign-in.tsx              # Login screen
│   ├── (app)/                   # Group layout for authenticated screens
│   │   ├── _layout.tsx          # Layout for tab navigation
│   │   ├── index.tsx            # Home/Learning path screen
│   │   ├── class.tsx            # Class overview with avatars
│   │   └── profile.tsx          # User profile & settings
│   └── activityScreens/         # Activity-specific screens
│       ├── activity.tsx         # Activity display & interaction
│       └── results.tsx          # Activity results & feedback
│
├── assets/                       # Static resources
│   ├── fonts/                   # Custom font files
│   ├── images/                  # App images & icons
│   └── IconDigiteens.icon/      # App icon assets
│
├── components/                   # Reusable React Native components
│   ├── ActivityPresentationCard.js       # Activity cards
│   ├── BingoActivity.js                  # Bingo game component
│   ├── ForestActivity.js                 # Forest game component
│   ├── QuestionarioActivity.js           # Questionnaire component
│   ├── RiflessioneActivity.js            # Reflection component
│   ├── StoryGameActivity.js              # Story game component
│   ├── BadgeCard.js                      # Badge display
│   ├── StudentCard.js                    # Student profile card
│   ├── shopAvatar.js & shopSfondi.js     # Shop items
│   ├── usePubSub.js                      # Pub/Sub logic
│   └── uiElements/                       # Basic UI components
│
├── constants/                    # App-wide constants
│   ├── Colors.ts                # Color palette & theme
│   └── Styles.ts                # Global style definitions
│
├── context/                      # React Context & state management
│   └── ctx.tsx                  # Global app context
│
├── firebase/                     # Firebase integration
│   └── firebaseConfig.js        # Firebase initialization & config
│
├── hooks/                        # Custom React hooks
│   ├── useColorScheme.ts
│   ├── useColorScheme.web.ts
│   └── useThemeColor.ts
│
├── scripts/                      # Utility scripts
│   └── reset-project.js         # Project reset script
│
├── screenshots/                  # App screenshots for documentation
│
├── package.json                  # Node dependencies
├── app.json                      # Expo configuration
├── eas.json                      # Expo Application Services config
├── tsconfig.json                 # TypeScript configuration
├── babel.config.js               # Babel configuration
└── metro.config.js               # Metro bundler configuration
```

### Directory Descriptions

- **app/** - Expo Router file-based routing. Screens organized by navigation flow with tab structure
- **components/** - Reusable components for activities, UI elements, and interactive game modules
- **constants/** - Centralized color schemes, typography, and styling rules
- **context/** - Global state management using React Context API
- **firebase/** - Firebase Realtime Database and Authentication configuration
- **hooks/** - Custom React hooks for theme, color schemes, and app logic
- **assets/** - Images, fonts, and icon resources

---

## ⚙️ Environment Configuration

Create a `.env` file in the root of this subproject and add:

```
FIREBASE_API_KEY=<your_api_key>
FIREBASE_AUTH_DOMAIN=<your_project>.firebaseapp.com
FIREBASE_DATABASE_URL=https://<your_project>.firebaseio.com
FIREBASE_PROJECT_ID=<your_project_id>
FIREBASE_STORAGE_BUCKET=<your_project>.appspot.com
FIREBASE_MESSAGING_SENDER_ID=<messaging_sender_id>
FIREBASE_APP_ID=<app_id>
```

Ensure these values match your Firebase project configuration.

---

# 🧪 Development Mode

## 📋 Requirements

- **Node.js >= 18.x** (LTS recommended)
- **npm >= 8.x** (or compatible package manager)
- **Firebase project** configured with Realtime Database and Authentication
- **Expo CLI** (installed via `npm install -g expo-cli` or use `npx expo`)
- **.env file** with Firebase credentials (see [Environment Configuration](#-environment-configuration) section)

---

## 🔧 Installation

1. **Navigate to the student-mobile directory:**

```bash
cd student-mobile
```

2. **Install dependencies:**

```bash
npm install
```

3. **Configure environment variables** (see [Environment Configuration](#-environment-configuration) section)

---

## ▶️ Run in Development

### For Mobile (Expo)

```bash
npx expo start
```

Then:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on physical device (connected to the same network)

The development server will start and the application will connect to Firebase using your configured environment variables.

This only works if the smartphone is connected to the same network of the device running the app.

### For Web

```bash
npx expo start --web
```

Opens development server at `http://localhost:8081`

---

## 📦 Production Build & Deployment

### Prerequisites

- **macOS** - Required for iOS builds
- **Android Studio** - Required for Android builds
- **Xcode** - Required for iOS development and deployment
- **Apple Developer Account** - Required for App Store distribution
- Command line tools: `git`, `java`, etc.

---

### 🏗 Native Build Setup

Generate native iOS and Android directories:

```bash
npx expo prebuild
```

This command creates `ios/` and `android/` directories with the necessary native configurations.

---

### 📱 Android Build

Navigate to the Android directory:

```bash
cd android
```

#### Build APK (for testing on devices)

```bash
./gradlew assembleRelease
```

Output: `app/build/outputs/apk/release/app-release.apk`

#### Build AAB (for Google Play Store)

```bash
./gradlew bundleRelease
```

Output: `app/build/outputs/bundle/release/app-release.aab`

**Distribution:** Upload the AAB to [Google Play Console](https://play.google.com/console)

---

### 🍎 iOS Build

Navigate to the iOS directory:

```bash
cd ios
```

Install CocoaPods dependencies:

```bash
pod install
```

Open the Xcode workspace:

```bash
open <projectName>.xcworkspace
```

#### Build and Deploy via Xcode

1. Open `<projectName>.xcworkspace` with Xcode (double-click or use the command above)
2. Select your physical device or simulator
3. Press the Play button to build and run, or use **Product → Archive** for distribution builds

**For App Store Distribution:**

Requires a valid Apple Developer Account. Follow the [official Apple App Store submission guide](https://developer.apple.com/app-store/review/) for complete instructions on:
- Code signing and provisioning profiles
- TestFlight beta testing
- App Store submission and review process

---

### 🔐 Authentication Notes

- Uses **Firebase Authentication** for user login
- Users must be created in Firebase Authentication before they can log in
- Each user must have a corresponding node in the Realtime Database with matching `uid`
- Ensure your Firebase security rules allow proper read/write access

---

### 🔄 Data Synchronization

This application:

- **Listens** for real-time updates from Firebase Realtime Database
- **Writes** activity results and user profile customization to the database
- **Reflects** updates instantly across connected users
- Requires proper Firebase security rules configuration for secure and consistent access

---

### 🛠 Troubleshooting

#### Cannot connect to Firebase

- Verify `.env` values match your Firebase project
- Check Firebase project console configuration
- Ensure database rules allow appropriate read/write access
- Test Firebase connectivity with a test app

#### Authentication errors

- Verify user exists in Firebase Authentication
- Check that the user's `uid` matches the database node
- Ensure user has appropriate permissions in Firebase rules

#### Build or compilation errors

- Delete `node_modules/` and reinstall: `npm install`
- Clear cache: `npx expo prebuild --clean`
- For Expo issues, try: `npx expo@latest update`

---

### 📖 Related Documentation

- **Teacher Web App** → https://github.com/digiteens/digiteens-teachers
- **Database configuration** → https://github.com/digiteens/digiteens-shared-data

[TODO add link to repos]: #

- **Firebase Documentation** → https://firebase.google.com/docs
- **Expo Documentation** → https://docs.expo.dev
- **React Native Documentation** → https://reactnative.dev

---

## 🤝 Contributing

This project is concluded, so external contributions are not actively managed and may not be considered.

---

## 📝 License

This project is licensed under the Apache License 2.0 – see the LICENSE file for details.

---

## 👤 Acknowledgments

This study was carried out within the “Improving digital wellbeing with and for teens: a gamified and personalized intelligent system” project – funded by the European Union – Next Generation EU, Mission 4 Component 1, within the PRIN 2022 program (CUP E53D23007840006).
We also want to truly thank Andrea Sillano, Giuseppe Arbore and Chiara Ceccarini who externally collaborated with us.

---