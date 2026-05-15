<div align="center">

# 🪵 Kashtakala
### A Carpenter's Digital Catalogue

*A modern Android application for volume-based material estimation, quote generation, and carpentry project management — powered by Firebase and built with Capacitor.*

![Platform](https://img.shields.io/badge/Platform-Android-3DDC84?style=for-the-badge&logo=android&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Capacitor](https://img.shields.io/badge/Capacitor-119EFF?style=for-the-badge&logo=capacitor&logoColor=white)
![Kotlin](https://img.shields.io/badge/Kotlin-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

</div>

---

## 📖 About

**Kashtakala** (ಕಷ್ಟಕಲಾ) is a carpenter's digital catalogue and estimation tool designed to streamline carpentry project management. It allows carpenters and woodworkers to:

- Calculate material quantities using **volume-based estimation**
- Generate and export **professional PDF quotes**
- Sync all data to the **cloud in real-time**
- Manage customers and carpentry project records on the go

Developed as part of the MindMatrix Internship Program, aligned with **VTU internship guidelines**.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Authentication** | Secure Email/Password login via Firebase Auth |
| 📐 **Material Estimation** | Volume-based calculation engine (cubic feet/inches) |
| 💰 **Quote Generation** | Auto-generate itemised carpentry quotes |
| 📄 **PDF Export** | Export and share quotes as PDF documents |
| ☁️ **Cloud Sync** | Real-time data sync via Firebase Firestore |
| 🔍 **Search** | Search through material catalogue and saved quotes |
| 🌙 **Dark Mode** | System-responsive dark/light theme |
| 📂 **Side Navigation** | Functional drawer navigation across modules |

---

## 🛠️ Tech Stack

### Frontend / Mobile
- **Capacitor** — Native Android bridge for web apps
- **Jetpack Compose** — Declarative UI toolkit (Android native)
- **XML Layouts** — Legacy layout components (themes, manifests)
- **Kotlin** — Core business logic and Android-specific code

### Backend / Cloud
- **Firebase Authentication** — User login & registration
- **Firebase Firestore** — Cloud database for quotes & material records
- **Firebase Realtime Database** — Live data synchronization
- **Firebase Storage** — PDF and file storage
- **Firebase Analytics** — App usage insights

### Build Tools
- **Android Studio** — Official Android IDE
- **Gradle** — Build system
- **Capacitor Cordova Plugins** — Native plugin bridge

---

## 📋 Requirements

| Requirement | Version |
|---|---|
| Android Min SDK | API 24 (Android 7.0 Nougat) |
| Android Target SDK | API 36 |
| Android Compile SDK | API 36 |
| Android Studio | Hedgehog or later |
| Java | 11+ |
| Node.js | 18+ (for web layer) |

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Ak1446/Kashtakala---A-carpenter-s-Digital-Catalogue-.git
cd Kashtakala---A-carpenter-s-Digital-Catalogue-
```

### 2. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project named **Kashtakala**
2. Add an **Android app** with package name `com.example.kashtakala`
3. Download `google-services.json` and place it in:
   ```
   android/app/google-services.json
   ```
4. Enable the following Firebase services:
   - **Authentication** → Email/Password provider
   - **Firestore Database**
   - **Realtime Database**
   - **Storage**

### 3. Build the Web Layer

```bash
npm install
npm run build
npx cap sync android
```

### 4. Open in Android Studio

```bash
npx cap open android
```

Or open the `android/` folder directly in Android Studio.

### 5. Run the App

- Connect an Android device or start an emulator
- Click **Run ▶** in Android Studio

---

## 📁 Project Structure

```
kashta-kala/
├── src/                          # Web app source (React/TypeScript)
│   ├── App.tsx                   # Main app component
│   ├── components/               # UI components
│   ├── firebase.ts               # Firebase config & initialization
│   ├── types.ts                  # TypeScript type definitions
│   └── index.css                 # Global styles
│
├── android/                      # Native Android project
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── java/com/example/kashtakala/
│   │   │   │   └── MainActivity.java     # Capacitor bridge entry
│   │   │   ├── res/              # App resources (icons, splash, layouts)
│   │   │   └── AndroidManifest.xml
│   │   ├── build.gradle          # App-level build config
│   │   └── google-services.json  # Firebase config (not committed)
│   ├── build.gradle              # Root build config
│   ├── variables.gradle          # SDK version variables
│   └── settings.gradle
│
├── capacitor.config.ts           # Capacitor configuration
├── package.json                  # Node dependencies
├── vite.config.ts                # Vite build config
└── index.html                    # Web entry point
```

---

## 🧮 Core Logic Example

### Volume-Based Material Estimation
```kotlin
fun calculateMaterialEstimate(
    length: Double,
    width: Double,
    thickness: Double,
    ratePerCubicFoot: Double
): Double {
    val volumeInCubicFeet = (length * width * thickness) / 1728.0 // inputs in inches
    return volumeInCubicFeet * ratePerCubicFoot
}
```

### Firebase Firestore Sync
```kotlin
private fun syncQuoteToFirestore(quote: Quote) {
    val db = FirebaseFirestore.getInstance()
    db.collection("kashtakala_quotes")
        .document(quote.id)
        .set(quote, SetOptions.merge())
        .addOnSuccessListener { Log.d("Firestore", "Quote Synced Successfully") }
        .addOnFailureListener { e -> Log.e("Firestore", "Sync Failed", e) }
}
```

---

## 📸 Screenshots

> *Screenshots will be added here after the first build.*

| Login Screen | Dashboard | Quote Generator | PDF Export |
|---|---|---|---|
| *(Coming soon)* | *(Coming soon)* | *(Coming soon)* | *(Coming soon)* |

---

## 🤝 Contributing

This project was developed as part of the **MindMatrix Internship Program (VTU)**. Contributions, suggestions, and improvements are welcome.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push and open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 👨‍💻 Author

**Aditya K** — VTU Student, MindMatrix Internship  
GitHub: [@Ak1446](https://github.com/Ak1446)

---

<div align="center">
  <i>Built with ❤️ for carpenters and woodworkers</i>
</div>
