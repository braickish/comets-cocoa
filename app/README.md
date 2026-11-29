# Comet's Cocoa iOS app

A [Capacitor](https://capacitorjs.com) 8 shell: a native iPhone app whose whole screen is a web view showing the game,
which is bundled inside the app. The game itself stays in the folder above, unchanged; `build-web.mjs` copies it into
`www/` and swaps the Google Fonts links for the fonts in `fonts/` (Fredoka and Londrina Solid, both under the SIL Open
Font License). So the app works offline and makes no network requests, which keeps the App Store privacy answer
"Data Not Collected" accurate.

## Settings

- Bundle ID `com.braickish.cometscocoa`, version 1.0 (build 1). Change both in Xcode (target App > General).
- iPhone (portrait only) and iPad (any orientation, and split screen: the layout follows the window). Status bar
  hidden. The game already pads for the notch and home bar (`env(safe-area-inset-*)` in style.css). On an iPad held
  upright it shows one station at a time with tabs, like a phone; held sideways, both stations side by side.
- Icon: `store/icon-1024.png` (`ios/App/App/Assets.xcassets/AppIcon.appiconset`). Launch screen: plain night teal
  (#07394a), the game's own background, so the game's title fades in without a flash.
- `ITSAppUsesNonExemptEncryption` is false, so App Store Connect doesn't ask the export-compliance question each upload.
- Progress is saved in the web view's localStorage, which iOS keeps with the app (cleared only if it's deleted).

## Build and run (needs a Mac with Xcode)

1. Install Xcode from the Mac App Store and open it once to install the iOS simulator.
2. In this folder: `npm install`, then `npm run sync` (copies the game into the Xcode project), then `npm run open`.
3. In Xcode, pick an iPhone simulator and press Run. To run on a real iPhone, plug it in, choose it, and in
   target App > Signing & Capabilities pick your team (a free Apple ID works for your own phone).
4. Run `npm run sync` again after every change to the game.

## Upload to the App Store

1. Join the Apple Developer Program, then in Xcode > Signing & Capabilities choose that team.
2. In App Store Connect, create the app with the same bundle ID.
3. In Xcode choose "Any iOS Device (arm64)", then Product > Archive, then Distribute App > App Store Connect. The
   build appears in App Store Connect (and TestFlight) after processing.
4. Raise the build number (target App > General > Build) for each upload.

## Check on a phone before submitting

- Sound starts after the first tap, and the ring/silent switch mutes it (normal for games).
- Nothing is cut off by the notch, Dynamic Island or home bar, and the cards stay on screen.
- Holding a finger on the cocoa levers doesn't pop up the iOS magnifier or a text menu.
- Quitting and reopening keeps your progress.
- On an iPad: turn it both ways, and try it in split screen.
