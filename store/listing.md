# Comet's Cocoa: App Store listing (draft, 2026-11-28)

Everything App Store Connect asks for, with Apple's character limits. The images are in this folder;
`tools/store/` re-renders them (`node tools/store/capture.mjs`, with the local server running).

## App information

| Field | Text | Limit |
|---|---|---|
| Name | Comet's Cocoa | 13 / 30 |
| Subtitle | Christmas Snack Counter Rush | 28 / 30 |
| Primary category | Games, with subcategories Family and Casual | |
| Age rating | 4+ (no violence, ads, chat, web browsing or purchases) | |
| Copyright | 2026 Braickish | |
| Price | Free (or one-time paid: no ads, no in-app purchases either way) | |

## Promotional text (165 / 170, can be changed any time without a review)

Santa's elves and reindeer are hungry! Pour hot cocoa, cook candy pasta and get every order just right to keep the workshop on schedule all the way to Christmas Eve.

## Keywords (96 / 100, comma separated, no spaces)

```
cooking,cafe,elf,elves,reindeer,santa,holiday,xmas,restaurant,diner,serve,order,kids,family,felt
```

(Words already in the name and subtitle, like christmas, cocoa, snack and counter, are left out: Apple already
searches those.)

## Description

Santa's Workshop is busy, and Comet the reindeer runs the snack counter!

The elves want hot cocoa and the reindeer want candy pasta, each made just the way they ordered. Serve them fast and right, or the workshop falls behind schedule.

HOT COCOA FOR THE ELVES
Pick a big or small mug, hold a lever on the brass cocoa machine to pour to the line (but not too far!), then pile on whipped cream, marshmallows, candy canes, sprinkles, chocolate drizzle and gingerbread men.

CANDY PASTA FOR THE REINDEER
Boil spaghetti, bow-ties or shells and drain them while the dial is in the green. Add cranberry sauce, snowy alfredo or mint pesto, then gumdrops, peppermints and more.

24 DAYS OF DECEMBER
Each day is a two-minute shift. New flavors and toppings arrive as December goes on, customers get hungrier and less patient, and every day you can earn up to three stars. Make it through Christmas Eve for a special thank-you from Santa.

HARD MODE
Orders are spelled out for a few seconds, then disappear. Remember who wanted what!

MADE FOR FAMILIES
- Handmade felt-toy look: stitched elves, reindeer and toppings
- Easy to learn, tricky to perfect
- No ads, no in-app purchases, no accounts
- No data collected

## Screenshots (iPhone 6.9", 1320 x 2868)

| File | Caption |
|---|---|
| screenshots/iphone-6.9-1.png | Run the North Pole snack counter. Serve every elf and reindeer in time |
| screenshots/iphone-6.9-2.png | Hot cocoa for the elves. Pour to the line, then pile on the toppings |
| screenshots/iphone-6.9-3.png | Candy pasta for the reindeer. Drain the noodles while the dial is green |
| screenshots/iphone-6.9-4.png | Get every order just right. Perfect orders keep Christmas on schedule |
| screenshots/iphone-6.9-5.png | Hard mode: remember the order! Read it fast. Then it's gone |
| screenshots/iphone-6.9-6.png | Can you save Christmas Eve? 24 days, then a thank-you from Santa |

Apple scales the 6.9" set down for smaller iPhones.

## Screenshots (iPhone 6.3", 1206 x 2622)

`screenshots/iphone-6.3-1..6.png`: the same six, scaled from the 6.9" set (2026-12-01: App Store Connect rejected the
6.9" size as the required iPhone set; newer guides say the 6.3" set became the required one in October 2026, 6.9" optional.
Unconfirmed on Apple's own page). Same captions, same order.

## Screenshots (iPad 13", 2064 x 2752)

`screenshots/ipad-13-1..6.png`: the same six scenes and captions, with the game in an iPad frame (held upright).
Apple scales them down for smaller iPads.

## Product page header (3840 x 1646, 21:9)

`header-3840.png`: the game's front room through the window (felt wall, garland, the snowy village), the felt title at
the top, an elf and two reindeer at the counter with cocoa and candy pasta (the user's pick, 2026-12-01, of three in
`tools/store/header.html` ?v=1..3). Optional in App Store Connect; the title and characters stay in the middle for its
crops. Apple's template: developer.apple.com/app-store/asset-best-practices.

## App icon

`icon-1024.png`: the felt title banner with Comet under it, on a snowy night sky. 1024 x 1024, square, no
transparency (Apple rounds the corners). Other options tried are in `icon-options/` (`compare.png` shows them side by side).

## Privacy

- App Privacy ("nutrition label"): **Data Not Collected**. Progress is saved only on the device.
- A privacy policy URL is still required, even for apps that collect nothing.

## Still to do before submitting

1. **Build the iOS app in Xcode.** The Capacitor shell is set up in `app/` (fonts bundled, iPhone and iPad,
   icon in place); `app/README.md` has the steps. It still needs Xcode on a Mac, a test run on a real iPhone
   (sound, notch and home bar, progress saving) and an archive upload.
2. **Apple Developer Program** membership ($99 a year) and an App Store Connect record. The name
   "Comet's Cocoa" must be free there; have a backup ready, such as "Comet's Cocoa: Christmas Cafe".
3. **Support URL and privacy policy URL**: https://braickish.com/comets-cocoa/support.html and
   https://braickish.com/comets-cocoa/privacy.html (support.html / privacy.html in the repo root; support email
   hello@braickish.com).
4. **Age rating questionnaire** in App Store Connect (should come out as 4+).
5. **Review notes:** say that it's a seasonal game and that every day can be played at any time of year.
