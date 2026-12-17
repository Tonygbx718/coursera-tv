# Setting up phone and computer sync

Cleaning Planner syncs through your own free Firebase project. You set it up once; after that,
everyone in the household signs in with the same email and password on each phone and computer.

## 1. Create the Firebase project (about 10 minutes)

1. Go to <https://console.firebase.google.com> and sign in with a Google account.
2. Click **Create a project**, name it (for example `cleaning-planner`), and finish the steps.
   Google Analytics isn't needed.
3. **Sign-in:** open **Build → Authentication → Get started**, choose **Email/Password**, turn on
   the first switch (Email/Password), and click **Save**.
4. **Database:** open **Build → Firestore Database → Create database**. Pick a location near you,
   start in **production mode**, and click **Create**.
5. **Rules:** in Firestore, open the **Rules** tab, replace everything with the contents of
   [`firebase/firestore.rules`](firebase/firestore.rules), and click **Publish**. This makes each
   account's chores readable only by that account.
6. **Web app:** open **Project settings** (gear icon) → **Your apps** → the web icon `</>`.
   Name it `Cleaning Planner` (no hosting needed) and click **Register app**.
   Copy the `firebaseConfig` block it shows. It looks like:

   ```js
   const firebaseConfig = {
     apiKey: "AIza…",
     authDomain: "cleaning-planner-xxxx.firebaseapp.com",
     projectId: "cleaning-planner-xxxx",
     storageBucket: "cleaning-planner-xxxx.firebasestorage.app",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abc123"
   };
   ```

   These values identify your project. They aren't passwords, and they are safe to keep in the
   app: the rules from step 5 are what protect your data.

## 2. Put the config in the app

Paste those values into `android/app/src/main/assets/firebase-config.js`, replacing `null`:

```js
window.FIREBASE_CONFIG = { apiKey: "AIza…", authDomain: "…", projectId: "…", storageBucket: "…", messagingSenderId: "…", appId: "…" };
```

Then rebuild the APK (or send the block to Claude and it will do this for you).

## 3. Turn on the desktop web app (GitHub Pages)

In the GitHub repository, open **Settings → Pages**. Under **Build and deployment**, choose
**Deploy from a branch**, pick the branch that has the planner (`master` once the pull request is
merged) and the `/ (root)` folder, then **Save**. After a minute or two the app is at:

<https://tonygbx718.github.io/coursera-tv/cleaning-planner/>

Open it in Chrome or Edge and use **Settings → Install as a desktop app** (or the install icon in
the address bar) to give it its own window and icon.

## 4. Sign in everywhere

On the first device, open **Settings → Sync phone and computer**, tap **Create account**, and
choose an email and password. On every other phone and computer, open the same section and
**Sign in** with that email and password. If a device already has its own chores, the app asks
which list to keep.
